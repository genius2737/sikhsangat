# 121-design-polish notes
Done: feat_design_polish (default off): Home hero with licensed Darbar Sahib photo (Wikimedia Commons, CC BY-SA 4.0, Bernard Gagnon; record in src/credits/records.ts), greeting, Hukamnama and continue card, 4 quick tiles, Explore 'View all', Skeleton loading, paper reading page (light mode only), tab bar refinement. Own vector Khanda in src/art/Symbols.tsx (hero only, not on buttons).
feat_guru_images (default off): GuruPortrait shows a text-and-Khanda card; no Guru picture is licence-cleared, so none is bundled. Owner to supply or approve images.
Credits page: app/credits.tsx (linked from More). Both switches added to backend/server.js settings list and DEFAULT_CONFIG.
Tested: npm run typecheck OK; test:theme, test:a11y (18), test:layout, test:settings (25), test:admin-preview OK. Screenshots 390 and 1280 before/after in notes\121-design-polish-shots.
Not passing here: `npm test` (backend) stops on a network test (ECONNREFUSED, needs a running server/network); not confirmed whether it fails on base too.
Untested: real phone, dark mode by eye, Gurmukhi on old phones, large-text and reduced-motion by eye, Credits page screenshot.
Next: owner turns on feat_design_polish in preview and checks; owner picks Guru images; add more licensed photos with records.
Undo: leave both switches off, or revert the PR.
