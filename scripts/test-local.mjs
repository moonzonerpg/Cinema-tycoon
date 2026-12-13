import { spawn } from "node:child_process";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const directory = await mkdtemp(join(tmpdir(), "cinema-test-"));
const port = 8787;
const base = `http://127.0.0.1:${port}`;
let log = "";
const server = spawn(
  process.execPath,
  [
    "--require",
    "./scripts/test-network.cjs",
    "./node_modules/wrangler/bin/wrangler.js",
    "dev",
    "--local",
    "--ip",
    "127.0.0.1",
    "--port",
    String(port),
    "--inspector-port",
    "9230",
    "--persist-to",
    directory,
  ],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      WRANGLER_SEND_METRICS: "false",
      WRANGLER_HIDE_BANNER: "true",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
server.stdout.on("data", (bytes) => {
  log += bytes;
});
server.stderr.on("data", (bytes) => {
  log += bytes;
});
async function run(script, args = []) {
  const child = spawn(process.execPath, [...args, script], {
    stdio: "inherit",
    env: { ...process.env, TEST_BASE_URL: base },
  });
  const result = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", resolve);
  });
  if (result !== 0) throw Error(`${script} failed with exit ${result}`);
}
try {
  let ready = false;
  for (let i = 0; i < 180; i++) {
    if (server.exitCode != null)
      throw Error("Local Worker stopped before startup.");
    try {
      const response = await fetch(base + "/api/version");
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {}
    await delay(250);
  }
  if (!ready) throw Error("Local Worker did not become ready.");
  console.log("Local Worker ready at " + base);
  await run("tests/http.test.js", ["--test"]);
  if (process.argv.includes("--browser")) await run("tests/browser-smoke.mjs");
} catch (error) {
  console.error(error.message);
  console.error(log.slice(-8000));
  process.exitCode = 1;
} finally {
  server.kill("SIGTERM");
  await writeFile(join(directory, "wrangler.log"), log);
  await delay(500);
}
