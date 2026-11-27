const test = require('node:test');
const assert = require('node:assert');
const { parseAmount, judge, storyOk, findAmount } = require('./server.js');

const now = Date.parse('2026-11-27T12:00:00Z');
const issue = (o) => ({ id: 1, title: 'x', labels: [], body: '', comments: 0, assignee: null, assignees: [], updated_at: '2026-11-27T11:00:00Z', ...o });

test('amount: dollars, k suffix, usdc', () => {
  assert.strictEqual(findAmount('Bounty $50: fix').value, 50);
  assert.strictEqual(findAmount('reward $1.5k').value, 1500);
  assert.strictEqual(findAmount('pays 70 USDC').value, 70);
  assert.strictEqual(findAmount('no number here'), null);
});
test('amount: body only counts next to reward words', () => {
  assert.strictEqual(parseAmount(issue({ body: 'shipping costs $12' })), null);
  assert.strictEqual(parseAmount(issue({ body: 'The bounty is 70 USDC for this' })).value, 70);
  assert.strictEqual(parseAmount(issue({ title: '[$25] fix it', body: 'reward $999' })).value, 25);
});
test('judge: fresh, unassigned, quiet, paid scores high; no amount is flagged', () => {
  const good = judge(issue({ title: 'bounty $500' }), now);
  assert.ok(good.turkeys >= 8);
  const none = judge(issue({ title: 'bounty' }), now);
  assert.ok(none.sniffs.includes('noAmount'));
});
test('judge: huge amounts and fishy words are penalised', () => {
  const huge = judge(issue({ title: 'bounty $200k' }), now);
  assert.ok(huge.sniffs.includes('huge'));
  const fishy = judge(issue({ title: 'bounty $50 send me your seed phrase' }), now);
  assert.ok(fishy.sniffs.includes('fishy'));
  assert.ok(fishy.turkeys < judge(issue({ title: 'bounty $50' }), now).turkeys);
});
test('judge: assigned, crowded and cold are flagged; score stays within 0..10', () => {
  const j = judge(issue({ title: 'bounty $5', assignee: { login: 'a' }, comments: 40, updated_at: '2026-01-01T00:00:00Z' }), now);
  for (const f of ['taken', 'crowded', 'cold']) assert.ok(j.sniffs.includes(f), f);
  assert.ok(j.turkeys >= 0 && j.turkeys <= 10);
});
test('storyOk: rejects links, markup, short text, foreign numbers', () => {
  const it = { title: 'bounty $5 fix', amount: { text: '$5' }, turkeys: 7 };
  assert.ok(storyOk('Grandma hid the pie behind the radio again, bless her heart.', it));
  assert.ok(!storyOk('Visit http://evil.example for pie and more tangents today.', it));
  assert.ok(!storyOk('Grandma owed me 42 dollars and a very long pie story.', it));
  assert.ok(!storyOk('<b>Grandma</b> hid the pie behind the radio again.', it));
  assert.ok(!storyOk('too short', it));
  assert.ok(!storyOk(null, it));
});
