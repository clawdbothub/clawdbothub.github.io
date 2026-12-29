import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, SAFEGUARDS, review, checklist, toText, clean } from '../core.js';

const ids = (s) => review(s).findings.map((f) => f.id);
const all = AREAS.flatMap((a) => a.items.map((i) => i.id));

test('nothing ticked gives nothing', () => {
  assert.deepEqual(review([]), { granted: [], findings: [], level: 0 });
  assert.deepEqual(checklist([]), []); assert.equal(toText(['ask']), '');
});
test('narrow access stays low', () => assert.equal(review(['files-folder', 'shell-sandbox']).level, 0));
test('private data, untrusted text and a way out is severe', () => {
  const r = review(['files-all', 'web-open']);
  assert.equal(r.level, 3); assert.equal(r.findings[0].id, 'trifecta'); assert.ok(r.findings[0].combo);
  assert.deepEqual(r.findings[0].from, ['Read all your files', 'Open public web pages']);
});
test('removing any one leg clears the three-way finding', () => {
  assert.ok(ids(['mail-read', 'mail-send']).includes('trifecta'));
  assert.ok(!ids(['mail-read']).includes('trifecta'));
  assert.ok(!ids(['files-all', 'mail-send']).includes('trifecta'));
  assert.ok(!ids(['web-open', 'files-folder']).includes('trifecta'));
});
test('dangerous pairs', () => {
  assert.ok(ids(['chat-read', 'shell-full']).includes('inject-code'));
  assert.ok(ids(['web-open', 'money-spend']).includes('inject-money'));
  assert.ok(ids(['mail-read', 'web-signed-in']).includes('reset'));
});
test('safeguards lower a finding by one level, never more, and never remove it', () => {
  const before = review(['files-all', 'web-open']).findings[0];
  const after = review(['files-all', 'web-open', 'ask', 'allow']).findings.find((f) => f.id === 'trifecta');
  assert.equal(before.level - after.level, 1); assert.ok(after.lowered);
  const safe = SAFEGUARDS.map((s) => s.id);
  assert.equal(review([...all, ...safe]).findings.length, review(all).findings.length);
  assert.ok(review([...all, ...safe]).level >= 2);
});
test('adding access never lowers the overall level', () => {
  for (const a of all) for (const b of all) assert.ok(review([a, b]).level >= review([a]).level, `${a} + ${b}`);
});
test('broad findings give way to specific ones', () => {
  assert.ok(ids(['shell-full']).includes('code'));
  assert.ok(!ids(['shell-full', 'mail-read']).includes('code'));
});
test('checklist adapts to choices', () => {
  assert.ok(checklist(['money-spend']).some((t) => /Set a low limit/.test(t)));
  assert.ok(checklist(['money-spend', 'cap']).some((t) => /Check that the payment limit/.test(t)));
  assert.ok(!checklist(['files-folder']).some((t) => /approval/.test(t)));
});
test('unknown ids are ignored and text lists everything', () => {
  assert.deepEqual(clean(['x', 'ask', 'ask', '__proto__']), ['ask']);
  const t = toText(['mail-read', 'mail-send', 'ask']);
  assert.match(t, /Overall risk: High/); assert.match(t, /Safeguards\n- It asks me/); assert.match(t, /\[ \] /);
});
