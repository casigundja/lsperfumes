import React from "react";
import Link from "next/link";

interface CategoryBubble {
  id: string;
  name: string;
  href: string;
  imageUrl: string | null;
  count?: number;
  tag?: string;
}

export function CategoryStories({ items }: { items: CategoryBubble[] }) {
  return (
    <div className="flex items-start justify-start lg:justify-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar py-2 px-1">
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className="group shrink-0 flex flex-col items-center gap-2.5 w-24 sm:w-28 text-center"
        >
          <div className="relative p-[3px] rounded-full bg-gradient-to-tr from-[#B08D26] via-[#D4AF37] to-[#E6C766] group-hover:scale-105 transition-transform duration-300 shadow-sm">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-[#0B0B0B] border-2 border-[#F8F5EC]">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-display text-xl text-[#D4AF37]">
                  LS
                </div>
              )}
            </div>
            {item.tag && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#0B0B0B] text-[#D4AF37] text-[9px] font-bold uppercase tracking-wider whitespace-nowrap border border-[#D4AF37]/40">
                {item.tag}
              </span>
            )}
          </div>
          <div>
            <p className="text-xs sm:text-sm font-medium text-[#0B0B0B] group-hover:text-[#856817] transition-colors leading-tight">
              {item.name}
            </p>
            {typeof item.count === "number" && (
              <p className="text-[10px] text-[#6B5F4F] mt-0.5">
                {item.count} itens
              </p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
