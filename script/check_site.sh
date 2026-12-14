#!/usr/bin/env bash

set -euo pipefail

if command -v node >/dev/null 2>&1; then
  node script/test_reader_context.js
  node script/test_persian_content.js
  node script/test_feed_layout.js
  node script/test_mermaid_diagrams.mjs
  node script/test_silent_libretto.js
  node script/test_layout_styles.js
else
  echo "Node is unavailable; skipped JavaScript unit checks." >&2
fi

grep -q '^url: "https://adelbordbari.github.io"' _config.yml
grep -q 'include seo.html' _layouts/default.html
grep -q 'dir="{{ page_direction }}"' _layouts/default.html
grep -q 'page.document_lang' _layouts/default.html
grep -q 'property="og:title"' _includes/seo.html
grep -q 'name="twitter:card"' _includes/seo.html
grep -q 'application/ld+json' _includes/seo.html
grep -q 'include relative-date.html' _includes/meta.html
grep -q 'include reading-time.html' _includes/meta.html
grep -q 'include reading-progress.html' _layouts/post.html
grep -q 'class="reading-region prose" lang="{{ content_language }}" dir="{{ content_direction }}"' _layouts/post.html
grep -q 'class="page-content" lang="{{ content_language }}" dir="{{ content_direction }}"' _layouts/page.html
grep -q 'post-content comic-post" lang="{{ content_language }}" dir="{{ content_direction }}"' _layouts/comic.html
grep -q 'lang="en" dir="ltr"' _includes/relative-date.html
grep -q 'per_page: 100' code.md
grep -q 'per_page: 100' farsi.md
grep -q 'collection_name: farsi' farsi.md
grep -q 'document_dir: rtl' farsi.md
grep -q 'site.farsi' _includes/simple-collection-index.html
grep -q 'open.spotify.com/artist/6DURi8sSjUQLijYlINTbuo' about.md
grep -q 'per_page: 100' etc.md
test -f _etc/2026-11-21-silent-libretto.md
test ! -e _etc/2026-11-21-silent-libretto
grep -q 'total_pages > 1' _includes/pagination.html
if grep -q 'total_pages > 0' _includes/pagination.html; then
  echo "Pagination must not render for single-page sections." >&2
  exit 1
fi
grep -q 'has_backstory' _layouts/comic.html
grep -q 'post-content comic-post' _layouts/comic.html
grep -q 'grid-template-columns: 9.5rem minmax(0, 1fr) 9rem' _sass/classes.sass
grep -q 'grid-template-columns: 7.75rem minmax(0, 1fr)' _sass/classes.sass
grep -q 'page.caption' _layouts/comic.html
grep -q 'comic-post__caption' _layouts/comic.html
grep -q 'reader-context.js' _layouts/default.html
grep -q 'mermaid-diagrams.mjs' _layouts/default.html
grep -q 'cdn.jsdelivr.net/npm/mermaid' _layouts/default.html
grep -q 'relative-time' _includes/relative-date.html
grep -q '200' _includes/reading-time.html
grep -q 'calculateProgress' assets/js/reader-context.js
grep -q 'prepareMermaidDiagrams' assets/js/mermaid-diagrams.mjs
grep -q 'enhanceMermaidDiagrams' assets/js/mermaid-diagrams.mjs
grep -q 'theme: '"'"'base'"'"'' assets/js/mermaid-diagrams.mjs
grep -q 'mermaid-zoom__detail' _sass/basic.sass
grep -q 'reading-progress__fill' _sass/basic.sass
grep -q 'height: 3px' _sass/editorial.sass
grep -q '.comic-post__caption' _sass/classes.sass
grep -q 'lang: fa' _album/2026-04-15-88-radio-tehran.md
grep -q '\[dir="rtl"\]' _sass/basic.sass
grep -q '@media (prefers-reduced-motion: reduce)' _sass/classes.sass
grep -q '@media (max-width: 30rem)' _sass/layout.sass
grep -q 'overflow-wrap: anywhere' _sass/basic.sass
grep -q '\.mermaid' _sass/basic.sass
grep -q 'figcaption' _sass/basic.sass
grep -q 'grid-template-columns: 1fr' _sass/classes.sass
grep -q 'View my Last.fm profile' _includes/lastfm.html
grep -q 'user.getrecenttracks' _includes/lastfm.html
grep -q 'ws.audioscrobbler.com' _includes/lastfm.html
grep -q 'lastfm_api_key:' _config.yml
if grep -q 'recentfm.rknight.me' _includes/lastfm.html; then
  echo "Dead recentfm service must not be referenced; it rickrolls every username." >&2
  exit 1
