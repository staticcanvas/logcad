# Logcad CI and releases

GitHub Actions validates pull requests and pushes to `main` and `develop`. You can also run validation manually. Publishing runs after checks pass on a matching version-tag push. Logcad uses `staticcanvas/logcad` on GitHub and `@staticcanvas/logcad` on both npm and JSR.

## GitLab migration

| GitLab job or artifact | GitHub replacement |
| --- | --- |
| `lint` | Lint and tests job, using the locked dependencies and the Node version from `.nvmrc`. |
| `build`, `dist/`, and `build.env` | Build and validate packages job. It stages `dist/logcad`, creates versioned zip and tar.gz archives, checks the bundle size, source maps, and version metadata, then uploads one artifact. |
| `deploy:generic` | GitHub Releases hosts the four original browser bundles and maps, a CommonJS bundle and map, and both built archives. |
| `deploy:npm:auto` and `deploy:npm:manual` | The release environment publishes the downloaded, verified staged package through npm trusted publishing. Use environment approval when a manual gate is required, and rerun the job for a failed release. GitHub-hosted runners support OIDC and remove the need for the old self-hosted runner's npm token. |
| `publish:jsr:auto` | JSR publishes the same staged package using GitHub OIDC. Each build runs an isolated publish dry run and checks documentation generation. |
| `generate:generic:release:metadata` | Local release tooling generates the GitHub asset URLs, SHA-256 checksums, and commit notes. The notes keep the five commit-body categories and the `origin/main..HEAD` range, with a fallback to root `release-notes.md`. |
| `release:gitlab` | The release job uses the original usage and CDN sections, adds the package README, and creates or resumes a GitHub release by ID. It publishes a new draft after every attachment uploads successfully. |

Logcad uses a repository README and a static example. Hugo, Pagefind, Pages deployment, project-level browser snapshot tests, and Codecov did not have a running Logcad job to migrate. GitHub preserves the imported Git tags. Historical GitLab release assets are a separate backfill. The two legacy build templates remain historical references.

## Validate a release locally

Run the following from the repository root with the Node version in `.nvmrc`, plus `tar` and `zip` on your PATH.

```sh
npm ci
npm run lint
npm test
npm run build
npm run build:archives
npm run validate:release
npm run check:package
npm run check:jsr
npm run release:preview
(cd dist/release-preview && sha256sum -c SHA256SUMS)
```

`release:preview` renders the body and all 16 attachments without contacting GitHub. It uses the checked-out `origin/main` ref for commit notes. Set `RELEASE_TAG` to preview a particular matching tag. Rivet uses `v<version>-release`. Historical `<version>` and `v<version>` stable tags are also accepted. Validation checks the npm manifest, both npm lockfile version fields, and the root and staged JSR manifests.

Rivet reads `.rivet/repo_config.json` and `.rivet/repo_meta.json`. Pass `-SkipReadmeMetadata` during Rivet release preparation to preserve the GitHub README headers, and run `npm install --package-lock-only` after a version change to sync the npm lockfile. Run the checks above before tagging the release. The root npm publish guard directs publishers to the validated `dist/logcad` directory. Both registries receive the contents of `README-npm.md` as their top-level `README.md`.

## Hosted setup

- In GitHub, enable Actions for `staticcanvas/logcad` and use **Lint and tests** and **Build and validate packages** in branch protection if required. Configure the `release` environment to allow the intended version tags and apply the repository's release approval rules.
- In npm settings for `@staticcanvas/logcad`, configure a GitHub trusted publisher for owner `staticcanvas`, repository `logcad`, workflow `ci.yml`, and environment `release`. Allow direct publishing. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
- JSR already links `@staticcanvas/logcad` to `staticcanvas/logcad`. Set its package **Readme Source** to **Readme** so the Overview shows the packaged README. [JSR package settings](https://jsr.io/docs/packages)

The release job skips versions already present in each registry. A change to the contents of a published package requires an authorized new version.
