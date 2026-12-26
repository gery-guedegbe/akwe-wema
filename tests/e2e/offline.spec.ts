import { expect, test } from "@playwright/test";

test("saves an expense while offline after the first visit", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Aujourd’hui" }),
  ).toBeVisible();
  await expect(
    page.getByText("Le carnet est prêt à fonctionner hors ligne."),
  ).toBeVisible();
  await page.reload();
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

  await context.setOffline(true);
  try {
    await page.reload();
    await page
      .getByRole("button", { name: "Ajouter une dépense" })
      .first()
      .click();
    await page.getByRole("spinbutton", { name: "Montant en FCFA" }).fill("75");
    await page.getByRole("textbox", { name: "Motif" }).fill("Test hors ligne");
    await page.getByRole("button", { name: "Ajouter au cahier" }).click();

    await expect(
      page.getByRole("button", { name: "Modifier Test hors ligne, 75 FCFA" }),
    ).toBeVisible();
  } finally {
    await context.setOffline(false);
  }
});
