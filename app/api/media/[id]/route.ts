import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ID_RE = /^[A-Za-z0-9]+$/;

const UPSTREAM_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

/**
 * Proxy for pixeldrain files. Pixeldrain blocks hotlinking from browsers on
 * free accounts, so the site streams the file through this same-origin route.
 * Range requests are forwarded so video seeking works.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!ID_RE.test(id)) {
    return new Response("Bad file id", { status: 400 });
  }

  const download = req.nextUrl.searchParams.get("download") === "1";
  const upstreamUrl = `https://pixeldrain.com/api/file/${id}${download ? "?download" : ""}`;

  const headers: Record<string, string> = {
    "User-Agent": UPSTREAM_UA,
    Accept: "*/*",
  };
  const range = req.headers.get("range");
  if (range) headers.Range = range;

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, { headers, cache: "no-store" });
  } catch {
    return new Response("Could not reach the file server", { status: 502 });
  }

  if (upstream.status !== 200 && upstream.status !== 206 && upstream.status !== 416) {
    return new Response(`File not available (upstream ${upstream.status})`, {
      status: 502,
      headers: { "x-upstream-status": String(upstream.status) },
    });
  }

  const out = new Headers();
  out.set("Content-Type", upstream.headers.get("content-type") || "application/octet-stream");
  for (const name of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
    const v = upstream.headers.get(name);
    if (v) out.set(name, v);
  }
  if (!out.has("accept-ranges")) out.set("Accept-Ranges", "bytes");
  out.set("Cache-Control", "public, max-age=3600");

  if (download) {
    const cd = upstream.headers.get("content-disposition") || "";
    out.set("Content-Disposition", cd.includes("filename=") ? cd : "attachment");
  }

  return new Response(upstream.body, { status: upstream.status, headers: out });
}
