/**
 * Style console messages and capture a short browser debug history.
 *
 * @module
 */

/**
 * @typedef {object} StyledMessage
 * @property {string} text Text to log.
 * @property {string} [c='#000'] CSS text color.
 * @property {string} [bg] CSS background color.
 * @property {boolean} [b=false] Bold text.
 * @property {boolean} [i=false] Italic text.
 * @property {boolean} [u=false] Underlined text.
 * @property {string} [border] CSS border value.
 */

/**
 * @typedef {object} LoggerStyle
 * @property {string} [name='logd'] Logger name.
 * @property {string} [color='#fff'] Logger name color.
 * @property {string} [bg='#7A5ACF'] Logger name background.
 * @property {string} [logname='⊖ logd'] Debug badge text.
 * @property {string} [logcolor='white'] Debug badge color.
 * @property {string} [logbg='#DD3224'] Debug badge background.
 * @property {boolean} [persistHistory=true] Save the entry and dispatch a browser history event.
 */

/**
 * @typedef {object} DebugFilter
 * @property {string} [name] Case-insensitive logger name substring.
 * @property {string} [action] Case-insensitive action substring.
 * @property {string} [message] Case-insensitive message substring.
 * @property {string[]} [args] Values that must all occur in the recorded argument array.
 */

/**
 * @typedef {object} DebugEntry
 * @property {string} timestamp ISO timestamp.
 * @property {'debug'} type Entry type.
 * @property {string} name Logger name.
 * @property {string} action Action being performed.
 * @property {string} message Debug message.
 * @property {string | unknown[]} [args] Serialized arguments or a legacy argument array.
 * @property {string | null} trace Recorded call stack when requested.
 * @property {StyledMessage[]} styles Text and CSS styles for replay.
 */

const storageKey = '_debug_log';
const historyLimit = 100;

/**
 * Output consecutive text segments with optional CSS styles.
 *
 * @param {StyledMessage[]} segments Text and styles to log.
 * @returns {void}
 */
export function logc(segments) {
  let format = '';
  const values = [];
  for (const segment of segments) {
    if (!segment) {
      continue;
    }
    let style = `color: ${segment.c || '#000'};`;
    if (segment.bg) {
      style += `background-color: ${segment.bg};`;
    }
    if (segment.b) {
      style += 'font-weight: bold;';
    }
    if (segment.i) {
      style += 'font-style: italic;';
    }
    if (segment.u) {
      style += 'text-decoration: underline;';
    }
    if (segment.border) {
      style += `border: ${segment.border};`;
    }
    const text = String(segment.text);
    format += '%c';
    values.push(style);
    // Pass percent signs as data so the console cannot interpret them as format specifiers.
    if (text.includes('%')) {
      format += '%s';
      values.push(text);
    } else {
      format += text;
    }
  }
  console.log(format, ...values);
}

function readHistory(storage) {
  const stored = storage.getItem(storageKey);
  try {
    const history = JSON.parse(stored || '[]');
    return Array.isArray(history) ? history : [];
  } catch {
    return [];
  }
}

function encodeArgs(args) {
  if (args === null) {
    return '';
  }
  const ancestors = [];
  try {
    return JSON.stringify(args, function (_key, value) {
      if (typeof value === 'bigint') {
        return String(value);
      }
      if (value && typeof value === 'object') {
        while (ancestors.length && ancestors[ancestors.length - 1] !== this) {
          ancestors.pop();
        }
        if (ancestors.includes(value)) {
          return '[Circular]';
        }
        ancestors.push(value);
      }
      return value;
    });
  } catch {
    return '[Unserializable arguments]';
  }
}

/**
 * Log a styled debug message. In browsers with local storage, keep the last 100
 * entries and dispatch a `debuglog` event with the new entry in `detail`.
 * Set `logger.persistHistory` to `false` for console output only.
 *
 * @param {LoggerStyle} logger Logger name and badge styling.
 * @param {string} action Action being performed.
 * @param {string} message Debug message.
 * @param {unknown} [args] Optional data to serialize alongside the message.
 * @param {boolean} [trace=false] Include the call stack.
 * @returns {void}
 */
