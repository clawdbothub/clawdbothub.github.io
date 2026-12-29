// Permission choices, risk rules and checklist. No DOM access.
// Traits: private (sees personal data), untrusted (reads text strangers can write),
// out (can move data off the machine), change (can alter or destroy things), code (runs programs), money.
export const AREAS = [
  { id: 'files', name: 'Files', items: [
    { id: 'files-folder', label: 'Read one folder you choose', traits: [], note: 'Only what you put in the folder is exposed. Leave personal documents out of it.' },
    { id: 'files-all', label: 'Read all your files', traits: ['private'], note: 'This usually includes tax papers, saved keys, photos and browser data.' },
    { id: 'files-write', label: 'Change or delete files', traits: ['change'], note: 'A wrong step can overwrite or remove work. Keep a backup the agent cannot reach.' },
  ] },
  { id: 'shell', name: 'Shell', items: [
    { id: 'shell-sandbox', label: 'Run commands in a sealed sandbox', traits: [], note: 'Sealed means no internet and no access to your real files. If either is open, tick the next box instead.' },
    { id: 'shell-full', label: 'Run commands as you', traits: ['private', 'out', 'change', 'code'], note: 'Commands can read your files, reach the internet and change settings. This covers most of the other boxes.' },
  ] },
  { id: 'mail', name: 'Mail', items: [
    { id: 'mail-read', label: 'Read your mail', traits: ['private', 'untrusted'], note: 'Anyone can email you, so anyone can put text in front of the agent. Inboxes also hold password reset links.' },
    { id: 'mail-send', label: 'Send mail as you', traits: ['out'], note: 'Sent mail cannot be pulled back, and people will believe you wrote it.' },
  ] },
  { id: 'browser', name: 'Browser', items: [
    { id: 'web-open', label: 'Open public web pages', traits: ['untrusted', 'out'], note: 'Pages can contain instructions aimed at agents. Opening a link can also carry data out inside the address.' },
    { id: 'web-signed-in', label: 'Use sites where you are signed in', traits: ['private', 'untrusted', 'out', 'change'], note: 'The agent can do what you can do on every site that remembers you.' },
  ] },
  { id: 'money', name: 'Money', items: [
    { id: 'money-view', label: 'See balances and transactions', traits: ['private'], note: 'Statements show where you live, shop and work.' },
    { id: 'money-spend', label: 'Pay or transfer', traits: ['money', 'out'], note: 'Some payments cannot be reversed. A low limit caps the damage.' },
  ] },
  { id: 'messaging', name: 'Messaging', items: [
    { id: 'chat-read', label: 'Read your chats', traits: ['private', 'untrusted'], note: 'This exposes what other people told you in confidence, and lets them send text to the agent.' },
    { id: 'chat-send', label: 'Send messages as you', traits: ['out'], note: 'A message to the wrong person or group is hard to undo.' },
  ] },
];

export const SAFEGUARDS = [
  { id: 'ask', label: 'It asks me before sending, paying, deleting or running commands' },
  { id: 'cap', label: 'Payments have a low limit set by the bank or card' },
  { id: 'allow', label: 'It can only contact sites and people on a list I wrote' },
  { id: 'separate', label: 'It has its own computer or user account, without my personal files' },
];

export const LEVELS = ['Low', 'Moderate', 'High', 'Severe'];
const ITEMS = AREAS.flatMap((a) => a.items);
const KNOWN = new Set([...ITEMS, ...SAFEGUARDS].map((x) => x.id));
export const clean = (ids) => [...new Set(ids)].filter((id) => KNOWN.has(id));

/**
 * Each rule: when it applies, how serious it is (0 to 3), and which safeguards lower it by one level.
 * Safeguards never lower a rule by more than one level in total.
 */
