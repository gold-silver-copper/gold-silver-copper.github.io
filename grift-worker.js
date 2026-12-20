// The grift session of the REPL. It runs in a worker so that a program that
// never ends can be stopped: the page ends the worker and starts another.

import init, { Repl } from './pkg/grift_repl.js';

let repl;
const ready = init()
  .then(() => {
    repl = new Repl();
    postMessage({ ready: true });
  })
  .catch((error) => postMessage({ fatal: String(error) }));

onmessage = async (event) => {
  await ready;
  if (!repl) return;
  const { id, source } = event.data;
  try {
    postMessage({ id, ok: true, text: repl.evaluate(source) });
  } catch (error) {
    postMessage({ id, ok: false, text: String(error) });
  }
};
