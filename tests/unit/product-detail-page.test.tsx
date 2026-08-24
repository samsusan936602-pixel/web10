import { render, screen, within } from "@testing-library/react";
import * as productPageModule from "@/app/products/[handle]/page";
import { catalog } from "@/src/data/catalog";

const productPage = productPageModule.default as unknown as (props: {
  params: Promise<{ handle: string }>;
}) => Promise<React.ReactNode> | React.ReactNode;

async function renderProduct(handle: string) {
  render(await productPage({ params: Promise.resolve({ handle }) }));
}

it("renders the published product image, commerce summary and description", async () => {
  await renderProduct("ultra-pro-current-size-resealable-comic-bags-100ct");

  expect(
    screen.getByRole("heading", { name: "Current Size Resealable Comic Bags (100ct)" }),
  ).toBeVisible();
  expect(screen.getAllByText(/Ultra PRO · Comic protection/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText("$9.99").length).toBeGreaterThan(0);
  expect(screen.getByText(/in stock · 50 available/i)).toBeVisible();
  expect(screen.getByRole("img", { name: /current size resealable comic bags/i })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Description" })).toBeVisible();
});

it("shows material, dimensions, capacity, compatibility and usage notes", async () => {
  await renderProduct("ultra-pro-current-size-resealable-comic-bags-100ct");
  const specifications = screen.getByRole("region", { name: "Product specifications" });

  expect(within(specifications).getByText('2 mil (0.002") archival-safe polypropylene')).toBeVisible();
  expect(within(specifications).getByText("175 × 267 × 1 mm")).toBeVisible();
  expect(within(specifications).getByText("100 per pack")).toBeVisible();
  expect(within(specifications).getByText("Current size comics")).toBeVisible();
  expect(screen.getByText(/verify compatibility with your specific collectibles/i)).toBeVisible();
  expect(screen.getByText(/wipe with a clean dry microfiber cloth/i)).toBeVisible();
});

it("provides catalog and related-product routes", async () => {
  await renderProduct("ultra-pro-current-size-resealable-comic-bags-100ct");

  expect(screen.getByRole("link", { name: /back to catalog/i })).toHaveAttribute(
    "href",
    "/collections/all/",
  );
  const related = screen.getByRole("region", { name: "Related protection" });
  expect(within(related).getAllByRole("link", { name: /view .+/i }).length).toBeGreaterThan(0);
});

it("statically publishes every licensed catalog handle", () => {
  const generateStaticParams = (
    productPageModule as unknown as {
      generateStaticParams: () => Array<{ handle: string }>;
    }
  ).generateStaticParams;
  const handles = generateStaticParams().map(({ handle }) => handle);

  expect(handles).toHaveLength(catalog.length);
  expect(new Set(handles)).toEqual(new Set(catalog.map((product) => product.handle)));
});
