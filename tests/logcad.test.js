import assert from 'node:assert/strict';
import test from 'node:test';
import { format } from 'node:util';

import logcad, { getDebugHistory, logc, logd, logdrl } from '../src/logcad.js';

function mockBrowser(t, stored) {
  const events = [];
  const previous = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: () => stored,
      setItem: (_key, value) => {
        stored = value;
      },
    },
    CustomEvent,
    dispatchEvent: (event) => events.push(event),
  };
  t.after(() => {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  });
  return { events, history: () => JSON.parse(stored) };
}

test('preserves the default API and passes text literally to the console formatter', (t) => {
  const log = t.mock.method(console, 'log', () => {});
  assert.deepEqual(logcad, { logc, logd, logdrl });
  logc([
    { text: '%s %c', b: true },
    { text: ' ready', bg: 'cyan' },
  ]);
  logc([
    { text: 'Build', b: true },
    { text: ' ready', bg: 'cyan' },
  ]);
  assert.deepEqual(log.mock.calls[0].arguments, [
    '%c%s%c ready',
    'color: #000;font-weight: bold;',
    '%s %c',
    'color: #000;background-color: cyan;',
  ]);
  assert.equal(format(...log.mock.calls[0].arguments), '%s %c ready');
  assert.deepEqual(log.mock.calls[1].arguments, [
    '%cBuild%c ready',
    'color: #000;font-weight: bold;',
    'color: #000;background-color: cyan;',
  ]);
});

test('keeps logging in Node when arguments contain cycles or BigInts', (t) => {
  const log = t.mock.method(console, 'log', () => {});
  const error = t.mock.method(console, 'error', () => {});
  const style = Object.freeze({ name: 'app' });
  const shared = { active: true };
  const args = { count: 1n, first: shared, second: shared };
  args.self = args;
  logd(style, 'start', 'Ready', args);
  assert.deepEqual(getDebugHistory(), []);
  logdrl();
  assert.equal(log.mock.callCount(), 1);
  assert.equal(error.mock.callCount(), 0);
  assert.ok(
    format(...log.mock.calls[0].arguments).includes(
      '{"count":"1","first":{"active":true},"second":{"active":true},"self":"[Circular]"}'
    )
  );
});

test('recovers corrupted history, caps storage, and dispatches browser events', (t) => {
  const { events, history } = mockBrowser(t, '{broken');
  t.mock.method(console, 'log', () => {});
  logd({}, 'setup', 'Recovered', null, true);
  assert.equal(history()[0].trace.includes('logd'), true);
  assert.equal(events[0].type, 'debuglog');
  assert.deepEqual(events[0].detail, history()[0]);
  assert.deepEqual(Object.keys(history()[0]).sort(), [
    'action',
    'args',
    'message',
    'name',
    'styles',
    'timestamp',
    'trace',
    'type',
  ]);
  assert.equal(history()[0].args, '');
  assert.deepEqual(
    history()[0].styles.find(({ text }) => text === 'Recovered'),
    {
      text: 'Recovered',
      c: 'white',
    }
  );
  for (let index = 0; index < 102; index++) {
    logd({ name: 'app' }, 'tick', String(index), [index]);
  }
  assert.equal(history().length, 100);
  assert.equal(history()[0].message, '2');
  assert.equal(history().at(-1).message, '101');
});

test('reads and replays matching serialized and legacy argument arrays', (t) => {
  const { history } = mockBrowser(
    t,
    JSON.stringify([
      null,
      {
        name: 'App',
        action: 'START',
        message: 'Legacy',
        args: ['x', 'y'],
        styles: [{ text: 'Legacy' }],
      },
      {
        name: 'App',
        action: 'start',
        message: 'Invalid',
        args: '[',
        styles: [{ text: 'Invalid' }],
      },
    ])
  );
  const log = t.mock.method(console, 'log', () => {});
  logd({ name: 'app' }, 'start', 'Current', ['x', 'y']);
  logd({ name: 'other' }, 'start', 'Other', ['x', 'y']);
  log.mock.resetCalls();
  const filter = { name: 'APP', action: 'ST', args: ['x', 'y'] };
  const entries = getDebugHistory(filter);
  assert.deepEqual(
    entries.map(({ message }) => message),
    ['Legacy', 'Current']
  );
  entries[0].message = 'Changed';
  assert.equal(history()[1].message, 'Legacy');
  assert.deepEqual(
    getDebugHistory({ ...filter, message: 'cur' }).map(({ message }) => message),
    ['Current']
  );
  assert.equal(log.mock.callCount(), 0);
  logdrl(filter);
  assert.equal(log.mock.callCount(), 2);
  assert.equal(format(...log.mock.calls[0].arguments), 'Legacy');
  assert.match(format(...log.mock.calls[1].arguments), /Current/);
});

test('keeps console output available when browser storage is blocked', (t) => {
  mockBrowser(t, null);
  Object.defineProperty(window, 'localStorage', {
    get() {
      throw new Error('storage blocked');
    },
  });
  const log = t.mock.method(console, 'log', () => {});
  const error = t.mock.method(console, 'error', () => {});
  logd({}, 'setup', 'Still logs');
  assert.deepEqual(getDebugHistory(), []);
  assert.doesNotThrow(() => logdrl());
  assert.equal(log.mock.callCount(), 1);
  assert.equal(error.mock.callCount(), 1);
});

test('logger persistence opt-out keeps console output and leaves saved history and events alone', (t) => {
  const { events, history } = mockBrowser(t, '[]');
  const log = t.mock.method(console, 'log', () => {});
  logd({ name: 'app' }, 'start', 'Saved');
  const saved = history();
  const storage = window.localStorage;
  let accessed = false;
  Object.defineProperty(window, 'localStorage', {
    get() {
      accessed = true;
      return storage;
    },
  });

  log.mock.resetCalls();
  logd({ name: 'app', persistHistory: false }, 'poll', 'Console only', ['sample'], true);
  assert.equal(log.mock.callCount(), 2);
  assert.match(format(...log.mock.calls[0].arguments), /Console only/);
  assert.equal(accessed, false);
  assert.deepEqual(history(), saved);
  assert.equal(events.length, 1);
});
