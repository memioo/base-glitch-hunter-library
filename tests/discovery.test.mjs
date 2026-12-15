import test from 'node:test';
import assert from 'node:assert/strict';
import { grade, validClaim, message } from '../lib/discovery.ts';
test('one outcome per wallet, separate reviewers, challenge and renewed decisions', () => {
  const rows = [];
  const add = (signer, action) => rows.push({ signer, action });
  add('A', 'reproduced');
  add('A', 'reproduced');
  assert.equal(grade(rows, true).wins, 1);
  add('B', 'reproduced');
  add('A', 'review');
  add('C', 'review');
  assert.equal(grade(rows, true).level, 2);
  add('D', 'review');
  assert.equal(grade(rows, false).level, 2);
  assert.equal(grade(rows, true).level, 3);
  add('E', 'challenge');
  assert.equal(grade(rows, true).disputed, true);
  add('C', 'review');
  assert.equal(grade(rows, true).level, 2);
  add('D', 'review');
  assert.equal(grade(rows, true).level, 3);
  add('A', 'failed');
  assert.equal(grade(rows, true).level, 1);
});
test('rejects self reports, stale signatures and unsafe sources', () => {
  const signer = '0x' + 'a'.repeat(40);
  const c = {
    signer,
    previous: 1,
    action: 'challenge',
    details: 'earlier post',
    expires: 300000,
    url: 'https://example.com/',
  };
  assert.equal(validClaim(c, 'other', 1), true);
  assert.equal(validClaim(c, signer.toUpperCase(), 1), false);
  assert.equal(validClaim(c, 'other', 300001), false);
  assert.equal(validClaim({ ...c, url: 'data:,x' }, 'other', 1), false);
  assert.notEqual(message(1, 'x', c), message(1, 'x', { ...c, previous: 2 }));
});
test('Solana issuers are case sensitive, signatures separated by network', () => {
  const signer = 'A' + 'b'.repeat(42);
  const c = {
    signer,
    previous: 0,
    action: 'reproduced',
    details: 'test run',
    expires: 100000,
    url: 'https://example.com/',
  };
  assert.equal(validClaim(c, signer, 1, 'devnet'), false);
  assert.equal(validClaim(c, signer.toLowerCase(), 1, 'devnet'), true);
  assert.notEqual(
    message(10, 'hash', c, 'devnet'),
    message(10, 'hash', c, 'mainnet-beta'),
  );
});
