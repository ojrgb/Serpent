# Serpent v0.4.1 personal hardening changes

Upstream base: `ec963e7d5ce8aa32f925774c4307eb55a1630a3c` (tag `v0.4.1`). Keep the MIT license and third-party notices intact. This is a local-library-oriented patch, not a complete security audit or a claim that the resulting binary is malware-free.

- Disable the unauthenticated loopback browser extension bridge in production. This intentionally removes browser-extension saving; normal folder indexing, file drag-in, and 3D/texture previews are unaffected by this change. Reintroducing that bridge requires an opt-in, authenticated pairing design; don't just change it back.
- Make fresh semantic-search downloads fail closed: only exact official, pinned Hugging Face and llama.cpp URLs, no fallback mirrors, and validate SHA-256 before renaming the partial download. Runtime archives are accepted only after their bytes match the pinned hashes. Digest sources are the GitHub release asset API for `ggml-org/llama.cpp` release `b11457` and Hugging Face LFS SHA-256 fields for revision `412430755667d84b1ac64fe1fe2693aa6219f1d9` of `unsloth/embeddinggemma-2-GGUF`. Existing upstream app data is deliberately not imported.
- Use a separate `Serpent-Hardened` user-data folder to avoid automatically using an old runtime, preferences, or user-wide plugins. Linked data folders are still writable where Serpent supports mutations; test with copies first. A shared library can carry its own plugins. Do not trust arbitrary plugins or libraries.
- Disable upstream in-app updates in the real app, so installing a stock release cannot silently discard the hardening. Rebase and rebuild manually after reviewing upstream changes.
- Normalize npm tarball URLs to the official registry without changing lockfile integrity values. The lockfile still pins the Electron node-gyp Git dependency by commit. Build from the reviewed commit and maintain the lockfile.
- Supply a manual Apple Silicon GitHub Actions workflow with pinned action commits, restricted GITHUB_TOKEN, tests, native package pipeline, source commit and SHA-256 artifact metadata. The workflow does **not** add a Developer ID or notarization; the current upstream packaging is still ad-hoc. Do not describe a self-built or CI-built DMG as notarized without verifying it. A personal local build avoids trusting an upstream DMG but does not prove the full dependency chain or prevent every bug.

## Applying this patch

Fork `dolag233/Serpent` into your own GitHub account; clone your fork and create a branch from the exact upstream commit above (fetch the upstream tag if needed). Run `git apply --check /path/to/serpent-v0.4.1-hardening.patch`, then `git apply /path/to/serpent-v0.4.1-hardening.patch`. Review the diff and commit it to your fork. The added workflow is manually triggered from the Actions tab after being committed on the fork's default branch. Alternatively build locally below. Do not install an artifact merely because the workflow exists.

## Local Apple Silicon build

From a clean checkout on a Mac (Node 24, Xcode command-line tools), run `npm ci --no-audit --no-fund`, `npm run typecheck`, `npm exec -- vitest run --config vitest.config.ts tests/unit/embedding-install.test.ts`, `npm run media:ensure`, and `npm run release:local`. Do not skip integrity checks or run unsigned third-party installers. If the full release suite exposes a genuine regression, fix it rather than skipping failing checks. The upstream build scripts require native platform and use hash-locked media bundles. Review `docs/developer/build-packaging.en.md`.

The resulting DMG is in `out/make`. Keep the app out of your original Serpent installation path; use a separate location/rename if needed. Verify the exact DMG hash and build commit. A Developer ID certificate and Apple notarization credentials are required for a normally trusted distributable installer; these are not supplied in this patch.

## Acceptance tests on Mac

Check that a fresh launch does not create listeners on 19876–19878. Verify the fresh profile path and disabled updater; test existing sample HDR/EXR and GLB assets via linked folders, a local drag-out/reveal workflow, and explicit semantic-search installation using verified source artifacts. Do not launch the stock version or enable cloud AI, arbitrary plugins, WebDAV, or the browser extension in a security test. Test blocked outbound connections and inspect process tree. No private assets are needed.
