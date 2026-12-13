import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:8787";
const output = "test-results/browser";
await mkdir(output, { recursive: true });
let launch = { headless: true };
if (process.env.CHROMIUM_EXECUTABLE)
  launch.executablePath = process.env.CHROMIUM_EXECUTABLE;
else if (
  existsSync(
    "/tmp/cinema-browser/node_modules/@sparticuz/chromium/build/index.js",
  )
) {
  const { default: binary } =
    await import("/tmp/cinema-browser/node_modules/@sparticuz/chromium/build/index.js");
  launch = {
    ...launch,
    executablePath: await binary.executablePath(),
    args: binary.args,
  };
}
const browser = await chromium.launch(launch);
const errors = [],
  failures = [],
  checks = [];
function observe(page) {
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.url().startsWith(base) && response.status() >= 400)
      failures.push({
        url: new URL(response.url()).pathname,
        status: response.status(),
      });
  });
}
async function api(session, action, body = {}) {
  const response = await fetch(`${base}/api/room/${session.code}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: session.secret, ...body }),
  });
  const data = await response.json();
  assert.equal(response.status, 200, `${action}: ${JSON.stringify(data)}`);
  return data;
}
async function localSession(page) {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem("cinema-session")),
  );
}
async function close(page) {
  if (await page.locator("#modal").evaluate((dialog) => dialog.open))
    await page.locator('#modal [data-action="close-modal"]').first().click();
}
async function snapshot(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `${output}/${name}.png`,
    fullPage: true,
    animations: "disabled",
  });
}
async function nav(page, id) {
  await close(page);
  await page.locator(`[data-action="nav"][data-id="${id}"]`).first().click();
}
async function assertNoOverflow(page, scope) {
  const size = await page.evaluate(() => ({
    viewport: innerWidth,
    page: document.documentElement.scrollWidth,
  }));
  assert.ok(
    size.page <= size.viewport + 1,
    `${scope}: overflow ${JSON.stringify(size)}`,
  );
}
try {
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  const page = await desktop.newPage();
  observe(page);
  await page.goto(base, { waitUntil: "networkidle" });
  await page.locator("#player-name").fill("Nicolas");
  await snapshot(page, "entry-desktop");
  await page.locator("#difficulty").selectOption("relaxed");
  await page.locator("#campaign-seed").fill("MOON-QA-08");
  await page.locator('#new-game-form button[type="submit"]').click();
  await page.locator("#studio-name").fill("MOON STUDIOS");
  await page.locator('input[name="origin"][value="auteur"]').check();
  await page.locator('#studio-form button[type="submit"]').click();
  await page.locator("#week-button").waitFor();
  const session = await localSession(page);
  let state = await api(session, "state");
  assert.equal(state.sim.me.origin, "auteur");
  assert.equal(state.sim.me.cash, 90);
  await snapshot(page, "studio-desktop");
  checks.push("Solo, seed, origem e fundação pela interface");

  await page.locator('[data-action="new-project"]').first().click();
  await page.locator("#project-title").fill("O Último Farol");
  await page.locator("#project-genre").selectOption("Suspense");
  await page.locator("#project-franchise").fill("Crônicas do Farol");
  await page.locator('[data-action="wizard-next"]').click();
  const tags = [
    "Ilha isolada",
    "Detetive",
    "Investigação",
    "Sombrio",
    "Reviravolta",
  ];
  for (let i = 0; i < tags.length; i++)
    await page
      .locator(
        `[data-action="keyword"][data-group="${i}"][data-value="${tags[i]}"]`,
      )
      .click();
  await page.locator('[data-action="wizard-next"]').click();
  await page.locator("#project-budget").fill("12");
  await page.locator("#project-audience").selectOption("Adulto");
  await page.locator('[data-action="wizard-submit"]').click();
  await page.locator('[data-action="project-talents"]').waitFor();
  state = await api(session, "state");
  const project = state.sim.me.projects[0];
  assert.deepEqual(project.tags, tags);
  assert.equal(project.quality, 0);
  await page.locator('[data-action="phase"]').click();
  await page.locator('[data-action="phase-save"]').click();
  await page.locator('[data-action="campaign"]').click();
  await page.locator("#campaign-cost").fill("1");
  await page.locator('#campaign-form button[type="submit"]').click();
  await page.locator('[data-action="project-talents"]').click();
  await page.locator("#talent-role").selectOption("Direção");
  await page
    .locator('[data-action="negotiate"]:not([disabled])')
    .first()
    .click();
  await page.locator("#offer-amount").fill("0.1");
  await page.locator("#offer-share").selectOption("15");
  await page.locator('#offer-form button[type="submit"]').click();
  await page.waitForFunction(() =>
    document.querySelector("#modal-body").textContent.includes("Assinado"),
  );
  await close(page);
  await snapshot(page, "talent-desktop");
  state = await api(session, "state");
  assert.equal(state.sim.me.projects[0].team.length, 1);
  assert.ok(state.sim.me.posts[0].reactions.length > 0);
  checks.push(
    "Roteiro por chips, foco, divulgação, contratação e participação",
  );

  await nav(page, "press");
  const draft =
    "Uma história começa no mar. Rascunho que precisa sobreviver à sincronização.";
  await page.locator("#post-message").fill(draft);
  await api(session, "play", {
    op: "loan",
    amount: 1,
    week: state.sim.week,
    requestId: "external-edit-test",
  });
  await page.waitForTimeout(6600);
  assert.equal(await page.locator("#post-message").inputValue(), draft);
  await page.locator('#post-form button[type="submit"]').click();
  await page.waitForFunction(
    (text) =>
      [...document.querySelectorAll(".post-text")].some(
        (el) => el.textContent === text,
      ),
    draft,
  );
  checks.push("Rascunho preservado quando outra aba muda o estado");

  for (let i = 0; i < 5; i++) {
    await page.locator("#week-button").click();
    await page.locator('#modal [data-action="close-modal"]').first().waitFor();
    await close(page);
  }
  await nav(page, "projects");
  await page
    .locator(`[data-action="film"][data-id="${project.id}"]`)
    .first()
    .click();
  await page.locator('[data-action="distribute"][data-deal="wide"]').click();
  await page.locator('[data-action="release-confirm"]').click();
  await page.locator('[data-action="release"]').click();
  await page.locator('[data-action="report"]').click();
  assert.equal(await page.locator(".review").count(), 4);
  await snapshot(page, "film-desktop");
  state = await api(session, "state");
  assert.equal(state.sim.me.projects[0].report, true);
  assert.equal(state.sim.me.projects[0].reactions.length, 8);
  await page.keyboard.press("Escape");
  assert.equal(
    await page
      .locator("body")
      .evaluate((body) => body.classList.contains("no-scroll")),
    false,
  );
  await page.locator("#week-button").click();
  await close(page);
  state = await api(session, "state");
  assert.ok(state.sim.charts.some((film) => film.id === project.id));
  checks.push("Produção, distribuição, estreia, crítica, público e ranking");

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    reducedMotion: "reduce",
  });
  await mobile.addInitScript(
    (session) =>
      localStorage.setItem("cinema-session", JSON.stringify(session)),
    session,
  );
  const phone = await mobile.newPage();
  observe(phone);
  await phone.goto(base, { waitUntil: "networkidle" });
  await phone.locator("#week-button").waitFor();
  await snapshot(phone, "studio-mobile");
  for (const section of [
    "office",
    "projects",
    "talent",
    "industry",
    "press",
    "studio",
    "finance",
  ]) {
    await nav(phone, section);
    await assertNoOverflow(phone, section);
  }
  await phone.setViewportSize({ width: 320, height: 740 });
  for (const section of ["office", "talent", "industry", "finance"]) {
    await nav(phone, section);
    await assertNoOverflow(phone, `320px/${section}`);
  }
  await phone.setViewportSize({ width: 390, height: 844 });
  await nav(phone, "projects");
  await phone
    .locator(`[data-action="film"][data-id="${project.id}"]`)
    .first()
    .click();
  await snapshot(phone, "film-mobile");
  await close(phone);
  await phone.reload();
  await phone.locator("#week-button").waitFor();
  assert.equal((await localSession(phone)).id, session.id);
  checks.push(
    "Celular 320/390px, sete áreas sem overflow, modal e retomada do save",
  );

  await mobile.route("**/images/portrait-*.jpg", (route) => route.abort());
  await nav(phone, "talent");
  await phone.waitForTimeout(200);
  assert.ok(await phone.locator(".portrait span").count());
  assert.equal(
    await phone.locator(".portrait img").first().getAttribute("hidden"),
    "",
  );
  checks.push("Retratos preservam fallback quando a imagem falha");

  const hostContext = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  const guestContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    reducedMotion: "reduce",
  });
  const host = await hostContext.newPage(),
    guest = await guestContext.newPage();
  observe(host);
  observe(guest);
  await host.goto(base);
  await host.locator("#player-name").fill("Produtor PC");
  await host.locator('[data-action="create-multi"]').click();
  await host.locator(".lobby-code").waitFor();
  const code = await host.locator(".lobby-code").textContent();
  await guest.goto(base);
  await guest.locator('[data-action="join-dialog"]').click();
  await guest.locator("#join-name").fill("Produtora celular");
  await guest.locator("#join-code").fill(code);
  await guest.locator('#join-form button[type="submit"]').click();
  await guest.locator(".lobby-player").nth(1).waitFor();
  await host.locator('[data-action="ready"]').click();
  await guest.locator('[data-action="ready"]').click();
  await host.locator("#studio-name").waitFor({ timeout: 10000 });
  await guest.locator("#studio-name").waitFor({ timeout: 10000 });
  await host.locator("#studio-name").fill("Estúdio do PC");
  await host.locator('#studio-form button[type="submit"]').click();
  await guest.locator("#studio-name").fill("Estúdio do celular");
  await guest.locator('#studio-form button[type="submit"]').click();
  await host.locator("#week-button").click();
  await guest.locator("#week-button").click();
  await host.waitForFunction(
    () => document.querySelector("#week-label")?.textContent === "SEMANA 2",
    { timeout: 10000 },
  );
  await guest.waitForFunction(
    () => document.querySelector("#week-label")?.textContent === "SEMANA 2",
    { timeout: 10000 },
  );
  checks.push(
    "Multiplayer PC/celular: prontos iniciam e o calendário avança junto",
  );
  assert.deepEqual(errors, [], "Unexpected browser errors");
  assert.deepEqual(failures, [], "Unexpected HTTP failures");
  await writeFile(
    `${output}/summary.json`,
    JSON.stringify({ checks, errors, failures }, null, 2),
  );
  console.log(
    JSON.stringify(
      { browserChecks: checks.length, checks, errors, failures },
      null,
      2,
    ),
  );
} catch (error) {
  console.error("Browser test failed:", error.stack);
  console.error(JSON.stringify({ checks, errors, failures }));
  process.exitCode = 1;
} finally {
  await browser.close();
}
