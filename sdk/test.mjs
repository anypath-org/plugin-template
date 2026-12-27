// Builds, signs and verifies every example the way an author would.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { verify } from "./sdk.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "anypath-template-"));
const run = (tool, ...args) =>
  execFileSync(
    process.execPath,
    ["--experimental-strip-types", "sdk/" + tool + ".mjs", ...args],
    { cwd: root, stdio: "pipe" },
  );
try {
  const key = join(dir, "author.key");
  run("sign", "keygen", key);
  const signed = [];
  for (const name of ["web-tool", "device-tool", "text-tool", "page.json"]) {
    let manifest = join(root, name);
    if (!name.endsWith(".json")) {
      manifest = join(dir, name + ".json");
      run("build", name, manifest);
    }
    const output = join(dir, name.replace(".json", "") + "-signed.json");
    run("sign", "pack", key, manifest, output);
    const p = await verify(JSON.parse(readFileSync(output, "utf8")));
    run("compat", manifest, "1.0.11", "windows", "x64");
    console.log(name, p.manifest.id, p.manifest.version);
    signed.push(output);
  }
  // Tampering is noticed.
  const [a, b] = signed.map((f) => JSON.parse(readFileSync(f, "utf8")));
  await assert.rejects(verify({ ...a, payload: b.payload }));
  run("index", join(dir, "registry.json"), ...signed);
  assert(existsSync(join(dir, "registry.json")));
  console.log("模板构建、签名和注册表验证通过");
} finally {
  rmSync(dir, { recursive: true });
}
