const vm = require("node:vm"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const scope = "https://example.invalid/app/",
  hooks = {},
  data = new Map();
const cache = {
  addAll: async (paths) => {
    for (const path of paths)
      data.set(path, fs.readFileSync(path.slice(scope.length)));
  },
  match: (path) => data.get(path),
};
vm.runInNewContext(fs.readFileSync("sw.js", "utf8"), {
  URL,
  self: {
    registration: { scope },
    addEventListener: (id, fn) => (hooks[id] = fn),
  },
  caches: { open: async () => cache, keys: async () => ["other"] },
  fetch() {
    throw Error("offline");
  },
});
(async () => {
  for (const id of ["install", "activate"])
    await new Promise((resolve) => hooks[id]({ waitUntil: resolve }));
  assert.equal(data.size, 4);
  for (const name of [
    "",
    "index.html",
    "manifest.webmanifest",
    "192.png",
    "512.png",
    "index.html?private",
    "notes.bin",
  ]) {
    let response;
    hooks.fetch({
      request: { method: "GET", url: scope + name },
      respondWith: (v) => (response = v),
    });
    if (name.includes("?") || name.endsWith("bin"))
      assert.equal(response, undefined);
    else
      assert.deepEqual(await response, fs.readFileSync(name || "index.html"));
  }
  console.log("PASS simulated offline reopen, exact asset allowlist");
})();
