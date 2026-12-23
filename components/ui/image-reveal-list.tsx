"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface ImageRevealListItem {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  number: string;
  href?: string;
}

export interface ImageRevealListProps {
  items: ImageRevealListItem[];
  className?: string;
  onItemClick?: () => void;
}

export function ImageRevealList({ items, className, onItemClick }: ImageRevealListProps) {
  return (
    <div className={cn("relative max-w-[500px] w-full mx-auto", className)}>
      <ul className="list-none bg-white/60 rounded-xl p-2 backdrop-blur-md border border-neutral-200">
        {items.map((item) => {
          const href = item.href || "#";
          const isExternal = href.startsWith("http://") || href.startsWith("https://");
          const itemContent = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.title}
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-md object-cover shadow-sm mr-4"
              />
              <span className="text-neutral-400 text-[13px] mr-2 min-w-[20px] font-normal">
                {item.number}
              </span>
              {item.title}
              {item.subtitle && (
                <span className="ml-auto text-neutral-400 text-[13px] font-normal">
                  {item.subtitle}
                </span>
              )}
            </>
          );

          return (
            <li key={item.id} className="relative">
              {isExternal ? (
                <a
                  href={href}
                  onClick={onItemClick}
                  className="group flex items-center p-3 text-neutral-800 no-underline text-[15px] font-medium rounded-lg transition-all duration-200 hover:bg-white/90"
                >
                  {itemContent}
                </a>
              ) : (
                <Link
                  href={href}
                  onClick={onItemClick}
                  className="group flex items-center p-3 text-neutral-800 no-underline text-[15px] font-medium rounded-lg transition-all duration-200 hover:bg-white/90"
                >
                  {itemContent}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ImageRevealList;
