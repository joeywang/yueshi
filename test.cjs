const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { JSDOM } = require("jsdom");
const html = readFileSync(__dirname + "/index.html", "utf8");
const load = (storage) =>
  new JSDOM(html, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(w) {
      if (storage) Object.defineProperty(w, "localStorage", { value: storage });
      Object.defineProperty(w, "crypto", {
        value: require("node:crypto").webcrypto,
      });
      Object.assign(w, { TextEncoder, TextDecoder });
      const Native = w.Date;
      w.Date = class extends Native {
        constructor(...args) {
          super(...(args.length ? args : [2020, 2, 5, 12]));
        }
      };
    },
  }).window;
const w = load(),
  d = w.document;
const get = (id) => d.getElementById(id);
const record = (date) => {
  get("day").value = date;
  get("save").click();
};
const count = () => get("rows").children.length;
assert.equal(d.title, "小记");
assert.equal(d.querySelectorAll("[src],[href]").length, 0);
assert.match(d.querySelector("blockquote").textContent, /卫生巾/);
assert.equal(count(), 0);
record("2020-03-06");
record("");
assert.equal(count(), 0);
record("2020-02-28");
record("2020-02-27");
assert.equal(d.activeElement, get("day"));
assert.equal(get("day").getAttribute("aria-invalid"), "true");
assert.match(get("msg").textContent, /2020-02-28/);
get("lang").click();
assert.match(get("msg").textContent, /on or after 2020-02-28/);
get("lang").click();
get("day").value = "2020-02-29";
get("day").dispatchEvent(new w.Event("change"));
assert.equal(get("day").hasAttribute("aria-invalid"), false);
assert.equal(get("msg").textContent, "");
assert.equal(count(), 1);
assert.equal(count(), 1);
record("2020-03-02");
assert.equal(count(), 2);
assert.match(get("rows").firstChild.textContent, /结束/);
record("2020-03-02");
assert.equal(count(), 2);
get("rows").querySelector("button").click();
assert.equal(count(), 1);
assert.equal(get("day").value, "2020-03-02");
record("2020-02-29");
assert.equal(count(), 2);
get("hide").click();
assert.ok(get("page").hidden && !get("cover").hidden);
get("show").click();
assert.ok(!get("page").hidden && get("cover").hidden);
Object.defineProperty(d, "hidden", { value: true });
d.dispatchEvent(new w.Event("visibilitychange"));
assert.ok(get("page").hidden);
get("show").click();
const fresh = load();
assert.equal(fresh.document.getElementById("rows").children.length, 0);
fresh.close();
w.confirm = () => false;
get("clear").click();
assert.equal(count(), 2);
w.confirm = () => true;
get("clear").click();
assert.equal(count(), 0);
assert.equal(get("save").textContent, "记录经期开始");
w.close();
console.log(
  "PASS: date checks, start/end, undo, cover, visibility, fresh page and clear confirmation",
);
const store = new Map(),
  key = "yueshi.periods.v1";
let fail = false;
const storage = {
  getItem: (k) => store.get(k) ?? null,
  setItem(k, v) {
    if (fail) throw Error();
    store.set(k, v);
  },
  removeItem: (k) => store.delete(k),
};
let page;
function reopen() {
  page?.close();
  page = load(storage);
  if (!page.document.getElementById("cover").hidden)
    page.document.getElementById("show").click();
  page.confirm = () => true;
}
const q = (s) => page.document.querySelector(s),
  click = (s) => q(s).click();
const marks = () =>
  [...page.document.querySelectorAll(".marked")].map((n) => n.textContent);