export function logd(logger, action, message, args, trace = false) {
  const {
    name = 'logd',
    color = '#fff',
    bg = '#7A5ACF',
    logname = '⊖ logd',
    logcolor = 'white',
    logbg = '#DD3224',
  } = logger || {};
  const encodedArgs = encodeArgs(args);
  const styles = [
    { text: ` ${logname || '⊖ logd'} `, c: logcolor || 'white', bg: logbg || '#DD3224', b: true },
    { text: ` ${name || 'logd'} `, c: color || '#fff', bg: bg || '#7A5ACF' },
    { text: ' ▷ ', c: 'magenta' },
    { text: action, c: 'lightgreen' },
    { text: ' • ', c: 'magenta' },
    { text: message, c: 'white' },
  ];

  if (encodedArgs) {
    styles.push(
      { text: ' • ', c: 'magenta' },
      { text: ' { ', c: 'magenta' },
      { text: encodedArgs, c: 'white' },
      { text: ' }', c: 'magenta' }
    );
  }

  logc(styles);
  let traceString = null;
  if (trace) {
    traceString =
      new Error().stack
        ?.split('\n')
        .slice(1)
        .map((line) => line.trim())
        .join(' ▷ ') || '';
    logc([
      { text: ' • ', c: 'magenta' },
      { text: traceString, c: 'white' },
    ]);
  }

  if (typeof window === 'undefined' || logger?.persistHistory === false) {
    return;
  }

  const logEntry = {
    timestamp: new Date().toISOString(),
    type: 'debug',
    name: name || 'logd',
    action,
    message,
    args: encodedArgs,
    trace: traceString,
    styles,
  };
  try {
    const storage = window.localStorage;
    const history = readHistory(storage);
    history.push(logEntry);
    storage.setItem(storageKey, JSON.stringify(history.slice(-historyLimit)));
    window.dispatchEvent(new window.CustomEvent('debuglog', { detail: logEntry }));
  } catch (error) {
    console.error('Failed to store debug log:', error);
  }
}

function matchesText(value, filter) {
  return (
    typeof filter !== 'string' ||
    String(value ?? '')
      .toLowerCase()
      .includes(filter.toLowerCase())
  );
}

function matchesArgs(stored, filter) {
  if (!Array.isArray(filter) || !filter.length) {
    return true;
  }
  let args = stored;
  if (typeof args === 'string') {
    try {
      args = JSON.parse(args);
    } catch {
      return false;
    }
  }
  return Array.isArray(args) && filter.every((value) => args.includes(value));
}

/**
 * Read saved browser debug entries in recording order.
 *
 * @param {DebugFilter} [filter] Filters to apply together.
 * @returns {DebugEntry[]} Matching entries, or an empty array when history is unavailable.
 */
export function getDebugHistory(filter = {}) {
  if (typeof window === 'undefined') {
    return [];
  }
  let history;
  try {
    history = readHistory(window.localStorage);
  } catch {
    return [];
  }

  const { name, action, message, args } = filter ?? {};
  return history.filter(
    (entry) =>
      Array.isArray(entry?.styles) &&
      matchesText(entry.name, name) &&
      matchesText(entry.action, action) &&
      matchesText(entry.message, message) &&
      matchesArgs(entry.args, args)
  );
}

/**
 * Replay browser debug history to the console, optionally filtering entries.
 *
 * @param {DebugFilter} [filter] Filters to apply together.
 * @returns {void}
 */
export function logdrl(filter = {}) {
  for (const entry of getDebugHistory(filter)) {
    logc(entry.styles);
  }
}

if (typeof window !== 'undefined') {
  window.logc = logc;
  window.logd = logd;
  window.logdrl = logdrl;
}

export default { logc, logd, logdrl };
