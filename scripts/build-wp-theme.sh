#!/usr/bin/env bash
# Builds the v3 design into the WordPress child theme: wp-theme/zythex-v3/site/.
#
#   scripts/build-wp-theme.sh [path/to/parent-theme/assets/reports.json]
#
# Works on a temporary copy of the repo: only the live routes are kept and moved to the site root, the app is
# exported as static files (NEXT_PUBLIC_ZX_TARGET=wp), and image paths are pointed at the theme folder.
# The preview build and the /v3 routes in this repo are not changed.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
THEME="$ROOT/wp-theme/zythex-v3"
PREFIX=/wp-content/themes/zythex-v3/site
WORK="$ROOT/.wpbuild"   # inside the repo so node_modules resolves; git-ignored
rm -rf "$WORK" && mkdir -p "$WORK"
trap 'rm -rf "$WORK"' EXIT

tar -C "$ROOT" --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./out --exclude=./wp-theme --exclude=./public/previews --exclude=./.vercel --exclude=./.wpbuild -cf - . | tar -C "$WORK" -xf -
[ -n "${1:-}" ] && cp "$1" "$WORK/components/v3/wp-reports.json"

# app/: root layout + the live routes in a route group at "/"
cd "$WORK/app"
mkdir "(site)"
for r in page.tsx layout.tsx error.tsx shop product mix-match lab-results verify page-shell; do cp -r "v3/$r" "(site)/$r"; done
find . -mindepth 1 -maxdepth 1 ! -name "(site)" ! -name globals.css -exec rm -rf {} +
# the home page title comes from WordPress, not the preview's metadata
sed -i 's/^export const metadata: Metadata = { title: "Zythex Labs · v3 preview" };/export const metadata: Metadata = {};/' "(site)/page.tsx"
cat > layout.tsx <<'TSX'
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["400", "500", "600", "700", "800"] });

// WordPress prints the title, description and robots tags for these pages (see the theme's zx3-page.php).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  );
}
TSX
cd "$WORK"
cat > next.config.ts <<TS
import type { NextConfig } from "next";
const nextConfig: NextConfig = { reactStrictMode: true, output: "export", trailingSlash: true, assetPrefix: "$PREFIX", images: { unoptimized: true }, turbopack: { root: "$ROOT" } };
export default nextConfig;
TS

NEXT_PUBLIC_ZX_TARGET=wp NEXT_TELEMETRY_DISABLED=1 npx next build

# images live in the theme folder, not at the site root, under a folder named after their content
# (site/i/<hash>/c5f/...). They are served with a one-year browser cache, so a changed image must get a new
# URL or returning visitors keep the old copy; the hash changes whenever any image changes.
IMGV=$(cd "$WORK/out" && find c5f c5v -type f -print0 | sort -z | xargs -0 sha1sum | sha1sum | cut -c1-10)
mkdir -p "$WORK/out/i/$IMGV" && mv "$WORK/out/c5f" "$WORK/out/c5v" "$WORK/out/i/$IMGV/"
python3 - "$WORK/out" "$PREFIX/i/$IMGV" <<'PY'
import os, re, sys
out, prefix = sys.argv[1], sys.argv[2]
pat = re.compile(r'(?<=["\'`(,\s])/(c5[fv])/')
n = 0
for d, _, files in os.walk(out):
    for f in files:
        if f.endswith((".html", ".js", ".css", ".txt", ".json")):
            p = os.path.join(d, f); s = open(p, encoding="utf-8").read()
            t, k = pat.subn(prefix + r"/\1/", s)
            if k: open(p, "w", encoding="utf-8").write(t); n += k
print(f"rewrote {n} image paths")
PY

rm -rf "$THEME/site" && mkdir -p "$THEME/site"
cp -r "$WORK/out/." "$THEME/site/"
rm -f "$THEME/site/404.html" "$THEME/site/index.txt"
# the parent theme's CSS scoped to the .zx3-app wrapper (cart, checkout, My Account, partner pages in the v3 frame)
if [ -n "${1:-}" ] && [ -f "$(dirname "$(dirname "$1")")/style.css" ]; then
  node "$ROOT/scripts/scope-legacy-css.mjs" "$(dirname "$(dirname "$1")")" "$THEME/zx3-app.css"
fi
echo "images: $PREFIX/i/$IMGV"
echo "built: $(find "$THEME/site" -name index.html | wc -l) pages, $(du -sh "$THEME/site" | cut -f1)"
