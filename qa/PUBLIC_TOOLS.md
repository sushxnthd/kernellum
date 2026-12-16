# Public tools regression suite

Run with Node 22+, Chrome and Playwright. Use clean sibling checkouts called `kernellum`, `lucent`, `agnXiv` and `orynt`. From their common parent directory, with Playwright installed there, run

```sh
node kernellum/qa/public-tools.cjs
```

The script serves local files via Playwright routing in an isolated browser context. GitHub responses are fixtures. Camera capture uses a generated 30 fps stream. No school records, participant recordings, API tokens or GitHub submissions are required. The suite checks widths of 320, 390, 768 and 1366 CSS pixels. A successful result covers browser interactions and responsive layout, with no physical camera, external service or field validation.

The four offline research tools also have independent Node tests in their source repositories. In each respective checkout, run `node --test tools/workbench.test.cjs`.
