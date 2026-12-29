import { AREAS, SAFEGUARDS, LEVELS, review, checklist, toText, clean } from './core.js';
const $ = (id) => document.getElementById(id);
const el = (t, props = {}, ...kids) => { const e = Object.assign(document.createElement(t), props); e.append(...kids); return e; };
const KEY = 'agent-permission-plan';
const box = (o) => el('label', {}, el('input', { type: 'checkbox', id: o.id, value: o.id }), el('span', { textContent: o.label }));
$('areas').append(...AREAS.map((a) => el('fieldset', {}, el('legend', { textContent: a.name }), el('div', {}, ...a.items.map(box)))));
$('safe').append(...SAFEGUARDS.map(box));
const boxes = [...$('form').querySelectorAll('input')], selected = () => boxes.filter((b) => b.checked).map((b) => b.value);

function finding(f) {
  const a = el('article', { className: 'l' + f.level }, el('h3', {}, el('b', { textContent: LEVELS[f.level] }), f.title), el('p', { textContent: f.text }), el('p', {}, el('strong', { textContent: 'Safer: ' }), f.fix));
  a.append(el('p', { className: 'from', textContent: `Because of: ${f.from.join('; ')}.${f.lowered ? ' Lowered one level by your safeguards.' : ''}` })); return a;
}
function update() {
  const ids = selected(), r = review(ids), stamp = $('stamp'), any = r.granted.length > 0;
  try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* storage is optional */ }
  stamp.className = 'stamp ' + (any ? 'l' + r.level : 'none');
  const combos = r.findings.filter((f) => f.combo), single = r.findings.filter((f) => !f.combo);
  stamp.replaceChildren(any ? `${LEVELS[r.level]} risk` : 'Nothing ticked yet', el('small', { textContent: !any ? 'Pick at least one permission to see a review.' : combos.length ? `${combos.length} dangerous combination${combos.length === 1 ? '' : 's'} found.` : 'No dangerous combinations found.' }));
  const parts = [];
  if (combos.length) parts.push(el('h2', { textContent: 'Dangerous together' }), ...combos.map(finding));
  if (single.length) parts.push(el('h2', { textContent: combos.length ? 'Risky on their own' : 'Risks' }), ...single.map(finding));
  if (any) parts.push(el('h2', { textContent: 'What each permission means' }), ...r.granted.map((g) => el('article', {}, el('h3', { textContent: g.label }), el('p', { textContent: g.note }))));
  $('findings').replaceChildren(...parts);
  $('todo').hidden = !any; $('list').replaceChildren(...checklist(ids).map((t) => el('li', { textContent: t })));
}
$('form').onsubmit = (e) => e.preventDefault(); $('form').onchange = update;
$('clear').onclick = () => { boxes.forEach((b) => { b.checked = false; }); update(); };
$('copy').onclick = async () => { let t = 'Copied'; try { await navigator.clipboard.writeText(toText(selected())); } catch { t = 'Copy failed'; } $('copy').textContent = t; setTimeout(() => { $('copy').textContent = 'Copy plan and checklist'; }, 1600); };
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* start with the example */ }
const first = Array.isArray(saved) ? clean(saved) : ['files-all', 'web-open'];
boxes.forEach((b) => { b.checked = first.includes(b.value); }); update();
