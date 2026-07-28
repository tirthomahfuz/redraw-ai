/**
 * Lightweight dictation parser smoke tests (no test runner required).
 * Run: node --experimental-strip-types scripts/test-dictation.mts
 * or:  npx tsx scripts/test-dictation.mts
 */
import { parseDictationCommand } from '../src/services/dictation-draw';

let passed = 0;
let failed = 0;

function assert(cond: boolean, msg: string) {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${msg}`);
  } else {
    failed += 1;
    console.error(`  ✗ ${msg}`);
  }
}

console.log('Dictation parser tests');

{
  const a = parseDictationCommand('draw a red circle');
  assert(a.type === 'draw', 'draw a red circle → draw');
  assert(a.shape === 'circle', 'shape is circle');
  assert(a.color === '#ff4757', 'color is red');
}

{
  const a = parseDictationCommand('undo');
  assert(a.type === 'undo', 'undo');
}

{
  const a = parseDictationCommand('clear the canvas');
  assert(a.type === 'clear', 'clear');
}

{
  const a = parseDictationCommand('write hello world');
  assert(a.type === 'write', 'write');
  assert(!!a.text && /hello/i.test(a.text), 'write text captured');
}

{
  const a = parseDictationCommand('thicker');
  assert(a.type === 'set_brush', 'thicker → set_brush');
  assert(a.brushSize === -1, 'thicker bump');
}

{
  const a = parseDictationCommand('eraser mode');
  assert(a.type === 'set_tool' && a.tool === 'eraser', 'eraser tool');
}

{
  const a = parseDictationCommand('draw a yellow star');
  assert(a.type === 'draw' && a.shape === 'star', 'yellow star');
}

{
  const a = parseDictationCommand('asdf qwerty');
  assert(a.type === 'unknown', 'unknown gibberish');
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
