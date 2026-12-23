import assert from "node:assert/strict";
import { test } from "node:test";
import { parseListing } from "./listing-input.ts";

const website = {
  asset_type: "website", title: " Shop ", description: "a\r\nb", tech_stack: "Next.js, , Next.js,SQL",
  price: "100", currency: "GEL", monthly_revenue: "", category: "blog", live_url: "https://a.ge",
};
const app = { asset_type: "mobile_app", title: "App", description: "x", price: "0", currency: "USD", platform: "ios" };

function parse(values: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return parseListing(form);
}

test("cleans a website", () => {
  assert.deepEqual(parse(website), {
    asset_type: "website", title: "Shop", description: "a\nb", tech_stack: ["Next.js", "SQL"],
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
  const base = { description: "x", price: "20", currency: "GEL", monthly_revenue: "5" };
  const domain = { ...base, asset_type: "domain", title: "მაღაზია.გე", expires_on: "2028-02-29" };
  const row = parse(domain);
  assert.equal(row && "expires_on" in row && row.expires_on, "2028-02-29");
  assert.ok(row && !("monthly_revenue" in row));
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
    { title: "  " }, { title: "a".repeat(121) }, { price: "" }, { price: "-1" }, { price: "1.5" }, { price: "10000000000" },
    { price: "abc" }, { currency: "EUR" }, { category: "" }, { live_url: "" }, { live_url: "javascript:alert(1)" },
    { live_url: "https://" }, { asset_type: "domain" }, { asset_type: "other" },
  ];
  for (const change of bad) assert.equal(parse({ ...website, ...change }), null, JSON.stringify(change));
});
