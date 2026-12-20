export type LibraryKind = "reading";
export type LibrarySection = "now" | "completed" | "next";
export type LibraryStatus = "Reading" | "Queued" | "Finished";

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
