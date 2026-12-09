// Der Zeitraum des Mittelns: vorbelegt mit dem gemeinsamen Zeitraum der Quellen, von Hand
// änderbar und zurückzuholen; der Steckbrief nennt den Zeitraum der Stundenwerte der Stelle und
// der Tagesgang, von wann bis wann seine Tage reichen.
import { test, expect, oeffne } from "./hilfen.js";

/** Die Quellen der Testdaten mit längeren Zeiträumen der Stundenwerte, die sich 100 Tage überlappen. */
async function langeZeitraeume(page) {
  await page.route("**/zaehlkarte/dauer/index.json*", async (route) => {
    const antwort = await route.fetch();
    const ix = await antwort.json();
    const zeit = { test_viz: ["2025-03-01", "2025-06-22"], test_rad: ["2025-03-15", "2025-07-31"] };
    for (const q of ix.quellen) if (zeit[q.code]) [q.stunden_von, q.bis] = zeit[q.code];
    await route.fulfill({ response: antwort, json: ix });
  });
}

const waehle = (page, id) => page.evaluate((i) => window.snapper.waehle(i, { fliegen: false }), id);

test("gemeinsamer Zeitraum der Quellen vorbelegt, von Hand änderbar, im Steckbrief und am Tagesgang genannt", async ({ page, baseURL }) => {
  await langeZeitraeume(page);
  await oeffne(page, baseURL);
  await expect(page.locator("#von")).toHaveValue("2025-03-15");
  await expect(page.locator("#bis")).toHaveValue("2025-06-22");
  const text = page.locator("#zeitraum-text");
  await expect(text).toContainText("Vorbelegt ist der Zeitraum, in dem alle Quellen im Netz Stundenwerte haben: 15.03.2025–22.06.2025.");
  await expect(text).toContainText("Teststadt (Detektoren) 01.03.2025–22.06.2025; Teststadt (Rad) 15.03.2025–31.07.2025");

  // der Steckbrief: Stundenwerte der Stelle, und je Gruppe die Tage von wann bis wann
  await waehle(page, "test_viz:D1");
  await expect(page.locator("#karte .meta.zeitraum")).toHaveText("Stundenwerte 02.06.2025–22.06.2025");
  await expect(page.locator("#karte .legende-profil")).toContainText("Tage, 03.06.2025–19.06.2025");

  // von Hand: bleibt, auch wenn sich anderes ändert, und lässt sich zurückholen
  await page.locator("#von").fill("2025-06-10");
  await expect(page.locator("#karte .legende-profil")).toContainText("Tage, 10.06.2025–19.06.2025");
  await page.locator('#wochentage button[value="1"]').click();
  await expect(page.locator("#von")).toHaveValue("2025-06-10");
  const zurueck = page.locator("#zeitraum-gemeinsam");
  await expect(zurueck).toHaveText("Gemeinsamen Zeitraum nehmen (15.03.2025–22.06.2025)");
  await zurueck.click();
  await expect(page.locator("#von")).toHaveValue("2025-03-15");
  await expect(zurueck).toHaveCount(0);
});

test("ohne gemeinsamen Zeitraum von 90 Tagen bleibt er leer, und jede Stelle nimmt ihre Tage", async ({ page, baseURL }) => {
  await oeffne(page, baseURL);
  await expect(page.locator("#von")).toHaveValue("");
  await expect(page.locator("#bis")).toHaveValue("");
  await expect(page.locator("#zeitraum-text")).toContainText("Die Quellen im Netz haben keinen gemeinsamen Zeitraum von mindestens 90 Tagen. Ohne Datum nimmt jede Stelle alle Tage ihrer Quelle.");
  await waehle(page, "test_viz:D1");
  await expect(page.locator("#karte .legende-profil")).toContainText("Tage, 03.06.2025–19.06.2025");
});
