# Audio preparation

- Append pending Sulafat takes with `package-sulafat-finish.py`, preserving all earlier keys and checking measured boundaries; consume only the authorised plan group so resumptions do not duplicate usable takes or activate other classes.
- Keep Cloudflare server worker files (`_worker.js`) in `PWA_GLOB_IGNORES` (`pwa-output.ts`): Cloudflare answers 404 for them and one failed precache entry cancels the offline install.
- Package the Classes 2–7 classroom delta with `package-foundation-audio.py` only from measured takes and the preserved generation plan; verified repairs stay separate and no suitable earlier Sulafat take is regenerated.
- `export-foundation-sulafat-plan.ts` covers Classes 2–16 including the English classroom lines of B1/B2; record only lines it reports missing and append them to `voice-pack-corrections.json`, so existing takes are always reused.
