# <img src="https://raw.githubusercontent.com/staticcanvas/general-resources/main/logos/logcad/dist/png/logcad-128x128.png" alt="" width="64"> Logcad

Logcad formats console output and keeps a browser debug history you can replay by logger name, action, message, or arguments.

## Installation

```sh
npm install @staticcanvas/logcad
```

For Deno or other JSR-compatible tooling, use `deno add jsr:@staticcanvas/logcad`.

## Quick start

```js
import { logc, logd, logdrl } from '@staticcanvas/logcad';

logc([{ text: 'Ready', c: 'lightgreen', b: true }]);

logd({ name: 'app' }, 'startup', 'Renderer ready', ['renderer']);
logdrl({ name: 'app', action: 'start', args: ['renderer'] });
```

The package also provides a default export with `logc`, `logd`, and `logdrl` and a CommonJS entry point for `require('@staticcanvas/logcad')`.

For a browser script, load the UMD bundle from [jsDelivr](https://cdn.jsdelivr.net/npm/@staticcanvas/logcad/dist/logcad.js) or [Unpkg](https://unpkg.com/@staticcanvas/logcad/dist/logcad.js). It exposes `window.logcad` and the individual `window.logc`, `window.logd`, and `window.logdrl` functions.

## API reference

| Function | Behavior |
| --- | --- |
| `logc(segments)` | Logs adjacent styled text segments. Each segment has `text` and optional `c` (text color), `bg` (background), `b` (bold), `i` (italic), `u` (underlined), and `border` fields. |
| `logd(logger, action, message, args?, trace?)` | Logs a debug entry. Set `name`, `color`, and `bg` for the logger badge, or `logname`, `logcolor`, and `logbg` for the debug badge. Pass `true` as the fifth argument to print a stack trace. |
| `logdrl(filter?)` | Replays saved entries to the console. `name`, `action`, and `message` use case-insensitive substring matching. Every value in `filter.args` must occur in the logged argument array. |
| `getDebugHistory(filter?)` | Returns saved entries in recording order using the same filters as `logdrl()`. Returns an empty array when browser history is unavailable. |

Import `getDebugHistory` as a named export or use `window.logcad.getDebugHistory` with the browser bundle.

Pass `{ name: 'app', persistHistory: false }` to `logd` for console-only output. These entries skip storage and the `debuglog` event.

Browser debug history stores up to 100 entries in `localStorage` under `_debug_log`. After saving, Logcad dispatches a `debuglog` event on `window` with the entry in `event.detail`. Console output works in Node, where browser history is unavailable.

See the repository for source, development commands, and downloads. [Logcad on GitHub](https://github.com/staticcanvas/logcad)
