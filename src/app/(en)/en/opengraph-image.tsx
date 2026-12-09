import { renderOgImage, ogSize } from "@/lib/og";
import { ogCopy } from "@/lib/metadata";

export const alt = ogCopy.en.ogAlt;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage("en");
}