fi
grep -q 'View my Letterboxd profile' _includes/letterboxd.html
grep -q 'persian-content.js' _includes/letterboxd.html
grep -q 'feed-layout.js' _includes/letterboxd.html
grep -q 'feedLayout.limitFeed' _includes/letterboxd.html
grep -q 'annotatePersianElements' _includes/letterboxd.html
grep -q 'noscript' _includes/lastfm.html
grep -q 'noscript' _includes/letterboxd.html
grep -q 'Perhaps if I make myself write I shall find out what is wrong with me.' _includes/archive.html
grep -q 'catalog-table' _includes/archive.html
grep -q 'site-cover__calibration' _includes/archive.html
grep -q 'album-item__specs' _includes/album-index.html
grep -q 'comic-card__number' _includes/comic-index.html
grep -q 'about-lede' about.md
grep -q 'contact-ledger' about.md
grep -q 'religiously proud of my playlists' about.md
grep -q 'file: "stories.md", icon: book-open, group: stories' _config.yml
grep -q 'navigation_group: stories' stories.md
grep -q 'navigation_group: stories' theater.md
grep -q 'navigation_group: stories' comics.md
grep -q "collection_icons = 'comments,theater-masks'" assets/fontawesome/icons.svg
grep -q '5 selected projects' projects.md
grep -q 'adelbordbari/pyviz' projects.md
grep -q 'adelbordbari/framez' projects.md
grep -q 'adelbordbari/genjenius' projects.md
grep -q 'href="/projects/framez/"' projects.md
grep -q 'href="/projects/genjenius/"' projects.md
grep -q 'github.com/adelbordbari/framez' projects/framez.md
grep -q 'github.com/adelbordbari/genjenius' projects/genjenius.md
grep -q 'icons: { icon: "/favicon.ico" }' maproute/app/layout.tsx
test ! -e maproute/app/icon.svg
grep -q 'title: "Recovering 19 GB from Docker"' _code/2026-12-05-recovering-19gb-from-docker.md
grep -q 'No containers were removed or restarted.' _code/2026-12-05-recovering-19gb-from-docker.md
if grep -qi 'cafejobz' _code/2026-12-05-recovering-19gb-from-docker.md; then
  echo "Business-specific identifiers must not appear in the Docker cleanup post." >&2
  exit 1
fi
grep -q '\.about-lede' _sass/classes.sass
grep -q '\.contact-ledger' _sass/classes.sass
grep -q 'font-variant-numeric: tabular-nums' _sass/classes.sass
grep -q '\.catalog-row a\[role="cell"\]::after' _sass/classes.sass
grep -q '\.collection-list::before' _sass/classes.sass
if grep -q '\.collection-row::before' _sass/classes.sass; then
  echo "Collection row date tick must not overlap dates." >&2
  exit 1
fi
grep -q 'permalink: /album/artists/' album/artists.html
test -f assets/fonts/Vazirmatn-Regular.woff2
test -f assets/js/persian-content.js
test -f assets/js/feed-layout.js
test -f assets/fonts/DepartureMono-Regular.woff2
grep -q 'font-family: "Departure Mono"' _sass/font.sass
grep -q '\$paper: #050505' _sass/index.sass
grep -q '\$sheet: #0d0d0d' _sass/index.sass
grep -q '\$raised: #1a1a1a' _sass/index.sass
grep -q '\$ink: #ffffff' _sass/index.sass
grep -q '\$muted: #a6a6a6' _sass/index.sass
grep -q '\$rule: #2e2e2e' _sass/index.sass
grep -q '\$rule-strong: #ffffff' _sass/index.sass
grep -q '\$accent-red: #c918c9' _sass/index.sass
grep -q '\$accent-yellow: #ff6bd8' _sass/index.sass
grep -q '\$accent-blue: #00c4c4' _sass/index.sass
grep -q '\$accent-magenta: #ff2bd6' _sass/index.sass
if grep -q -E '#7c5f24|#456276|#a6717d|#7a8452|#5d5a77|#43584a|#3e5c74|#75593a|#151619|#1d1f24|#26292f|#eae6dc|#a39b8d|#2e3239|#9c4439|#b05746|#8a5a52|#bd7458|#6e3f38|#a67163|#9c5a52|#5d3a36' _sass/index.sass; then
  echo "Removed accent hues must not return; palette is the cyber-dither neon spectrum." >&2
  exit 1
