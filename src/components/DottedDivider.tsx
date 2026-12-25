export function DottedDivider() {
  return (
    <div aria-hidden="true" className="relative -mx-4 my-4 h-9 w-[calc(100%+32px)]">
      <div className="absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 overflow-hidden border-y border-dashed border-black/[0.12] dark:border-white/[0.14]">
        <div className="absolute inset-0 [background-image:radial-gradient(circle,rgba(80,70,58,0.28)_0.9px,transparent_0.9px)] [background-size:8px_8px] dark:[background-image:radial-gradient(circle,rgba(255,255,255,0.18)_0.9px,transparent_0.9px)]" />
      </div>
      <span className="absolute inset-y-0 left-0 border-l border-dashed border-black/[0.12] dark:border-white/[0.14]" />
      <span className="absolute inset-y-0 right-0 border-r border-dashed border-black/[0.12] dark:border-white/[0.14]" />
      <span className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[10px] leading-none text-[#8f4426]/65 dark:text-[#d08962]/65">
        +
      </span>
      <span className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 font-mono text-[10px] leading-none text-[#8f4426]/65 dark:text-[#d08962]/65">
        +
      </span>
      <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8f4426]/45 dark:bg-[#d08962]/50" />
    </div>
  );
}
