# Browser protections and private administrator settings

Reviewed: 2026-11-28. This document describes the prepared patch. Production
application is pending approval; no live configuration or database records were
changed while preparing it.

## Findings and causes

The VibeCrack quick scan reported two low-severity observations:

- The HTML response lacked Content-Security-Policy, frame protection and
  Referrer-Policy. Express did not configure these either. The frontend is a
  Render static site, so API middleware alone cannot protect its HTML response.
- Public `/api/catalog` responses included the entire `systemPermissions` object.
  The frontend obtained administrator settings from this shared public payload.
  Reading these switches did not grant permission to change them; the write
  endpoint already required an authenticated administrator.

## Changes

`Backend/src/securityHeaders.ts` defines a policy shared by Express and Vite
production preview. `docs/render-security-headers.json` is the matching set of
four Render header rules for `/*`:

- CSP permits same-origin scripts and the SHA-256 hash of the exact existing
  theme bootstrap. It does not allow arbitrary inline scripts or eval.
- `frame-ancestors 'none'` and `X-Frame-Options: DENY` prevent embedding TaraSibale.
  The separate `frame-src` allows the existing Google Maps embed, so displaying
  that supported child frame remains possible. Google may have its own policy
  inside its frame; TaraSibale's parent policy does not control Google's code.
- HTTPS photo/tile sources, data/blob images and inline style attributes remain
  supported. Leaflet and Motion require inline styles for positioning/animation.
- Referrer-Policy is `strict-origin-when-cross-origin`; nosniff is explicit.

The theme bootstrap hash must be updated if that inline script changes. The
production browser tests compare every built inline script with the policy,
so a stale hash fails verification rather than silently breaking theme startup.

`GET /api/catalog` now omits administrator settings for every caller and no
longer queries the settings table. `GET /api/admin/permissions` sits behind the
existing session and administrator middleware. The frontend requests it only
for an administrator; guest/traveler catalog loading does not depend on it.
The existing protected PUT and server-side feature enforcement are unchanged.
No schema migration, seed or change to stored settings is required. Default
portfolio mode remains enabled in source.

## Verified hosting boundary

Render service `tarasibale` (`srv-dc4s2qdg1s2s73fk4hgg`) serves `Frontend/dist`
from the repository's main branch. Automatic deploys are off. Its existing
`/api/*` rewrite forwards to Supabase project `fcaxfxwhuulajtsfgxdz`, function
`api`. Header rules were empty at inspection.

The deployed Edge Function uses the Express adapter and explicitly selects full
mode. The prepared Edge candidate changes only `app.js`, `api.js` and adds
`securityHeaders.js`; it preserves its entrypoint, imports, cookie settings,
existing full-mode choice and database configuration references. Database
credentials were not read or copied. A rollback copy of function version 1 and
the candidate are staged at `/tmp/tarasibale-edge-security/` for this session;
these temporary files are not a durable deployment source.

## Verification

- Regression failures were observed before the fixes: missing headers, public
  settings in portfolio/full-mode catalogs and no protected GET settings route.
- Workspace unit/HTTP tests: 97 passed (69 frontend, 28 backend).
- PostgreSQL integration: 29 passed using a disposable PostgreSQL instance.
  Existing application and hosted database records were not connected to.
- The exact staged Edge candidate passed guest (401), ordinary-user (403) and
  administrator (200) settings checks, with no settings in any catalog.
- Production browser checks: six passed across desktop/mobile Chromium. Tests
  load both map viewers, allow the Google embed via a local fixture, exercise
  the admin settings UI, reject injected inline scripts and reject framing.
  These verify browser policy compatibility, not Google's current imagery.
- Typecheck, lint and build passed. Lint retains existing React effect warnings.
- Initial test infrastructure failures were corrected: a CommonJS test path used
  `import.meta`, and the Chromium runtime was missing. No browser pass was
  claimed until the test runner and installed browser completed successfully.

Run from the repository root:

```sh
npm run typecheck
npm run lint
npm test
npm run test:integration
npm run build
npm run test:security-browser
```

Use a disposable database for integration checks when preserving local data is
required. Do not run migrations or seeds against production for this repair.

## Live application plan (approval required)

1. Commit and push the reviewed source on main, retaining existing Render
   environment values and deployment mode. Deploy the updated frontend.
2. Replace only the prepared API files in the existing Supabase function,
   preserving the function's current gateway and application authentication.
3. Add the four rules in `render-security-headers.json` to the existing Render
   static site. Do not replace the existing API rewrite or create another service.
4. Recheck the public homepage headers, catalog omission, anonymous settings
   rejection, theme startup, Google Satellite and Trails & Places. Refresh
   existing browser tabs so their loaded frontend matches the new API contract.

If a step fails, preserve the previous frontend deployment and saved function
version for rollback. Do not claim the scan findings fixed on the live site
until these readbacks pass.

References: [Render static response headers](https://render.com/docs/static-site-headers)
and [Supabase function deployment](https://supabase.com/docs/guides/functions/deploy).
