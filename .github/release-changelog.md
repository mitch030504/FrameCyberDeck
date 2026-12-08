**Highlights**

- Synced to upstream VR CyberDeck 2.2.0 (`3094fd6`), adding **Pull to PC** for Android ADB titles, the **Ports** library filter, the ADB shell **Safety Check Fix** shortcut, local trailer hiding, and fuzzy trailer fallback matching.
- Updated catalog credential handling and release secrets after the 0.3.0 build secret retirement; key exchange failures and refresh errors now surface their actual reason instead of a generic failure or misleading "not configured" message.
- Kept Frame CyberDeck's `CatalogKeyService` short-lived exchange, hardened Electron window defaults, `0.x` versioning, and Steam Frame / Venture target paths.

**Added**

- **Pull to PC** action in game details and the context menu (Android ADB targets only; hidden for Steam Frame and Venture PC targets), pulling installed APKs and OBB folders to a chosen directory.
- **Ports** filter button backed by `resources/ports.json` and `portDetection.ts`.
- **Safety Check Fix** shortcut in the ADB shell toolbar (`safetyFix.ts`) without echoing raw shell commands.
- Local **Wrong trailer** / **Restore trailer** toggle stored per package in `localStorage`, plus unique fuzzy trailer fallback matching and community trailer override/report updates.
- Backup restore version-mismatch and extra-file warnings in backup logs, plus TLS network-block explanations.

**Changed**

- Synced to upstream VR CyberDeck 2.2.0 (`3094fd6`), keeping `CatalogKeyService` (`https://vrsrc.fyi/api/mirror/app-key`) and `FRAME_CYBERDECK_RELEASE_BUILD=1` instead of upstream's `keyService.ts` and static fallback.
- `GameService.downloadMetaArchive()` now re-reads `catalogKeyService.getBaseUri()` after minting a key and redacts errors thrown from `syncGameData()`.

**Fixed**

- `ensureApiKey()` / `getCatalogKeyUnavailableReason()` preserve the catalog key rejection reason (e.g. `403 retired`) instead of reporting `"Catalog credentials are not configured..."`.
- `GamesProvider.refreshGames()` strips Electron's IPC error prefix and displays the underlying failure reason instead of only `"Failed to refresh games"`.
- Guarded `adb:pullPackage` against non-Android targets (Venture PC and Steam Frame).

**Verified in 0.4.0**

- 201 Vitest tests (34 files), 71 Node tests (1 skipped), 46 Python tests (`frame_convert_test.py` and `frame_devkit_bridge_test.py`), and 3 script tests (`test_review_missing_trailers.py`); `typecheck`, `eslint` (0 errors, 11 pre-existing warnings), `check:frameport`, and `npm run build` pass.
- Linux x64 remains the carried-over validated host from 0.2.0/0.3.0; Windows and macOS packages remain experimental and unverified.

**Upgrade notes**

- Existing settings, downloads, backups, and converted titles carry over from 0.2.0 and 0.3.0 without migration.
- Releases with retired 0.3.0 build credentials cannot refresh the public catalog; upgrade to 0.4.0 or configure an authenticated mirror.

See `docs/KNOWN_LIMITATIONS.md` and `docs/VERIFICATION.md` for the full limits and evidence.
