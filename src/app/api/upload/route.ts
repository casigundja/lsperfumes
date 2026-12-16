import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAdminApi } from "@/lib/auth";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

async function uploadToSupabaseStorage(
  buffer: Buffer,
  filename: string,
  contentType: string
): Promise<string | null> {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "lsperfumes";

  if (!supabaseUrl || !serviceKey) return null;

  const objectPath = `catalog/${filename}`;
  const res = await fetch(
    `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": contentType,
        "x-upsert": "true",
      },
      body: new Uint8Array(buffer),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase Storage (${res.status}): ${errText}`);
  }

  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
}

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Nenhum ficheiro de imagem enviado." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Formato não suportado. Use JPG, PNG, WEBP ou AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "A imagem excede o limite de 5 MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

    // Tenta Supabase Storage primeiro se as variáveis estiverem configuradas
    const supabasePublicUrl = await uploadToSupabaseStorage(
      buffer,
      filename,
      file.type
    );
    if (supabasePublicUrl) {
      return NextResponse.json(
        { url: supabasePublicUrl, storage: "supabase" },
        { status: 201 }
      );
    }

    // Fallback seguro para disco local em desenvolvimento
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), buffer);

    return NextResponse.json(
      { url: `/uploads/${filename}`, storage: "local" },
      { status: 201 }
    );
  } catch (err) {
    console.error("Erro no upload:", err);
    return NextResponse.json(
      { error: "Erro ao guardar a imagem." },
      { status: 500 }
    );
  }
}
