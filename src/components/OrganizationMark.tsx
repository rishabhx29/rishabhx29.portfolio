import Image from "next/image";

const SIZES = {
  sm: "h-8 w-8 text-[11px]",
  md: "h-10 w-10 text-[13px]",
} as const;

const PIXELS = {
  sm: 32,
  md: 40,
} as const;

/**
 * Organization avatar for the open-source list.
 *
 * Logos are stored locally in `public/orgs/<login>.png` so the row never depends
 * on a third-party host. Owners without a stored logo fall back to initials.
 */
export function OrganizationMark({
  name,
  size = "sm",
}: Readonly<{ name: string; size?: keyof typeof SIZES }>) {
  const login = name.toLowerCase();
  const initials = name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "?";
  const hasLogo = ORGS_WITH_LOGO.has(login);

  if (hasLogo) {
    return (
      <span
        className={`relative shrink-0 overflow-hidden rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-white/[0.06] ${SIZES[size]}`}
      >
        <Image
          src={`/orgs/${login}.png`}
          alt={`${name} logo`}
          width={PIXELS[size]}
          height={PIXELS[size]}
          className="size-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 select-none items-center justify-center rounded-full border border-black/10 bg-zinc-50 font-semibold tracking-tight text-zinc-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 ${SIZES[size]}`}
    >
      {initials}
    </span>
  );
}

/** Logins that have a downloaded avatar in `public/orgs/`. */
const ORGS_WITH_LOGO = new Set([
  "mantinedev",
  "pingdotgg",
  "celery",
  "fiedri",
  "biomejs",
]);