const RULES = [
  { id: 'trifecta', level: 3, helps: ['ask', 'allow'], title: 'Private data, untrusted text and a way out',
    when: (h, t) => t('private') && t('untrusted') && t('out'), parts: ['private', 'untrusted', 'out'],
    text: 'Someone could hide instructions in a message or page, and the agent could follow them and send your data away. It needs no break-in, only text the agent reads.',
    fix: 'Remove one of the three. Splitting the work between two agents helps if neither has all three.' },
  { id: 'inject-code', level: 3, helps: ['ask', 'separate'], title: 'Untrusted text and commands on your computer',
    when: (h, t) => t('untrusted') && t('code'), parts: ['untrusted', 'code'],
    text: 'Text written by a stranger could end up as a command that runs with your access.',
    fix: 'Move commands into a sealed sandbox, or stop the agent reading mail, chats and web pages.' },
  { id: 'inject-money', level: 3, helps: ['ask', 'cap'], title: 'Untrusted text and payments',
    when: (h, t) => t('untrusted') && t('money'), parts: ['untrusted', 'money'],
    text: 'A fake invoice or a planted instruction could lead to a real payment.',
    fix: 'Let the agent prepare payments and make them yourself.' },
  { id: 'reset', level: 3, helps: ['ask'], title: 'Your inbox and your signed-in browser',
    when: (h) => h('mail-read') && h('web-signed-in'), parts: ['mail-read', 'web-signed-in'],
    text: 'Password reset links arrive by mail. With a browser as well, the agent could take over other accounts of yours.',
    fix: 'Give the agent a separate mailbox, or a browser profile with no saved sign-ins.' },
  { id: 'impersonate', level: 2, helps: ['ask', 'allow'], title: 'Reads your conversations and replies as you',
    when: (h) => (h('mail-read') && h('mail-send')) || (h('chat-read') && h('chat-send')), parts: ['mail-read', 'mail-send', 'chat-read', 'chat-send'],
    text: 'The agent can carry on a conversation in your name. People may act on something you never saw.',
    fix: 'Let it write drafts and send them yourself.' },
  { id: 'inject-change', level: 2, helps: ['ask', 'separate'], title: 'Untrusted text and changes to your files',
    when: (h, t) => t('untrusted') && h('files-write'), parts: ['untrusted', 'files-write'],
    text: 'Planted instructions could alter or delete files, including ones you will open and trust later.',
    fix: 'Limit writing to one output folder, and keep versions or backups.' },
  { id: 'code', level: 2, helps: ['ask', 'separate'], title: 'Commands on your computer',
    when: (h, t) => t('code'), parts: ['code'],
    text: 'Even with no attacker, one mistaken command can delete files or expose saved keys.',
    fix: 'Use a sandbox with only the files the task needs.' },
  { id: 'money', level: 2, helps: ['ask', 'cap'], title: 'Can spend your money',
    when: (h, t) => t('money'), parts: ['money'],
    text: 'A misread amount or a repeated step costs real money.',
    fix: 'Use a separate card or account with a small balance.' },
  { id: 'signed-in', level: 2, helps: ['ask', 'allow'], title: 'Acts inside your accounts',
    when: (h) => h('web-signed-in'), parts: ['web-signed-in'],
    text: 'Shops, work tools and social accounts all look the same to the agent: signed in as you.',
    fix: 'Make a browser profile that is signed in only to the site you need.' },
  { id: 'delete', level: 1, helps: ['ask', 'separate'], title: 'Can damage files by mistake',
    when: (h) => h('files-write'), parts: ['files-write'], text: 'Agents misread requests. Overwritten files may not be in the trash.', fix: 'Turn on version history or backups before you start.' },
  { id: 'private', level: 1, helps: ['separate'], title: 'Sees personal data',
    when: (h, t) => t('private'), parts: ['private'], text: 'What the agent reads may be sent to the company that runs its model, and may be kept in logs.', fix: "Check the provider's data and retention settings." },
  { id: 'untrusted', level: 1, helps: [], title: 'Reads text from strangers',
    when: (h, t) => t('untrusted'), parts: ['untrusted'], text: 'Its answers can be steered by what it reads, even when it cannot act on it.', fix: 'Treat its summaries as unverified when the source is unknown.' },
  { id: 'send', level: 1, helps: ['ask', 'allow'], title: 'Can send things as you',
    when: (h) => h('mail-send') || h('chat-send'), parts: ['mail-send', 'chat-send'], text: 'Wrong recipient, wrong attachment or wrong tone, all under your name.', fix: 'Review each message before it goes.' },
];
// A broad rule is left out when a more specific one already covers it.
const COVERED = { code: ['inject-code'], money: ['inject-money'], delete: ['inject-change'], private: ['trifecta'], untrusted: ['trifecta', 'inject-code', 'inject-money', 'inject-change'], send: ['impersonate'] };

