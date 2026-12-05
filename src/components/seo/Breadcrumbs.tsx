import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Crumb } from "@/lib/seo/schema";

/**
 * Visible breadcrumb trail.
 *
 * Google requires the BreadcrumbList markup to correspond to a trail a user can
 * actually see on the page, so this renders alongside `breadcrumbNode()` rather
 * than being a hidden-only signal. The last crumb is the current page and is
 * not a link.
 */
export function Breadcrumbs({ crumbs }: Readonly<{ crumbs: Crumb[] }>) {
  const trail: Crumb[] = [{ name: "Home", path: "/" }, ...crumbs];

  return (
    <nav aria-label="Breadcrumb" className="mb-3">
      <ol className="flex flex-wrap items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
        {trail.map((crumb, index) => {
          const isLast = index === trail.length - 1;

          return (
            <li key={crumb.path} className="flex items-center gap-1">
              {index > 0 && (
                <ChevronRight aria-hidden="true" className="h-3 w-3 text-zinc-400/70 dark:text-zinc-600" />
              )}
              {isLast ? (
                <span aria-current="page" className="font-medium text-zinc-700 dark:text-zinc-300">
                  {crumb.name}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="transition-colors hover:text-zinc-800 dark:hover:text-zinc-200"
                >
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