reopen();
assert.ok(q("#days button:nth-child(6)").disabled);
click("#prev");
click("#days button:nth-child(28)");
click("#save");
assert.equal(store.size, 0);
assert.deepEqual(marks(), ["28"]);
page.confirm = () => false;
click("#toggle");
assert.equal(store.size, 0);
page.confirm = () => true;
click("#toggle");
assert.deepEqual(JSON.parse(store.get(key)).events, ["2020-02-28"]);
reopen();
assert.match(q("#save").textContent, /结束/);
click("#days button:nth-child(2)");
fail = true;
click("#save");
assert.match(q("#msg").textContent, /失败/);
assert.equal(q("#rows").children.length, 1);
fail = false;
click("#save");
reopen();
assert.deepEqual(marks(), ["1", "2"]);
click("#prev");
assert.deepEqual(marks(), ["28", "29"]);
click("#rows button");
reopen();
assert.equal(q("#rows").children.length, 1);
click("#clear");
reopen();
assert.equal(q("#rows").children.length, 0);
click("#save");
click("#toggle");
assert.equal(store.size, 0);
reopen();
assert.equal(q("#rows").children.length, 0);
store.set(key, '["2020-02-30"]');
click("#toggle");
assert.match(q("#msg").textContent, /变化/);
reopen();
assert.ok(q("#toggle").hidden);
click("#save");
assert.equal(store.get(key), '["2020-02-30"]');
page.close();
console.log(
  "PASS: opt-in, restore, leap day, calendar selection, retry, undo, erase, stale tab and invalid storage",
);
store.set(key, '["2020-02-28"]');
reopen();
click("#noteSave");
assert.equal(store.get(key), '["2020-02-28"]');
q("#pain").value = "2";
click("#noteSave");
reopen();
assert.equal(q("#pain").value, "2");
click("#noteDelete");
reopen();
assert.equal(q("#pain").value, "");
q("#mood").value = "1";
click("#noteSave");
click("#clear");
reopen();
assert.equal(q("#mood").value, "");
page.close();
console.log("PASS optional notes, migration, deletion");
store.set(
  key,
  JSON.stringify(["2019-12-31", "2020-01-02", "2020-01-31", "2020-02-01"]),
);
reopen();
assert.match(q("#stats").textContent, /不足/);
q("#day").value = "2020-03-01";
click("#save");
assert.match(q("#stats").textContent, /31 → 30.*30.5/);
page.close();
console.log("PASS history across leap day");
store.clear();
reopen();
assert.ok(q("details summary").textContent.includes("知月"));
assert.ok(q("#mode").compareDocumentPosition(q("#day")) & 4);
assert.ok(q("#save").compareDocumentPosition(q("details summary")) & 4);
assert.equal(q("#rows").children.length, 0);
assert.ok(!html.includes("每隔几小时"));
page.close();
async function backupTest() {
  store.clear();
  reopen();
  const s = "synthetic passphrase";
  click("#save");
  q("#pain").value = "1";
  click("#noteSave");
  const bytes = await page.pack(s);
  assert.ok(!Buffer.from(bytes).includes("2020"));
  assert.equal((await page.unpack(s, bytes)).events[0], "2020-03-05");
  await assert.rejects(page.unpack(s + "!", bytes));
  click("#clear");
  Object.defineProperty(q("#file"), "files", {
    value: [{ size: bytes.length, arrayBuffer: async () => bytes.buffer }],
  });
  q("#pass").value = s;
  page.confirm = () => false;
  await page.transfer(true);
  assert.equal(q("#rows").children.length, 0);
  page.confirm = () => true;
  q("#pass").value = s;
  await page.transfer(true);
  assert.equal(q("#pain").value, "1");
  assert.equal(q("#rows").children.length, 1);
  bytes[40] ^= 1;
  await assert.rejects(page.unpack(s, bytes));
  q("#pass").value = s;
  click("#hide");
  assert.equal(q("#pass").value, "");
  page.close();
  console.log(
    "PASS Web Crypto round trip, cancel, wrong password, tampering and cover",
  );
}
backupTest().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
{
  const win = load(),
    by = (id) => win.document.getElementById(id);
  by("pain").value = "4";
  by("day").value = "2020-02-29";
  by("lang").click();
  assert.equal(by("pain").value, "4");
  assert.equal(by("day").value, "2020-02-29");
  assert.equal(by("save").textContent, "Log period start");
  assert.equal(by("pain").selectedOptions[0].textContent, "Severe");
  by("noteSave").click();
  assert.match(by("log").textContent, /Pain: Severe/);
  by("lang").click();
  assert.equal(by("pain").value, "4");
  win.close();
  console.log("PASS bilingual draft and history");
}
{
  const data = new Map([[key, '["2020-02-28"]']]);
  const win = load({ getItem: (k) => data.get(k) }),
    by = (id) => win.document.getElementById(id);
  assert.ok(by("page").hidden);
  by("show").click();
  by("pain").value = "3";
  by("pain").dispatchEvent(new win.Event("change", { bubbles: true }));
  win.confirm = () => false;
  by("days").firstChild.click();
  assert.equal(by("day").value, "2020-03-05");
  assert.equal(by("pain").value, "3");
  win.dispatchEvent(new win.StorageEvent("storage", { key }));
  assert.ok(by("page").hidden);
  win.close();
  console.log("PASS startup cover, draft protection, cross-tab cover");
}
assert.match(html, /default-src 'none'/);
assert.doesNotMatch(
  html,
  /sendBeacon|XMLHttpRequest|WebSocket|fetch\(|innerHTML|document\.write/,
);
