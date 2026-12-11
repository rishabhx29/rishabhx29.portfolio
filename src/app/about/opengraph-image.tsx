// Reuse the root social card for this segment. A colocated image file is
// required because this route defines its own `openGraph` metadata, which
// suppresses the inherited root image.
import generateImage from "../opengraph-image";

export { alt, contentType, size } from "../opengraph-image";
export const runtime = "nodejs";
export default generateImage;
