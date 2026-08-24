import { expect, test } from "@playwright/test";

for (const width of [320, 375, 768, 1280, 1440]) {
  test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  });
}

test("aligns all five category entrances on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const entries = page.getByTestId("category-entry");
  await expect(entries).toHaveCount(5);
  const boxes = await entries.evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return { top: rect.top, height: rect.height, bottom: rect.bottom };
    }),
  );
  expect(new Set(boxes.map((box) => Math.round(box.height))).size).toBe(1);
  expect(Math.max(...boxes.map((box) => box.bottom)) - Math.min(...boxes.map((box) => box.bottom))).toBeLessThanOrEqual(2);
});

test("aligns featured product titles and inventory status on desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const section = page.getByRole("region", {
    name: /curated for serious collections/i,
  });
  const cards = section.getByRole("article");
  await expect(cards).toHaveCount(5);

  const measurements = await cards.evaluateAll((elements) =>
    elements.map((element) => {
      const title = element.querySelector("h3");
      const status = element.querySelector(":scope > p");
      if (!(title instanceof HTMLElement) || !(status instanceof HTMLElement)) {
        throw new Error("Product card title or inventory status is missing.");
      }

      return {
        titleHeight: title.getBoundingClientRect().height,
        statusTop: status.getBoundingClientRect().top,
      };
    }),
  );

  expect(
    Math.max(...measurements.map(({ titleHeight }) => titleHeight)) -
      Math.min(...measurements.map(({ titleHeight }) => titleHeight)),
  ).toBeLessThanOrEqual(2);
  expect(
    Math.max(...measurements.map(({ statusTop }) => statusTop)) -
      Math.min(...measurements.map(({ statusTop }) => statusTop)),
  ).toBeLessThanOrEqual(2);
});

test("aligns product titles and inventory status across catalog grids", async ({
  page,
}) => {
  const cases = [
    { path: "/", width: 1024, expectedCards: 5 },
    { path: "/collections/all/", width: 1440, expectedCards: 117 },
    { path: "/search/", width: 1280, expectedCards: 117 },
  ];

  for (const testCase of cases) {
    await page.setViewportSize({ width: testCase.width, height: 900 });
    await page.goto(testCase.path);

    const cards = page
      .getByRole("article")
      .filter({ has: page.locator('h3 a[href^="/products/"]') });
    await expect(cards).toHaveCount(testCase.expectedCards);

    const rows = await cards.evaluateAll((elements) => {
      const groupedRows: Array<
        Array<{ articleTop: number; titleTop: number; statusTop: number }>
      > = [];

      for (const element of elements) {
        const articleTop = element.getBoundingClientRect().top;
        const title = element.querySelector("h3");
        const status = element.querySelector(":scope > p");
        if (
          !(title instanceof HTMLElement) ||
          !(status instanceof HTMLElement)
        ) {
          throw new Error("Product card title or inventory status is missing.");
        }

        let row = groupedRows.find(
          (entries) => Math.abs(entries[0].articleTop - articleTop) <= 2,
        );
        const measurement = {
          articleTop,
          titleTop: title.getBoundingClientRect().top,
          statusTop: status.getBoundingClientRect().top,
        };

        if (!row) {
          row = [];
          groupedRows.push(row);
        }
        row.push(measurement);
      }

      return groupedRows.filter((row) => row.length > 1);
    });

    for (const row of rows) {
      expect(
        Math.max(...row.map(({ titleTop }) => titleTop)) -
          Math.min(...row.map(({ titleTop }) => titleTop)),
        `${testCase.path} at ${testCase.width}px has misaligned product titles`,
      ).toBeLessThanOrEqual(2);
      expect(
        Math.max(...row.map(({ statusTop }) => statusTop)) -
          Math.min(...row.map(({ statusTop }) => statusTop)),
        `${testCase.path} at ${testCase.width}px has misaligned inventory status`,
      ).toBeLessThanOrEqual(2);
    }
  }
});
