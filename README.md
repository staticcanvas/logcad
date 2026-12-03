<div align="left">

<img src="https://raw.githubusercontent.com/staticcanvas/general-resources/main/logos/logcad/dist/png/logcad-128x128.png" alt="Logcad logo" width="128" />

# **Logcad**

_Styled console logging and replayable browser debug history._

[![MIT license](https://img.shields.io/github/license/staticcanvas/logcad?style=flat&logo=github&labelColor=00ffff&color=0000af)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/staticcanvas/logcad/ci.yml?branch=main&style=flat&logo=github&labelColor=00ffff&color=0000af)](https://github.com/staticcanvas/logcad/actions/workflows/ci.yml)
[![GitHub issues](https://img.shields.io/github/issues/staticcanvas/logcad?style=flat&logo=github&labelColor=00ffff&color=0000af)](https://github.com/staticcanvas/logcad/issues)

[![GitHub release](https://img.shields.io/github/v/release/staticcanvas/logcad?style=flat&logo=github&labelColor=00ffff&color=0000af)](https://github.com/staticcanvas/logcad/releases/latest)
[![GitHub tag](https://img.shields.io/github/v/tag/staticcanvas/logcad?style=flat&logo=github&labelColor=00ffff&color=0000af)](https://github.com/staticcanvas/logcad/tags)

[![npm version](https://img.shields.io/npm/v/@staticcanvas/logcad?style=flat&logo=npm&labelColor=00ffff&color=0000af)](https://www.npmjs.com/package/@staticcanvas/logcad)
[![npm downloads](https://img.shields.io/npm/dw/@staticcanvas/logcad?style=flat&logo=npm&labelColor=00ffff&color=0000af)](https://www.npmjs.com/package/@staticcanvas/logcad)
[![JSR version](https://img.shields.io/jsr/v/%40staticcanvas/logcad?style=flat&logo=jsr&labelColor=00ffff&color=0000af)](https://jsr.io/@staticcanvas/logcad)

[![jsDelivr](https://img.shields.io/jsdelivr/npm/hw/@staticcanvas/logcad?style=flat&logo=jsdelivr&labelColor=00ffff&color=0000af)](https://www.jsdelivr.com/package/npm/@staticcanvas/logcad)
[![Unpkg](https://img.shields.io/npm/v/@staticcanvas/logcad?style=flat&logo=unpkg&labelColor=00ffff&color=0000af&label=unpkg)](https://unpkg.com/@staticcanvas/logcad)

</div>

---

## **Overview**

Logcad is a dependency-free JavaScript library that styles console messages and records recent debug entries in the browser. Use it from an ES module or a browser script tag.

<details open>
<summary><strong>Table of contents</strong></summary>

- [Overview](#overview)
- [Features](#features)
- [Installation](#installation)
- [Quick start](#quick-start)
- [API reference](#api-reference)
- [Build from source](#build-from-source)
- [Acknowledgments](#acknowledgments)
- [Resources](#resources)
- [Contributing](#contributing)
- [Links](#links)
- [Development](#development)
- [License](#license)

</details>

## **Features**

- **Styled text segments** with independent colors, backgrounds, emphasis, and borders.
- **Debug messages** with configurable logger badges, serialized arguments, and optional stack traces.
- **Browser history** that keeps the most recent 100 entries and emits a `debuglog` event after each save.
- **Filtered replay** by logger name, action, message, and arguments.
- **Browser and module builds** with standard and minified UMD and ESM bundles. The source build also provides CommonJS and TypeScript declarations.

## **Installation**

```sh
npm install @staticcanvas/logcad
```

For Deno, run `deno add jsr:@staticcanvas/logcad`.

The browser bundles are available under `/dist/` on [jsDelivr](https://cdn.jsdelivr.net/npm/@staticcanvas/logcad/dist/) and [Unpkg](https://unpkg.com/@staticcanvas/logcad/dist/). Add `@<version>` after the package name to pin a release.

| File                                 | Use                                        |
| ------------------------------------ | ------------------------------------------ |
| `logcad.js`, `logcad.min.js`         | Browser script tags (UMD)                  |
| `logcad.esm.js`, `logcad.esm.min.js` | ESM imports                                |
| `logcad.cjs`                         | CommonJS `require()` from the source build |

## **Quick start**

```js
import logcad from '@staticcanvas/logcad';

const { logc, logd, logdrl } = logcad;

logc([
  { text: 'Build ', c: 'lightgreen', b: true },
  { text: 'finished', c: 'white', bg: '#2a5934' },
]);

logd({ name: 'build' }, 'compile', 'Finished compiling', ['assets']);
logdrl({ name: 'build', args: ['assets'] });
```

A browser script tag exposes `window.logcad` and the individual logging functions.

```html
<script src="https://cdn.jsdelivr.net/npm/@staticcanvas/logcad/dist/logcad.min.js"></script>
<script>
  logcad.logd({ name: 'app' }, 'start', 'Ready');
</script>
```

## **API reference**

| Function                                       | Behavior                                                                                                                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `logc(segments)`                               | Logs adjacent segments to the console. Each segment takes `text` plus optional style fields `c` (color), `bg` (background), `b` (bold), `i` (italic), `u` (underlined), and `border`. |
| `logd(logger, action, message, args?, trace?)` | Logs a debug entry. Set `name`, `color`, and `bg` for the logger badge, or `logname`, `logcolor`, and `logbg` for the debug badge. Pass `true` for `trace` to print a call stack.     |
| `logdrl(filter?)`                              | Replays stored entries. `name`, `action`, and `message` use case-insensitive substring matching. Every value in `filter.args` must occur in the logged argument array.                |
| `getDebugHistory(filter?)`                     | Returns saved entries in recording order using the same filters as `logdrl()`. Returns an empty array when browser history is unavailable.                                            |

Import `getDebugHistory` as a named export or use `window.logcad.getDebugHistory` with the browser bundle.

Pass `{ name: 'app', persistHistory: false }` to `logd` for console-only output. These entries skip storage and the `debuglog` event.

Browser history lives under the `_debug_log` localStorage key. Listen for `debuglog` on `window` to receive each saved entry in `event.detail`. Call `logdrl()` to replay the full history.

## **Build from source**

Use the Node.js version in `.nvmrc`.

```sh
git clone https://github.com/staticcanvas/logcad.git
cd logcad
npm ci
npm run build
npm test
```

The build stages both registry packages in `dist/logcad/` with bundles, source maps, TypeScript declarations, and the [registry README](README-npm.md). Run `npm run serve:example`, open `http://localhost:8080/example/`, and check the browser console.

## **Acknowledgments**

- [GitHub](https://github.com/) hosts the source, CI, and releases.
- [npm](https://www.npmjs.com/) and [JSR](https://jsr.io/) distribute the package.
- [jsDelivr](https://www.jsdelivr.com/) and [Unpkg](https://unpkg.com/) serve the browser bundles.
- [Shields.io](https://shields.io/) provides the project badges.

## **Resources**

- [Browser example](example/index.html)
- [Changelog](CHANGELOG.md)
- [CI and release guide](.github/CI.md)

## **Contributing**

Open an [issue](https://github.com/staticcanvas/logcad/issues) to discuss substantial changes. For smaller fixes, fork the repository and create your branch from `develop`.

```sh
git switch develop
git switch -c fix/short-description
npm ci
npm run lint
npm test
```

Push your branch to your fork and [open a pull request against `develop`](https://github.com/staticcanvas/logcad/compare/develop...).

## **Links**

- [GitHub repository](https://github.com/staticcanvas/logcad)
- [Issue tracker](https://github.com/staticcanvas/logcad/issues)
- [GitHub Releases](https://github.com/staticcanvas/logcad/releases)
- [npm package](https://www.npmjs.com/package/@staticcanvas/logcad)
- [JSR package](https://jsr.io/@staticcanvas/logcad)

## **Development**

| Script                              | Purpose                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `npm run dev`                       | Rebuilds the bundles when source files change.                                  |
| `npm run build`                     | Builds and stages the distribution in `dist/logcad/`.                           |
| `npm run serve:example`             | Builds Logcad and serves the browser example.                                   |
| `npm test`                          | Runs logging and release tooling checks with Node’s test runner.                |
| `npm run lint` / `npm run lint:fix` | Checks code with ESLint or applies available fixes.                             |
| `npm run check:package`             | Inspects the npm tarball and exercises its exported entry points.               |
| `npm run check:jsr`                 | Runs the isolated JSR publish dry run and documentation check.                  |
| `npm run build:archives`            | Creates versioned zip and tar.gz archives of the bundles.                       |
| `npm run validate:release`          | Checks version metadata, bundles, source maps, size budget, and archives.       |
| `npm run release:preview`           | Writes the release body, attachments, and checksums to `dist/release-preview/`. |

## **License**

Distributed under the [MIT License](LICENSE).
