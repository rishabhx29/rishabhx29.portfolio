import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { IconType } from "react-icons";
import { SiCelery, SiMantine } from "react-icons/si";
import { projectsData } from "@/data/projectsData";

const serumStars = projectsData.find((project) => project.slug === "serumui")?.starsText;

const INK = "text-zinc-900 dark:text-zinc-100";
const MARK_SIZE = "size-[14px]";

/** Name set in ink with its mark, so it reads as a highlight inside the muted intro. */
function Mark({
  icon: Icon,
  src,
  children,
}: Readonly<{ icon?: IconType; src?: string; children: string }>) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${INK}`}>
      {Icon ? (
        <Icon aria-hidden="true" className={`${MARK_SIZE} translate-y-px`} />
      ) : src ? (
        <Image src={src} alt="" width={14} height={14} className={`${MARK_SIZE} rounded-[3px]`} />
      ) : null}
      {children}
    </span>
  );
}

/**
 * Project name as a link, underlined by a hand-drawn stroke that draws itself in.
 * The underline is also declared as real text decoration (invisible) so the
 * link counts as underlined for assistive tech and forced-colors mode, where
 * the decoration color is forced back to a visible system color.
 */
function ProjectLink({
  href,
  delay,
  children,
}: Readonly<{
  href: string;
  delay: string;
  children: string;
}>) {
  return (
    <Link
      href={href}
      className={`relative whitespace-nowrap rounded-[3px] underline decoration-transparent transition-colors duration-200 hover:text-[#8f4426] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f4426]/50 dark:hover:text-[#d08962] dark:focus-visible:ring-[#d08962]/50 ${INK}`}
    >
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 8"
        preserveAspectRatio="none"
        className="scribble pointer-events-none absolute -bottom-[3px] -left-1 h-[7px] w-[calc(100%+8px)]"
      >
        <path
          d="M2 5.5C22 2.5 41 6.5 62 4S100 2.5 118 4.5"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
          style={{ animationDelay: delay }}
        />
      </svg>
    </Link>
  );
}

export function IntroCopy() {
  return (
    <>
      I&apos;m a full-stack engineer. Lately that means{" "}
      <ProjectLink href="/projects/serumui" delay="250ms">SerumUI</ProjectLink>
      {serumStars ? (
        <>
          {" "}
          (
          <span className="inline-flex items-center gap-0.5 tabular-nums text-zinc-900 dark:text-zinc-100">
            {serumStars}
            <Star aria-hidden="true" className="h-3 w-3 fill-current" />
            <span className="sr-only">stars</span>
          </span>
          )
        </>
      ) : null}
      , a copy-paste
      component library for Blood, and local-first tools like{" "}
      <ProjectLink href="/projects/tessera" delay="350ms">Tessera</ProjectLink> and{" "}
      <ProjectLink href="/projects/todoke" delay="450ms">Todoke</ProjectLink>. I also send
      patches upstream to projects like <Mark icon={SiMantine}>Mantine</Mark>,{" "}
      <Mark src="/orgs/pingdotgg.png">T3 Code</Mark> and{" "}
      <Mark icon={SiCelery}>Celery</Mark>, and spent a summer mentoring contributors as a
      Project Admin at SSoC.
    </>
  );
}
