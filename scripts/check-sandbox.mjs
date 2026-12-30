// What a shared Grift program can call: nothing that reaches outside the interpreter.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const imports = WebAssembly.Module.imports(new WebAssembly.Module(await readFile('pkg/grift_repl_bg.wasm'))).map((i) => i.name.replace(/_[0-9a-f]{16}$/, ''));
assert.deepEqual(imports.sort(), ['__wbg___wbindgen_throw', '__wbindgen_generic', '__wbindgen_init_externref_table']);