fi
grep -q '\$gallery-paper: \$paper' _sass/index.sass
grep -q '\$gallery-ink: \$ink' _sass/index.sass
grep -q '\$radius-soft: 0' _sass/index.sass
grep -q '\$font-family-display: "PT Serif"' _sass/index.sass
grep -q '\$font-family-ui: "PT Sans"' _sass/index.sass
grep -q '\$font-family-mono: "Departure Mono"' _sass/index.sass
grep -q '@import index, font, basic, layout, classes, editorial' assets/css/index.sass
if grep -R -n -E 'folio-mark\.svg|✦' _sass assets/css --include='*.sass'; then
  echo "Decorative folio ornaments must not remain in the microdesign layer." >&2
  exit 1
fi
if grep -R -n -E 'site-cover__art-field|site-cover__visual-grid|site-cover__artifact' _includes/archive.html _sass/classes.sass; then
  echo "Homepage quote area must stay clean: decorative art grid/artifacts remain." >&2
  exit 1
fi
if grep -q -E 'catalog-row:not\(\.catalog-row--head\):nth-child|collection-row:nth-child|album-item:nth-child\(4n\+|comic-card:nth-child\(5n\+' _sass/classes.sass; then
  echo "Randomized nth-child layout offsets or color variants remain." >&2
  exit 1
fi
if grep -q -E 'margin-(left|right): clamp\(0rem, [0-9]vw' _sass/classes.sass; then
  echo "Alternating row margins remain." >&2
  exit 1
fi
if grep -q 'grid-template-columns: minmax(0, 1.15fr) minmax(18rem, .85fr)' _sass/classes.sass; then
  echo "Activity widgets must be stacked, not side-by-side." >&2
  exit 1
fi
grep -q 'body.is-home' _sass/basic.sass
grep -q '\.is-home \.site-cover' _sass/classes.sass
if grep -q 'background-attachment: fixed' _sass/basic.sass; then
  echo "Generated page background must not use fixed attachment." >&2
  exit 1
fi
if grep -q 'filter: blur' _sass/basic.sass; then
  echo "Generated page background must not use blur filters." >&2
  exit 1
fi
if grep -q -E '^body::(before|after)' _sass/basic.sass; then
  echo "Generated page background must not use fixed body pseudo-layers." >&2
  exit 1
fi
if grep -q 'mix-blend-mode' _sass/basic.sass _sass/classes.sass; then
  echo "Generated page background must not use blend modes." >&2
  exit 1
fi
if grep -q 'repeating-radial-gradient' _sass/basic.sass _sass/classes.sass; then
  echo "Generated page background must not use dense radial grain." >&2
  exit 1
fi
if grep -R -n 'rgba(\$accent-yellow' _sass assets/css --include='*.sass'; then
  echo "Yellow overlay gradients must not be used on dark panels." >&2
  exit 1
fi
if grep -R -n 'font-size: clamp' _sass assets/css --include='*.sass'; then
  echo "Typography must not scale font size with viewport width." >&2
  exit 1
fi
grep -q 'background: var(--reading-paper, $gallery-paper)' _sass/basic.sass
grep -q 'background-image: none' _sass/basic.sass
grep -q 'box-shadow: 0 0 0 1px rgba($gallery-ink, .08)' _sass/basic.sass
grep -q 'width: 75vw' _sass/basic.sass
grep -q 'max-width: 88ch' _sass/basic.sass
grep -q 'site-cover__primary' _includes/archive.html
grep -q 'site-cover__secondary' _includes/archive.html
grep -q 'site-cover__mark" aria-hidden="true"' _includes/archive.html

if rg -n '```[A-Za-z0-9_+-]+ id="' _code _etc _album _comics >/dev/null; then
  echo "Nonstandard fenced code block attributes remain in markdown content." >&2
  exit 1
fi

if grep -q -E '>Kind<|>Class<|>Project<|>Article<|>Status<|>Stack<' _includes/meta.html _includes/simple-collection-index.html; then
  echo "Classification-heavy metadata remains reader-facing." >&2
  exit 1
fi

if grep -q -E 'site-cover__issue|barcode-divider|REF-' _includes/archive.html _includes/simple-collection-index.html; then
  echo "Artificial issue, barcode, or reference labels remain." >&2
  exit 1
fi

