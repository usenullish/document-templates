import { expect, test } from "@playwright/test";
import { TemplatePage } from "./_page";

(["light", "dark"] as const).forEach((mode) => {
  test.describe(`${mode} mode`, () => {
    test.use({ colorScheme: mode });

    (["issued", "draft"] as const).forEach((sample) => {
      (["en", "de", "fr", "it"] as const).forEach((lang) => {
        test(`match screenshot ${sample} ${lang}`, async ({ page }) => {
          const home = new TemplatePage({ page });

          await page.goto(`/${lang}/salary-certificates?sample=${sample}`);

          await expect(page.getByText("14.03.1985")).toBeVisible();

          await home.assertScreenshot({ name: `salary-certificate-${sample}-${lang}-${mode}` });
        });
      });
    });
  });
});
