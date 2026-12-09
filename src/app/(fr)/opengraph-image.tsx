import { renderOgImage, ogSize } from "@/lib/og";
import { ogCopy } from "@/lib/metadata";

export const alt = ogCopy.fr.ogAlt;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage("fr");
}
