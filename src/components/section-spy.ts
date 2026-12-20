export const HOME_NAV_LINKS = [
  { name: "Experience", id: "experience" },
  { name: "Projects", id: "projects" },
  { name: "Open Source", id: "opensource" },
  { name: "Stack", id: "skills" },
] as const;

const BOTTOM_SLACK_PX = 16;
const SPY_LINE_RATIO = 0.4;

/**
 * Pick the homepage index item for the current scroll position.
 *
 * A short last section (Stack) never fills the old IntersectionObserver band
 * once Open Source still occupies the upper viewport, so reaching the page
 * bottom always selects the last item. Otherwise the last section whose top
 * has crossed a line 40% down the viewport wins.
 */
export function activeSectionId(
  sections: ReadonlyArray<{ id: string; top: number }>,
  viewport: { height: number; scrollY: number; scrollHeight: number },
): string | null {
  if (sections.length === 0) return null;

  const lastId = sections[sections.length - 1].id;
  if (viewport.height + viewport.scrollY >= viewport.scrollHeight - BOTTOM_SLACK_PX) {
    return lastId;
  }

  const line = viewport.height * SPY_LINE_RATIO;
  let current = sections[0].id;
  for (const section of sections) {
    if (section.top <= line) current = section.id;
  }
  return current;
}
