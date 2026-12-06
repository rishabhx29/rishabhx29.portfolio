// Reuse the root social card for blog posts, which define their own
// `openGraph` metadata and would otherwise lose the inherited image.
import generateImage from "../../opengraph-image";

export { alt, contentType, size } from "../../opengraph-image";
export const runtime = "nodejs";
export default generateImage;
