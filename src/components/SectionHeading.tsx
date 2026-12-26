/**
 * Numbered section title used down the home page: a mono index in the brand
 * clay beside a serif heading. Exported so detail pages can keep the same
 * section rhythm.
 */
export function SectionHeading({
  num,
  title,
}: Readonly<{ num: string; title: string }>) {
  return (
    <div className="flex items-baseline gap-2.5 py-2">
      <span className="font-mono text-[10px] tracking-[0.1em] text-[#8f4426]/80 dark:text-[#d08962]/80">
        {num}
      </span>
      <h2 className="font-serif text-[23px] font-normal leading-tight tracking-[-0.015em] text-zinc-900 dark:text-zinc-100 sm:text-[26px]">
        {title}
      </h2>
    </div>
  );
}
