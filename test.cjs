const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { JSDOM } = require("jsdom");
const html = readFileSync(__dirname + "/index.html", "utf8");
const load = (storage, configure) =>
  new JSDOM(html, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(w) {
      configure?.(w);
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
async function lockTest() {
  const db = new Map(),
    pass = "fictional-long-secret",
    date = "2019-08-20";
  let blocked = false;
  const disk = {
    getItem: (k) => db.get(k) ?? null,
    setItem(k, v) {
      if (blocked) throw Error();
      db.set(k, v);
    },
    removeItem: (k) => db.delete(k),
  };
  const original = JSON.stringify({
    v: 2,
    events: [date],
    notes: { [date]: { pain: "2" } },
  });
  db.set(key, original);
  let app = load(disk);
  const by = (id) => app.document.getElementById(id);
  const setup = async (repeat = pass) => {
    by("newSecret").value = pass;
    by("repeatSecret").value = repeat;
    await by("enableLock").onclick();
  };
  const unlock = async (secret = pass) => {
    by("unlockSecret").value = secret;
    await by("unlock").onclick();
  };
  by("show").click();
  app.confirm = () => true;
  await setup("mistake");
  assert.equal(db.get(key), original);
  blocked = true;
  await setup();
  assert.equal(db.get(key), original);
  blocked = false;
  await setup();
  const first = db.get(key);
  assert.ok(
    !first.includes(date) && !first.includes(pass) && !first.includes("pain"),
  );
  assert.equal(db.size, 1);
  assert.ok(by("page").hidden && by("show").hidden);
  assert.equal(by("rows").children.length, 0);
  assert.ok(!app.document.body.textContent.includes(date));
  app.close();
  app = load(disk);
  by("show").click();
  assert.ok(by("page").hidden);
  await unlock("wrong-long-secret");
  assert.ok(by("page").hidden);
  assert.equal(db.get(key), first);
  await unlock();
  assert.ok(!by("page").hidden);
  assert.equal(by("rows").children.length, 1);
  by("day").value = date;
  by("day").dispatchEvent(new app.Event("change"));
  assert.equal(by("pain").value, "2");
  blocked = true;
  await by("save").onclick();
  assert.equal(db.get(key), first);
  blocked = false;
  await by("save").onclick();
  assert.equal(by("rows").children.length, 2);
  const second = db.get(key);
  assert.notEqual(first, second);
  assert.ok(!second.includes(date));
  app.dispatchEvent(new app.Event("pagehide"));
  assert.ok(by("page").hidden);
  assert.equal(by("pain").value, "");
  const pending = unlock();
  by("hide").click();
  await pending;
  assert.ok(by("page").hidden);
  await unlock();
  assert.equal(by("rows").children.length, 2);
  const saving = by("save").onclick();
  by("hide").click();
  await saving;
  assert.equal(db.get(key), second);
  assert.ok(by("page").hidden);
  by("gateLang").click();
  assert.equal(by("unlock").textContent, "Unlock");
  let idle;
  const later = app.setTimeout.bind(app);
  app.setTimeout = (fn, ms, ...args) =>
    ms === 120000 ? ((idle = fn), 0) : later(fn, ms, ...args);
  await unlock();
  assert.equal(by("hide").textContent, "Lock now");
  idle();
  assert.ok(by("page").hidden);
  await unlock();
  app.confirm = () => true;
  const backup = await app.pack("another fictional secret");
  await by("clear").onclick();
  assert.equal(by("rows").children.length, 0);
  Object.defineProperty(by("file"), "files", {
    value: [{ size: backup.length, arrayBuffer: async () => backup.buffer }],
  });
  by("pass").value = "another fictional secret";
  await app.transfer(true);
  assert.equal(by("rows").children.length, 2);
  assert.ok(!db.get(key).includes(date));
  Object.defineProperty(app.document, "hidden", {
    value: true,
    configurable: true,
  });
  app.document.dispatchEvent(new app.Event("visibilitychange"));
  assert.ok(by("page").hidden);
  app.close();
  app = load(disk);
  await unlock();
  assert.equal(by("rows").children.length, 2);

  // Simulated platform credential; all wrapping and record crypto is real.
  assert.ok(by("deviceUnlock").hidden);
  let mode = "ok",
    calls = 0;
  const beforeEnroll = db.get(key);
  function platform(app) {
    app.isSecureContext = true;
    app.PublicKeyCredential = class {};
    Object.defineProperty(app.navigator, "credentials", {
      value: {
        async create({ publicKey: p }) {
          assert.equal(p.authenticatorSelection.userVerification, "required");
          assert.equal(
            p.authenticatorSelection.authenticatorAttachment,
            "platform",
          );
          calls++;
          return {
            rawId: new Uint8Array([1, 2, 3]).buffer,
            getClientExtensionResults: () => ({ prf: { enabled: true } }),
          };
        },
        async get({ publicKey: p }) {
          assert.equal(p.userVerification, "required");
          assert.equal(p.extensions.prf.eval.first.length, 32);
          assert.equal(p.allowCredentials[0].id[1], 2);
          if (mode === "cancel") throw Error();
          return {
            rawId: new Uint8Array([1, 2, 3]).buffer,
            getClientExtensionResults: () =>
              mode === "unsupported"
                ? {}
                : {
                    prf: {
                      results: {
                        first: new Uint8Array(32).fill(mode === "wrong" ? 8 : 7)
                          .buffer,
                      },
                    },
                  },
          };
        },
      },
    });
  }
  platform(app);
  const enroll = async (secret = pass) => {
    by("deviceSecret").value = secret;
    await by("enroll").onclick();
  };
  await enroll("wrong-long-passphrase");
  assert.equal(calls, 0);
  mode = "unsupported";
  await enroll();
  assert.equal(db.size, 1);
  mode = "ok";
  blocked = true;
  await enroll();
  blocked = false;
  assert.equal(db.size, 1);
  await enroll();
  assert.equal(db.size, 2);
  assert.equal(db.get(key), beforeEnroll);
  assert.ok(!Array.from(db.values()).join("").includes(pass));
  app.close();
  app = load(disk, platform);
  assert.ok(!by("deviceUnlock").hidden);
  by("gateLang").click();
  assert.ok(!by("deviceUnlock").hidden);
  for (mode of ["cancel", "wrong", "unsupported"]) {
    await by("deviceUnlock").onclick();
    assert.ok(by("page").hidden);
  }
  mode = "ok";
  const attempt = by("deviceUnlock").onclick();
  app.dispatchEvent(new app.Event("pagehide"));
  await attempt;
  assert.ok(by("page").hidden);
  await by("deviceUnlock").onclick();
  assert.equal(by("rows").children.length, 2);
  app.confirm = () => true;
  by("forgetDevice").click();
  assert.equal(db.size, 1);
  by("hide").click();
  assert.ok(by("deviceUnlock").hidden);
  await unlock();
  assert.ok(!by("page").hidden);
  console.log(
    "PASS simulated WebAuthn PRF, failed enrollment, cancellation, relock, removal and fallback",
  );
  app.dispatchEvent(new app.StorageEvent("storage", { key }));
  assert.ok(by("page").hidden && by("gate").hidden);
  app.close();
  db.set(key, second.slice(0, -8) + "AAAAAAAA");
  app = load(disk);
  await unlock();
  assert.ok(by("page").hidden);
  app.close();
  console.log(
    "PASS encrypted migration, failures, reopen, relock, interrupted operations and damaged data",
  );
}
lockTest().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
