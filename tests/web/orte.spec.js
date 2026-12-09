// Zwei Richtungen am selben Ort, wie bei den Dauerzählstellen der BASt: Die Karte zeichnet jede rechts
// ihrer Fahrtrichtung versetzt, beide lassen sich anklicken, das Panel bietet die Gegenrichtung an,
// und die Liste markiert die gewählte.
import { test, expect, oeffne } from "./hilfen.js";

const D1 = "test_viz:D1"; // Richtung Osten
const D2 = "test_viz:D2"; // Richtung Westen, hier an den Ort von D1 gelegt

/** Die Stellen der Ebenen „stellen-kreis*“ um den Punkt von D1, dy Pixel darunter (negativ: darüber). */
const unter = (page, dy) =>
  page.evaluate(
    ([id, dy]) =>
      new Promise((ok) => {
        const { map, state } = window.snapper;
        map.once("idle", () => {
          const s = state.byId.get(id);
          const p = map.project([s.lon, s.lat]);
          const ebenen = map.getStyle().layers.map((l) => l.id).filter((i) => i.startsWith("stellen-kreis"));
          ok([...new Set(map.queryRenderedFeatures([[p.x - 2, p.y + dy - 2], [p.x + 2, p.y + dy + 2]], { layers: ebenen }).map((f) => f.properties.id))]);
        });
        map.triggerRepaint();
      }),
    [D1, dy],
  );

/** Auf der Karte klicken, dy Pixel unter dem Punkt von D1. */
async function klicke(page, dy) {
  const p = await page.evaluate((id) => {
    const { map, state } = window.snapper;
    const s = state.byId.get(id);
    return map.project([s.lon, s.lat]);
  }, D1);
  const box = await page.locator("#map canvas").boundingBox();
  await page.mouse.click(box.x + p.x, box.y + p.y + dy);
}

const zoome = (page, zoom) =>
  page.evaluate(
    ([id, zoom]) => {
      const { map, state } = window.snapper;
      const s = state.byId.get(id);
      map.jumpTo({ center: [s.lon, s.lat], zoom });
    },
    [D1, zoom],
  );

test("zwei Richtungen am selben Ort: rechts der Fahrtrichtung versetzt, auf der Karte, im Panel und in der Liste wählbar", async ({ page, baseURL }) => {
  await page.route("**/zaehlkarte/dauer/index.json*", async (route) => {
    const antwort = await route.fetch();
    const ix = await antwort.json();
    const at = Object.fromEntries(ix.stellen.felder.map((n, i) => [n, i]));
    const [d1, d2] = [D1, D2].map((id) => ix.stellen.werte.find((w) => w[at.id] === id));
    [d2[at.lon], d2[at.lat]] = [d1[at.lon], d1[at.lat]];
    await route.fulfill({ response: antwort, json: ix });
  });
  await oeffne(page, baseURL);
  const links = await page.evaluate((ids) => ids.map((id) => window.snapper.linkVon(window.snapper.state.byId.get(id))?.id), [D1, D2]);
  expect(links).toEqual(["k00-k10", "k10-k00"]);

  // nah heran: Osten rechts der Fahrtrichtung, also darunter; Westen darüber
  await zoome(page, 17);
  expect(await unter(page, 10)).toEqual([D1]);
  expect(await unter(page, -10)).toEqual([D2]);

  // anklicken wählt die Richtung, die Liste markiert sie, das Panel bietet die andere an
  await klicke(page, -12);
  await expect.poll(() => page.evaluate(() => window.snapper.state.auswahl)).toBe(D2);
  await expect(page.locator(`#liste button[data-id="${D2}"]`)).toHaveAttribute("aria-current", "true");
  const wechsel = page.locator(`#karte button.ortwahl[data-ziel="${D1}"]`);
  await expect(wechsel).toContainText("Richtung Osten");
  await wechsel.click();
  await expect.poll(() => page.evaluate(() => window.snapper.state.auswahl)).toBe(D1);
  await expect(page.locator(`#liste button[data-id="${D1}"]`)).toHaveAttribute("aria-current", "true");
  await expect(page.locator(`#liste button[data-id="${D2}"]`)).toHaveAttribute("aria-current", "false");
  await expect(page.locator(`#karte button.ortwahl[data-ziel="${D2}"]`)).toContainText("Richtung Westen");

  // weit weg liegen beide übereinander: jeder Klick nimmt die nächste
  await zoome(page, 12);
  expect((await unter(page, 0)).sort()).toEqual([D1, D2]);
  await klicke(page, 0);
  await expect.poll(() => page.evaluate(() => window.snapper.state.auswahl)).toBe(D2);
  await klicke(page, 0);
  await expect.poll(() => page.evaluate(() => window.snapper.state.auswahl)).toBe(D1);
});