if grep -q 'comic-hero__kicker' _includes/comic-index.html; then
  echo "Comic archive kicker remains." >&2
  exit 1
fi

if grep -R -n -E '^:{1,2}[a-zA-Z-]+' _sass assets/css --include='*.sass'; then
  echo "Top-level pseudo selectors must be prefixed for legacy GitHub Pages Sass." >&2
  exit 1
fi

if grep -q 'comic-marquee' _includes/comic-index.html; then
  echo "Legacy comic marquee remains in the comic index." >&2
  exit 1
fi

if grep -R -n 'fonts.googleapis.com' _sass assets/css; then
  echo "External Google Fonts import remains in source styles." >&2
  exit 1
fi

if grep -q -E 'REF-|coordinates|system-ready|version-label' _includes/archive.html _layouts/*.html; then
  echo "Fictional technical metadata is reader-facing." >&2
  exit 1
fi

if command -v bundle >/dev/null 2>&1; then
  bundle exec jekyll build

  test -f _site/index.html
  test -f _site/code/index.html
  test -f _site/code/2026-12-05-recovering-19gb-from-docker/index.html
  test -f _site/farsi/index.html
  test -f _site/etc/index.html
  test -f _site/etc/2026-11-21-silent-libretto/index.html
  test -f _site/album/index.html
  test -f _site/album/artists/index.html
  test -f _site/comics/index.html
  test -f _site/stories/index.html
  test -f _site/theater/index.html
  test -f _site/theater/the-last-performance/index.html
  test -f _site/assets/audio/silent-libretto/the-last-performance.mp3
  test -f _site/about/index.html
  test -f _site/projects/framez/index.html
  test -f _site/projects/genjenius/index.html
  test -f _site/feed.xml
  grep -q 'site-cover' _site/index.html
  grep -q 'site-cover__primary' _site/index.html
  grep -q 'site-cover__secondary' _site/index.html
  grep -q 'site-cover__mark" aria-hidden="true"' _site/index.html
  ! grep -q -E 'site-cover__art-field|site-cover__visual-grid|site-cover__artifact' _site/index.html
  grep -q 'catalog-table' _site/index.html
  grep -q 'Perhaps if I make myself write I shall find out what is wrong with me.' _site/index.html
  grep -q 'catalog-kind' _site/index.html
  ! grep -q -E 'cover-specs|specimen-grid' _site/index.html
  grep -q 'post-header__meta' _site/code/2025-12-03-paint-the-code/index.html
  grep -q 'Recovering 19 GB from Docker' _site/code/2026-12-05-recovering-19gb-from-docker/index.html
  grep -q '82 GB (85%) to 63 GB (65%)' _site/code/2026-12-05-recovering-19gb-from-docker/index.html
  grep -q 'class="relative-time"' _site/index.html
  grep -q 'class="reading-time"' _site/code/index.html
  grep -q 'class="reading-progress"' _site/code/2025-12-03-paint-the-code/index.html
  grep -q '>Theater<' _site/index.html
  grep -q 'View all Theater entries' _site/index.html
  grep -q 'href="/stories/" class="selected" aria-current="page"' _site/stories/index.html
  grep -q 'href="/stories/" class="selected" aria-current="page"' _site/theater/index.html
  grep -q 'href="/stories/" class="selected" aria-current="page"' _site/comics/index.html
  grep -q 'class="page-content" lang="en" dir="ltr"' _site/stories/index.html
  grep -q 'class="page-content" lang="fa" dir="rtl"' _site/farsi/index.html
  ! grep -R -q 'dir="/' _site --include='*.html'
  grep -q 'id="theater-masks"' _site/assets/fontawesome/icons.svg
  grep -q 'id="comments"' _site/assets/fontawesome/icons.svg
  grep -q 'Paint the Code' _site/projects/index.html
  grep -q 'Framez' _site/projects/index.html
  grep -q 'Genjenius' _site/projects/index.html
  grep -q 'href="/projects/framez/"' _site/projects/index.html
  grep -q 'href="/projects/genjenius/"' _site/projects/index.html
  grep -q 'View the source and sample images on GitHub' _site/projects/framez/index.html
  grep -q 'View the Genjenius source on GitHub' _site/projects/genjenius/index.html
  grep -q '<link rel="icon" href="/favicon.ico"' _site/projects/atlas-run/index.html
  ! grep -q '/projects/atlas-run/icon.svg' _site/projects/atlas-run/index.html
  grep -q 'The Last Performance' _site/theater/index.html
  grep -q 'data-silent-libretto' _site/theater/the-last-performance/index.html
  grep -q 'The theatre is empty' _site/theater/the-last-performance/index.html
  grep -q 'data-src="/assets/audio/silent-libretto/the-last-performance.mp3"' _site/theater/the-last-performance/index.html
  grep -q 'data-libretto-play[^>]*disabled' _site/theater/the-last-performance/index.html
  ! grep -q '<audio[^>]* src=' _site/theater/the-last-performance/index.html
  ! grep -q 'data:audio' _site/theater/the-last-performance/index.html
  test ! -e _site/_prototypes
  grep -q 'role="progressbar"' _site/code/2025-12-03-paint-the-code/index.html
  grep -q 'min read' _site/code/2025-12-03-paint-the-code/index.html
  grep -q 'چارچوبی برای واژه‌گزینی' _site/farsi/index.html
  grep -q 'class="reading-region prose" lang="fa" dir="rtl"' _site/farsi/2026-11-07-rephrasing/index.html
  ! grep -q 'چارچوبی برای واژه‌گزینی' _site/etc/index.html
  test ! -e _site/etc/2026-11-07-rephrasing/index.html
  grep -q '<h2 id="preface">Preface</h2>' _site/etc/2026-11-21-silent-libretto/index.html
  grep -q '<strong>Silent Libretto</strong>' _site/etc/2026-11-21-silent-libretto/index.html
  ! grep -q '## Preface' _site/etc/2026-11-21-silent-libretto/index.html
  grep -q 'reader-context.js' _site/code/2025-12-03-paint-the-code/index.html
  grep -q 'mermaid-diagrams.mjs' _site/code/2025-12-03-paint-the-code/index.html
  grep -q 'cdn.jsdelivr.net/npm/mermaid' _site/code/2025-12-03-paint-the-code/index.html
  ! grep -q -E '>Kind<|>Class<|>Project<|>Article<|>Status<|>Stack<' _site/code/2025-12-03-paint-the-code/index.html
  grep -q 'artist-index' _site/album/artists/index.html
  grep -q 'The Smiths' _site/album/artists/index.html
  grep -q 'rel="canonical"' _site/index.html
  grep -q 'property="og:title"' _site/index.html
  grep -q 'name="twitter:card"' _site/index.html
  grep -q 'application/ld+json' _site/index.html
  grep -q '<html lang="en" dir="ltr">' _site/album/2026-04-15-88-radio-tehran/index.html
  grep -q '<article class="post-content">' _site/album/2026-04-15-88-radio-tehran/index.html
  grep -q '<div class="reading-region prose" lang="fa" dir="rtl">' _site/album/2026-04-15-88-radio-tehran/index.html
  grep -q 'class="relative-time"[^>]*lang="en" dir="ltr"' _site/album/2026-04-15-88-radio-tehran/index.html
  grep -q 'application/atom+xml' _site/index.html
  bash script/test_comics_site.sh _site

  if grep -q 'fonts.googleapis.com' _site/assets/css/index.css; then
    echo "External Google Fonts import remains in compiled CSS." >&2
    exit 1
  fi

  EDITORIAL_CSS_PATH=_site/assets/css/index.css node script/test_editorial_identity.js
  grep -qi '#050505' _site/assets/css/index.css
  grep -q -E '#ffffff|#fff[^0-9a-f]' _site/assets/css/index.css
  grep -qi '#c918c9' _site/assets/css/index.css
  grep -qi '#ff6bd8' _site/assets/css/index.css
  grep -qi '#00c4c4' _site/assets/css/index.css
  grep -qi '#ff2bd6' _site/assets/css/index.css
  grep -qi '#00e5e0' _site/assets/css/index.css
  if grep -qi -E '#7c5f24|#456276|#a6717d|#7a8452|#5d5a77|#43584a|#3e5c74|#75593a|#151619|#1d1f24|#26292f|#eae6dc|#a39b8d|#2e3239|#9c4439|#b05746|#8a5a52|#bd7458|#6e3f38|#a67163|#9c5a52|#5d3a36|#6e3a34|#7a4a3a|#4a3f3d|#53413e' _site/assets/css/index.css; then
    echo "Removed accent hues remain in compiled CSS." >&2
    exit 1
  fi
  grep -q 'Departure Mono' _site/assets/css/index.css
else
  echo "Bundler is unavailable; skipped generated-site checks." >&2
fi

echo "Site acceptance checks passed."
