# <img src="https://raw.githubusercontent.com/staticcanvas/general-resources/main/logos/logcad/dist/png/logcad-128x128.png" alt="" width="64"> Logcad

[![MIT license](https://img.shields.io/github/license/staticcanvas/logcad?style=flat&labelColor=00ffff&color=0000af)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/staticcanvas/logcad/ci.yml?branch=main&style=flat&logo=github&labelColor=00ffff&color=0000af)](https://github.com/staticcanvas/logcad/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@staticcanvas/logcad?style=flat&logo=npm&labelColor=00ffff&color=0000af)](https://www.npmjs.com/package/@staticcanvas/logcad)
[![JSR](https://img.shields.io/jsr/v/@staticcanvas/logcad?style=flat&logo=jsr&labelColor=00ffff&color=0000af)](https://jsr.io/@staticcanvas/logcad)
[![jsDelivr](https://img.shields.io/jsdelivr/npm/hm/@staticcanvas/logcad?style=flat&logo=jsdelivr&labelColor=00ffff&color=0000af)](https://www.jsdelivr.com/package/npm/@staticcanvas/logcad)
[![Unpkg](https://img.shields.io/npm/v/@staticcanvas/logcad?style=flat&logo=unpkg&labelColor=00ffff&color=0000af&label=unpkg)](https://unpkg.com/@staticcanvas/logcad)

## Overview

Logcad is a dependency-free JavaScript library for styled console output and browser debug history. Use it from a browser script tag or an ES module. The development build also provides a CommonJS entry point and TypeScript declarations.

## Installation

```sh
npm install @staticcanvas/logcad
```

Use `deno add jsr:@staticcanvas/logcad` to install from JSR.

The bundled files are available under `/dist/` on [jsDelivr](https://cdn.jsdelivr.net/npm/@staticcanvas/logcad/dist/) and [Unpkg](https://unpkg.com/@staticcanvas/logcad/dist/). Add `@<version>` after the package name to pin a release.

| File | Use |
| --- | --- |
| `logcad.js`, `logcad.min.js` | Browser script tags (UMD) |
| `logcad.esm.js`, `logcad.esm.min.js` | ESM imports |
| `logcad.cjs` | CommonJS `require()` in the development build |

## Quick start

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

## API reference

| Function | Behavior |
| --- | --- |
| `logc(segments)` | Logs adjacent segments to the console. Each segment takes `text` plus optional CSS fields `c` (color), `bg` (background), `b` (bold), `i` (italic), `u` (underlined), and `border`. |
| `logd(logger, action, message, args?, trace?)` | Logs a debug entry with configurable badges. Use `name`, `color`, and `bg` for the logger, and `logname`, `logcolor`, and `logbg` for the debug badge. Pass `true` for `trace` to print a call stack. |
| `logdrl(filter?)` | Replays stored entries. `name`, `action`, and `message` are case-insensitive substring filters. `args` matches entries whose logged argument array contains every requested value. |

In the browser, `logd` keeps the most recent 100 entries under the `_debug_log` localStorage key. Listen for the `debuglog` event on `window` to receive the saved entry through `event.detail`. Call `logdrl()` to replay the full history.

## Development

Use the Node.js version in `.nvmrc`.

```sh
npm ci
npm run lint
npm test
npm run build
npm run check:package
npm run check:jsr
```

The build stages both registry packages in `dist/logcad/`, including the bundles, their source maps, declarations, and the [registry README](README-npm.md). Run `npm run serve:example` and open `http://localhost:8080/example/` to try the browser example.

Run `npm run build:archives` and `npm run release:preview` to inspect the release body, built archives, and checksums in `dist/release-preview/`. See the [release workflow guide](.github/CI.md) and [GitHub Releases](https://github.com/staticcanvas/logcad/releases).

## License

[MIT](LICENSE)
