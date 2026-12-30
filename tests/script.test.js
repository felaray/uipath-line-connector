// Run: node tests/script.test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const code = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'send-message.pre-request.js'), 'utf8');

function run(input) {
  let result;
  new Function('request_body_map', 'done', "'use strict';\n" + code)(input, r => { result = r; });
  return result.request_vendor_body ? JSON.parse(result.request_vendor_body) : result;
}

assert.deepStrictEqual(run({ to: 'U1', text: 'hi' }),
  { messages: [{ type: 'text', text: 'hi' }], to: 'U1' });
assert.deepStrictEqual(run(JSON.stringify({ messageType: 'sticker', packageId: '446', stickerId: '1988', text: 'ignored' })),
  { messages: [{ type: 'sticker', packageId: '446', stickerId: '1988' }] });
assert.deepStrictEqual(run({ messageType: 'location', title: 't', address: 'a', latitude: '25.03', longitude: 121.56, notificationDisabled: false }),
  { messages: [{ type: 'location', title: 't', address: 'a', latitude: 25.03, longitude: 121.56 }], notificationDisabled: false });
assert.deepStrictEqual(run({ to: 'U1, U2', text: 'x' }).to, ['U1', 'U2']);
assert.deepStrictEqual(run({ to: ['U1', 'U2'], text: 'x' }).to, ['U1', 'U2']);
assert.strictEqual(run({ messageType: 'video' }).continue, false);
console.log('all tests passed');
