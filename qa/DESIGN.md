# Kernellum web edition

The live website is served directly from docs/ at https://sushxnthd.github.io/kernellum/. No install or build step is needed to serve it. Keep the /kernellum/ base when mounting the directory. HTML includes the content and navigation before JavaScript runs. The archive is a snapshot of the repository on 16 December 2026. New reports need an entry in publications.json, an HTML record, a PDF, index links and a sitemap entry.

## Visual reference

Reference https://www.boonglobal.io/ viewed 16 December 2026. A full-page desktop capture at 1440 × 900 showed a centered floating menu, two offset uppercase lines, a photographic montage divided at 50% and 66.7% of viewport height, compact captions and staggered research cards. A scaled inspection placed the first horizontal split near 44% of viewport width. The extracted heading size was 164 px with MSCHN, Suisse Int’l body type and 12 px labels. Mobile crops, motion and secondary pages are adaptations.

The lab palette uses #050705, #f0f2e8 and #99f383. Shared styles and progressive enhancements live in docs/lab. The homepage uses the lab’s existing 01-hero-v2.webp and WebP encodings of images 02, 03 and 04 from docs/kernellum-replacements. Images 09 and 10 support inner pages. Keep photography decorative and render findings as selectable text. The dot field is illustrative. Only the K1 comparison uses numerical research data, from results/k1_closed_loop_validation.json.

## Verification

Run node qa/site.cjs from the repository root with Node 22+, Playwright and Chrome. The script routes requests to the local docs tree. It tests six widths, internal routes and fragment targets, report file signatures, menus, filtering, all workload choices, workbench report round trips and Lattice export. Screenshots and the external URL inventory go in work/. Live GitHub Pages and outbound destinations require separate checks. The prior standalone workbench logic is retained with site-specific styling. Collaboration links open GitHub drafts without posting.
