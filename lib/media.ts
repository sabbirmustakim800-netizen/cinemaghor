export type MediaKind = "stream" | "download";

const PIXELDRAIN_RE =
  /^https?:\/\/(?:www\.)?pixeldrain\.com\/(?:u|d|file|api\/file)\/([A-Za-z0-9]+)\/?(?:\?.*)?$/i;

/**
 * Turns a pixeldrain share page link (https://pixeldrain.com/u/ID) into a
 * direct file link (https://pixeldrain.com/api/file/ID). Other links are
 * returned unchanged.
 */
export function toDirectMediaUrl(input: string, kind: MediaKind = "stream"): string {
  const url = (input || "").trim();
  if (!url) return url;
  const m = url.match(PIXELDRAIN_RE);
  if (!m) return url;
  const id = m[1];
  return kind === "download"
    ? `https://pixeldrain.com/api/file/${id}?download`
    : `https://pixeldrain.com/api/file/${id}`;
}
