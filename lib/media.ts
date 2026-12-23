export type MediaKind = "stream" | "download";

const PIXELDRAIN_RE =
  /^https?:\/\/(?:www\.)?pixeldrain\.com\/(?:u|d|file|api\/file)\/([A-Za-z0-9]+)\/?(?:\?.*)?$/i;

/**
 * Turns a pixeldrain share link (https://pixeldrain.com/u/ID) into a link on
 * our own /api/media proxy. Pixeldrain blocks hotlinking from browsers, so the
 * proxy streams the file from the server. Other links are returned unchanged.
 */
export function toDirectMediaUrl(input: string, kind: MediaKind = "stream"): string {
  const url = (input || "").trim();
  if (!url) return url;
  const m = url.match(PIXELDRAIN_RE);
  if (!m) return url;
  const id = m[1];
  return kind === "download" ? `/api/media/${id}?download=1` : `/api/media/${id}`;
}