export function review(selected) {
  const ids = clean(selected), has = (id) => ids.includes(id);
  const granted = ITEMS.filter((i) => has(i.id));
  const trait = (t) => granted.some((i) => i.traits.includes(t));
  const hit = RULES.filter((r) => r.when(has, trait));
  const findings = hit.filter((r) => !(COVERED[r.id] ?? []).some((c) => hit.some((h) => h.id === c))).map((r) => {
    const helped = r.helps.filter(has);
    return {
      id: r.id, title: r.title, text: r.text, fix: r.fix, combo: r.parts.length > 1 && r.id !== 'send',
      level: Math.max(0, r.level - (helped.length ? 1 : 0)), lowered: helped.length > 0,
      from: granted.filter((i) => r.parts.some((p) => p === i.id || i.traits.includes(p))).map((i) => i.label),
    };
  }).sort((a, b) => b.level - a.level);
  return { granted, findings, level: findings.length ? findings[0].level : 0 };
}

export function checklist(selected) {
  const ids = clean(selected), { granted } = review(ids);
  if (!granted.length) return [];
  const has = (id) => ids.includes(id), trait = (t) => granted.some((i) => i.traits.includes(t)), out = [];
  const add = (when, text) => { if (when) out.push(text); };
  const acts = trait('out') || trait('change') || trait('code') || trait('money');
  add(acts, has('ask') ? 'Test that it really asks before it sends, pays, deletes or runs a command.' : 'Turn on approval for sending, paying, deleting and running commands.');
  add(trait('private') && trait('untrusted') && trait('out'), 'Remove private data, untrusted text or the way out, or split them between two agents.');
  add(has('files-folder'), 'Put only the files it needs in the shared folder.');
  add(has('files-all'), 'Swap access to all files for one folder.');
  add(has('files-write') || has('shell-full'), 'Make a backup the agent cannot reach, and restore one file to prove it works.');
  add(has('shell-sandbox'), 'Confirm that the sandbox has no internet access and cannot see your real files.');
  add(has('shell-full') && !has('separate'), 'Move the agent to its own user account or computer.');
  add(has('shell-full'), 'Take passwords and keys out of files and settings the agent can read.');
  add(has('mail-read'), 'Give it a separate mailbox or a forwarding label, not your main inbox.');
  add(has('mail-send') || has('chat-send'), 'Start with drafts only, and read each one before sending.');
  add(has('web-signed-in'), 'Create a browser profile signed in only to the sites it needs.');
  add(has('web-open') && !has('allow'), 'Limit the sites it can open, if the agent supports a list.');
  add(has('money-view'), 'Use view-only access that cannot make payments.');
  add(has('money-spend'), has('cap') ? 'Check that the payment limit is set at the bank or card, not only in the agent.' : 'Set a low limit at the bank or card, and turn on payment alerts.');
  add(has('chat-read'), 'Leave out group chats and contacts who have not agreed to this.');
  add(trait('private'), "Read the provider's rules on storing your data and using it for training.");
  out.push('Write down how to revoke each permission, and try it once.', 'Look at the activity log after the first day, then every month.', 'Remove any permission it has not used in a month.');
  return out;
}

export function toText(selected) {
  const r = review(selected), items = checklist(selected);
  if (!r.granted.length) return '';
  const safe = SAFEGUARDS.filter((s) => clean(selected).includes(s.id));
  return [
    'Agent permission plan', `Overall risk: ${LEVELS[r.level]}`, '', 'Access', ...r.granted.map((g) => `- ${g.label}`),
    ...(safe.length ? ['', 'Safeguards', ...safe.map((s) => `- ${s.label}`)] : []),
    '', 'Risks', ...r.findings.map((f) => `- ${LEVELS[f.level]}: ${f.title}`), ...(r.findings.length ? [] : ['- No rule matched']),
    '', 'To do', ...items.map((i) => `[ ] ${i}`), '',
  ].join('\n');
}
