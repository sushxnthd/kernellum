# Kernellum website

GitHub Pages serves docs/ at https://sushxnthd.github.io/kernellum/. Keep the project prefix when serving locally. The five main routes use the original Nuxt pages and their WebGL, Anime.js and Lottie effects from revision 2e97553458b9aef6e90afb6b0f40e8369999f180. The homepage heading is “Search the Machine”. Use the existing wordmark, mineral green palette, split images, animated dot field and floating menu. The Tools and Archive links live in the menu.

## Editing

The rendered copy is in docs/_nuxt/replica-data.js. Keep the initial HTML in each route consistent with the client data. The responsive type and image treatment are in docs/kernellum-brand.css and docs/kernellum-image-replacements.js. The shared animation engine requires paths under /kernellum/media-files/. Avoid replacing the main pages with the static styles from docs/lab.

The publication index, report records, archive, tool pages and K1 comparison are static. Public GitHub issue drafts open for review. No message is posted automatically.

## Checks

From the repository root, run node qa/site.cjs with Node 22+, Chrome and Playwright. Requests are routed to the local docs tree. Check live deployment separately. Review desktop and mobile images after the animation starts and scroll past the hero. The background is decorative. Workload estimates use results/k1_closed_loop_validation.json.
