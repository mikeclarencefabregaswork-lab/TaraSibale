import type { Page } from "@playwright/test";

/** Mirrors Vite's React-refresh bootstrap for isolated component pages. */
export async function openComponentFixture(page: Page, name: string) {
  await page.route(`**/${name}-fixture`, route => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1">
      <script type="module">
        import RefreshRuntime from "/@react-refresh";
        RefreshRuntime.injectIntoGlobalHook(window);
        window.$RefreshReg$ = () => {};
        window.$RefreshSig$ = () => type => type;
        window.__vite_plugin_react_preamble_installed__ = true;
      </script>
      </head><body><div id="root"></div><script type="module" src="/test/${name}-fixture.tsx"></script></body></html>`,
  }));
  await page.goto(`/${name}-fixture`);
}
