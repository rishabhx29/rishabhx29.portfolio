import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getLibraryItems, type LibraryKind } from "@/data/libraryData";

const ROTATIONS = ["-rotate-6", "rotate-2", "rotate-7"];

export function ShelfPreview({
  kind,
  label,
  description,
  href,
  size = "compact",
}: Readonly<{
  kind: LibraryKind;
  label: string;
  description: string;
  href: string;
  size?: "compact" | "large";
}>) {
  const items = getLibraryItems(kind).slice(0, 3);
  const compact = size === "compact";
  const coverWidth = compact ? 76 : 110;
  const coverHeight = compact ? 114 : 165;
  const lefts = items.length === 2 ? [8, 38] : [4, 30, 56];

  return (
    <Link
      href={href}
      className={`group relative flex flex-col overflow-hidden rounded-xl border border-black/[0.06] bg-white/55 transition-colors duration-200 hover:border-black/15 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-white/[0.16] ${
        compact ? "min-h-[220px] p-3" : "min-h-[310px] p-5"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[8px] tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
            {kind}
          </p>
          <p
            className={`mt-1 font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 ${
              compact ? "text-[13px]" : "text-[20px]"
            }`}
          >
            {label}
          </p>
          <p
            className={`mt-1 text-zinc-500 dark:text-zinc-400 ${
              compact ? "text-[10px]" : "text-[12px]"
            }`}
          >
            {description}
          </p>
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </div>

      <div
        className={`relative mt-auto ${compact ? "h-[126px]" : "h-[174px]"}`}
      >
        {items.map((item, index) => (
          <div
            key={item.slug}
            className={`absolute bottom-0 overflow-hidden rounded-[8px] border border-white/15 bg-zinc-900 shadow-[0_10px_24px_rgba(0,0,0,0.25)] transition-transform duration-300 ease-out group-hover:-translate-y-3 group-hover:rotate-0 group-hover:scale-[1.03] ${ROTATIONS[index]}`}
            style={{
              left: `${lefts[index]}%`,
              width: coverWidth,
              height: coverHeight,
              zIndex: index + 1,
            }}
          >
            {item.image ? (
              <Image
                src={item.image}
                alt={`${item.title} cover`}
                fill
                sizes={compact ? "64px" : "110px"}
                className="object-cover"
              />
            ) : (
              <div
                className="flex h-full w-full flex-col justify-between p-2"
                style={{ backgroundImage: item.cover }}
              >
                <span className="font-mono text-[6px] tracking-[0.12em] text-white/55">
                  {item.status.toUpperCase()}
                </span>
                <span className="text-[8px] font-semibold leading-[1.05] text-white">
                  {item.title}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </Link>
  );
}
