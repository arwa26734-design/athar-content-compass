import { editorialImages } from "./starter-content";

export function contentImage(url: string, fallback: keyof typeof editorialImages = "hero"): string {
  return url.trim() || editorialImages[fallback];
}
