import { describe, expect, it } from "vitest";
import { HOME_NAV_LINKS, activeSectionId } from "./section-spy";

const ids = HOME_NAV_LINKS.map((link) => link.id);

describe("activeSectionId", () => {
  it("returns null when there are no sections", () => {
    expect(activeSectionId([], { height: 800, scrollY: 0, scrollHeight: 4000 })).toBeNull();
  });

  it("selects the last section at the bottom of the page", () => {
    const sections = [
      { id: ids[0], top: -2400 },
      { id: ids[1], top: -1600 },
      { id: ids[2], top: 40 },
      { id: ids[3], top: 360 },
    ];

    expect(
      activeSectionId(sections, { height: 800, scrollY: 3190, scrollHeight: 4000 }),
    ).toBe("skills");
  });

  it("selects the last section whose top has crossed the spy line", () => {
    const sections = [
      { id: ids[0], top: -900 },
      { id: ids[1], top: -200 },
      { id: ids[2], top: 420 },
      { id: ids[3], top: 900 },
    ];

    expect(
      activeSectionId(sections, { height: 800, scrollY: 1200, scrollHeight: 4000 }),
    ).toBe("projects");
  });

  it("selects Stack once its heading has crossed the spy line", () => {
    const sections = [
      { id: ids[0], top: -2200 },
      { id: ids[1], top: -1400 },
      { id: ids[2], top: -200 },
      { id: ids[3], top: 240 },
    ];

    expect(
      activeSectionId(sections, { height: 800, scrollY: 2800, scrollHeight: 4000 }),
    ).toBe("skills");
  });

  it("keeps the first section before any heading crosses the spy line", () => {
    const sections = [
      { id: ids[0], top: 520 },
      { id: ids[1], top: 1400 },
      { id: ids[2], top: 2200 },
      { id: ids[3], top: 3000 },
    ];

    expect(
      activeSectionId(sections, { height: 800, scrollY: 0, scrollHeight: 4000 }),
    ).toBe("experience");
  });
});
