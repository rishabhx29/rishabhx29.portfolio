export function DottedDivider() {
  return (
    <div aria-hidden="true" className="relative -mx-4 my-4 h-9 w-[calc(100%+32px)]">
      <div className="absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 overflow-hidden border-y border-dashed border-black/[0.12] dark:border-white/[0.14]">
        <div className="absolute inset-0 [background-image:radial-gradient(circle,rgba(120,113,108,0.32)_0.9px,transparent_0.9px)] [background-size:8px_8px] dark:[background-image:radial-gradient(circle,rgba(255,255,255,0.18)_0.9px,transparent_0.9px)]" />
      </div>
      <span className="absolute inset-y-0 left-0 border-l border-dashed border-black/[0.12] dark:border-white/[0.14]" />
      <span className="absolute inset-y-0 right-0 border-r border-dashed border-black/[0.12] dark:border-white/[0.14]" />
    </div>
  );
}
