import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  return {
    /* The site is served from GitHub Pages: no server, so the build is a static
       export into out/ and next/image hands the files over as they are — which
       is why everything under public/ is already cut to a web size. See
       DEPLOY.md. */
    output: "export",
    images: { unoptimized: true },
    /* Test benches for `next dev` alone: a route whose page is `page.dev.tsx`
       (app/dev/…) exists only on the development server, and never in out/. */
    ...(phase === PHASE_DEVELOPMENT_SERVER && {
      pageExtensions: ["dev.tsx", "tsx", "ts", "jsx", "js"],
    }),
  };
}
