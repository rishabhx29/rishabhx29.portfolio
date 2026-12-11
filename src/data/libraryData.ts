export type LibraryKind = "reading" | "watching";
export type LibrarySection = "now" | "completed" | "next";
export type LibraryStatus = "Reading" | "Watching" | "Queued" | "Finished";

export type LibraryItem = {
  slug: string;
  kind: LibraryKind;
  section: LibrarySection;
  title: string;
  subtitle: string;
  status: LibraryStatus;
  meta: string;
  note: string;
  cover: string;
  image?: string;
  accent: string;
};

export const libraryItems: LibraryItem[] = [
  {
    slug: "the-rust-programming-language",
    kind: "reading",
    section: "now",
    title: "The Rust Programming Language",
    subtitle: "Steve Klabnik & Carol Nichols",
    status: "Reading",
    meta: "Currently reading",
    note: "Working through the book, one chapter at a time.",
    cover: "linear-gradient(150deg, #1b1a14 0%, #3c3828 52%, #6f6747 100%)",
    image: "/library/the-rust-programming-language.jpg",
    accent: "#e7c75a",
  },
  {
    slug: "designing-data-intensive-applications",
    kind: "reading",
    section: "next",
    title: "Designing Data-Intensive Applications",
    subtitle: "Martin Kleppmann",
    status: "Queued",
    meta: "Next on the shelf",
    note: "Next up on the shelf.",
    cover: "linear-gradient(150deg, #1f1113 0%, #4b1d20 52%, #8e2f32 100%)",
    image: "/library/designing-data-intensive-applications.jpg",
    accent: "#e05a4f",
  },
  {
    slug: "currently-watching",
    kind: "watching",
    section: "now",
    title: "Currently watching",
    subtitle: "On screen",
    status: "Watching",
    meta: "Add a show or film",
    note: "Add a note about what you are watching right now.",
    cover: "linear-gradient(150deg, #1a1026 0%, #3a2453 50%, #6b4d7a 100%)",
    accent: "#d0b6e0",
  },
  {
    slug: "next-episode",
    kind: "watching",
    section: "next",
    title: "Next episode",
    subtitle: "Up next",
    status: "Queued",
    meta: "Add a show or film",
    note: "A spot for the next thing on the watchlist.",
    cover: "linear-gradient(150deg, #0d1f24 0%, #1f3f46 48%, #3f6d6a 100%)",
    accent: "#9ed1c4",
  },
];

export function getLibraryItem(kind: string, slug: string) {
  return libraryItems.find((item) => item.kind === kind && item.slug === slug);
}

export function getLibraryItems(kind: LibraryKind) {
  return libraryItems.filter((item) => item.kind === kind);
}

export function getLibrarySection(kind: LibraryKind, section: LibrarySection) {
  return libraryItems.filter(
    (item) => item.kind === kind && item.section === section,
  );
}
