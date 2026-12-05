/**
 * Renders a JSON-LD document.
 *
 * `JSON.stringify` output is escaped for `<` so a string containing `</script>`
 * cannot terminate the tag early. Titles and descriptions come from authored
 * content today, but the blog body is data-driven and will grow.
 */
export function JsonLd({ data }: Readonly<{ data: unknown }>) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      // The payload is JSON-LD, not user HTML. `<` is escaped above.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
