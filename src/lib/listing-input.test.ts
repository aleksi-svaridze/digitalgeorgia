import assert from "node:assert/strict";
import { test } from "node:test";
import { parseListing } from "./listing-input.ts";

const translated = {
  title_en: " Shop EN ", description_en: "en", title_de: "Shop DE", description_de: "de", title_ru: "Shop RU", description_ru: "ru",
};
const website = {
  ...translated,
  asset_type: "website", title: " Shop ", description: "a\r\nb", tech_stack: "Next.js, , Next.js,SQL",
  price: "100", currency: "GEL", monthly_revenue: "", category: "blog", live_url: "https://a.ge",
};
const app = { ...translated, asset_type: "mobile_app", title: "App", description: "x", price: "0", currency: "USD", platform: "ios" };

const SELLER = "11111111-1111-4111-8111-111111111111";
const image = (owner: string, n = 1) => `${owner}/22222222-2222-4222-8222-22222222222${n}.jpg`;

function parse(values: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return parseListing(form, SELLER);
}

test("cleans a website", () => {
  assert.deepEqual(parse(website), {
    asset_type: "website", title: "Shop", description: "a\nb",
    translations: {
      en: { title: "Shop EN", description: "en" }, de: { title: "Shop DE", description: "de" }, ru: { title: "Shop RU", description: "ru" },
    },
    tech_stack: ["Next.js", "SQL"], image_paths: [],
    price: 100, currency: "GEL", monthly_revenue: null,
    category: "blog", live_url: "https://a.ge", hosting: null, monthly_traffic: null,
  });
});

test("ignores columns the seller may not set, and fields of the other type", () => {
  const row = parse({ ...app, status: "approved", downloads_verified: "true", seller_id: "x", live_url: "https://a.ge" });
  assert.ok(row);
  for (const key of ["status", "downloads_verified", "seller_id", "live_url"]) assert.ok(!(key in row), key);
});

test("reads domains, hosting and services", () => {
  const base = { ...translated, description: "x", price: "20", currency: "GEL", monthly_revenue: "5" };
  const domain = { ...base, asset_type: "domain", title: "მაღაზია.გე", expires_on: "2028-02-29" };
  const row = parse(domain);
  assert.equal(row && "expires_on" in row && row.expires_on, "2028-02-29");
  assert.ok(row && !("monthly_revenue" in row));
  assert.deepEqual(row?.translations, { en: { description: "en" }, de: { description: "de" }, ru: { description: "ru" } });
  for (const change of [
    { title: "https://a.ge" }, { title: "a.ge/x" }, { title: "a" }, { title: "a..ge" }, { title: "my shop.ge" },
    { expires_on: "" }, { expires_on: "2027-02-31" }, { expires_on: "soon" },
  ]) assert.equal(parse({ ...domain, ...change }), null, JSON.stringify(change));

  assert.equal(parse({ ...base, asset_type: "hosting", title: "Plan" }), null, "hosting needs the company's website");
  assert.ok(parse({ ...base, asset_type: "hosting", title: "Plan", live_url: "https://a.ge" }));
  assert.ok(parse({ ...base, asset_type: "service", title: "Design" }));
});

test("counts a line break once", () => {
  assert.ok(parse({ ...app, description: "a" + "\r\n".repeat(2500) + "b" }));
});

test("rejects bad values", () => {
  const bad: Record<string, string>[] = [
    { title: "  " }, { title_en: "" }, { description_de: " " }, { description_ru: "a".repeat(5001) }, { title_ru: "a".repeat(121) }, { title: "a".repeat(121) }, { price: "" }, { price: "-1" }, { price: "1.5" }, { price: "10000000000" },
    { price: "abc" }, { currency: "EUR" }, { category: "" }, { live_url: "" }, { live_url: "javascript:alert(1)" },
    { live_url: "https://" }, { asset_type: "domain" }, { asset_type: "other" },
  ];
  for (const change of bad) assert.equal(parse({ ...website, ...change }), null, JSON.stringify(change));
});

test("accepts only the seller's own images, up to 8", () => {
  const withImages = (paths: string[]) => {
    const form = new FormData();
    for (const [key, value] of Object.entries(app)) form.set(key, value);
    for (const path of paths) form.append("image_paths", path);
    return parseListing(form, SELLER);
  };
  const eight = Array.from({ length: 8 }, (_, n) => image(SELLER, n));
  assert.deepEqual(withImages(eight)?.image_paths, eight);
  assert.equal(withImages([...eight, image(SELLER, 9)]), null);
  for (const path of [image("33333333-3333-4333-8333-333333333333"), `${SELLER}/../x.jpg`, `${SELLER}/a.svg`, "https://a.ge/x.jpg", ""]) {
    assert.equal(withImages([path]), null, path);
  }
});
