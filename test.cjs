const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');
const html = readFileSync(__dirname + '/index.html', 'utf8');
const load = () => new JSDOM(html, {
  runScripts: 'dangerously', pretendToBeVisual: true,
  beforeParse(w) {
    const Native = w.Date;
    w.Date = class extends Native {
      constructor(...args) { super(...(args.length ? args : [2020, 2, 5, 12])); }
    };
  }
}).window;
const w = load(), d = w.document;
const get = id => d.getElementById(id);
const record = date => { get('day').value = date; get('save').click(); };
const count = () => get('rows').children.length;
assert.equal(d.title, '小记');
assert.equal(d.querySelectorAll('[src],[href]').length, 0);
assert.match(d.querySelector('blockquote').textContent, /卫生巾/);
assert.equal(count(), 0);
record('2020-03-06'); record(''); assert.equal(count(), 0);
record('2020-02-28'); record('2020-02-27'); assert.equal(count(), 1);
record('2020-03-02'); assert.equal(count(), 2);
assert.match(get('rows').firstChild.textContent, /结束/);
record('2020-03-02'); assert.equal(count(), 2);
get('rows').querySelector('button').click(); assert.equal(count(), 1);
assert.equal(get('day').value, '2020-03-02');
record('2020-02-29'); assert.equal(count(), 2);
get('hide').click(); assert.ok(get('page').hidden && !get('cover').hidden);
get('show').click(); assert.ok(!get('page').hidden && get('cover').hidden);
Object.defineProperty(d, 'hidden', { value: true });
d.dispatchEvent(new w.Event('visibilitychange')); assert.ok(get('page').hidden);
get('show').click();
const fresh = load(); assert.equal(fresh.document.getElementById('rows').children.length, 0);
fresh.close();
w.confirm = () => false; get('clear').click(); assert.equal(count(), 2);
w.confirm = () => true; get('clear').click(); assert.equal(count(), 0);
assert.equal(get('save').textContent, '记录经期开始');
w.close();
console.log('PASS: date checks, start/end, undo, cover, visibility, fresh page and clear confirmation');
