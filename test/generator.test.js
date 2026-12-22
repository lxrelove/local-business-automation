"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { audit, generateWebsite, generateEmail, parseServices, slugify, esc } = require("../src/generator.js");

const sample = {
  name: "Osteria <del> Ponte", type: "restaurant", city: "Riverton",
  hours: "Tue–Sun 12–23", email: "hello@example.com",
  services: "Handmade pasta — 14\nTiramisu — 7",
  hasWebsite: false, hasMenu: true, hasBooking: false, hasPhotos: true,
};

test("parseServices splits name and price", () => {
  assert.deepEqual(parseServices("Cut — 35\nColour"), [
    { name: "Cut", price: "35" }, { name: "Colour", price: "" },
  ]);
});

test("audit scores weighted checks", () => {
  const report = audit(sample);
  assert.equal(report.score, 45);
  assert.equal(report.grade, "Weak");
  assert.deepEqual(report.missing, ["has a website", "online booking or contact form"]);
  assert.equal(audit({ hasWebsite: true, hasMenu: true, hasBooking: true, hasPhotos: true }).score, 100);
});

test("generateWebsite escapes input and includes services", () => {
  const html = generateWebsite(sample);
  assert.match(html, /Osteria &lt;del&gt; Ponte/);
  assert.doesNotMatch(html, /<del>/);
  assert.match(html, /Handmade pasta/);
  assert.match(html, /mailto:hello@example\.com/);
  assert.match(html, /<!DOCTYPE html>/);
});

test("generateEmail in English and Italian mentions gaps", () => {
  const en = generateEmail(sample, "en");
  assert.match(en.subject, /Osteria/);
  assert.match(en.body, /has a website/);
  const it = generateEmail(sample, "it");
  assert.match(it.subject, /Anteprima gratuita/);
  assert.match(it.body, /un sito web/);
});

test("slugify and esc are safe", () => {
  assert.equal(slugify("Café Città!"), "cafe-citta");
  assert.equal(esc(`a"b'c`), "a&quot;b&#39;c");
});
