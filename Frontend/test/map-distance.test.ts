import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MapDistanceCalculator } from "../src/components/map/MapDistanceCalculator";

test("both calculator layouts preserve choices, estimates and their existing mobile sizing", () => {
  for (const mobile of [false, true]) {
    const html = renderToStaticMarkup(React.createElement(MapDistanceCalculator, {
      pins: [{ id: "a", name: "Port" }, { id: "b", name: "Beach" }], startId: "a", endId: "b",
      onStartChange() {}, onEndChange() {}, isDarkMode: false, mobile,
      estimate: { distKm: "2.50", boatMins: 20, habalMins: 13, hikeHours: "0.8" },
    }));
    assert.equal((html.match(/<select /g) ?? []).length, 2);
    assert.match(html, /value="a" selected=""/);
    assert.match(html, /value="b" selected=""/);
    assert.match(html, /Calculated Distance: 2.50 km/);
    assert.match(html, /~20m/);
    assert.match(html, /~13m/);
    assert.match(html, /~0.8h/);
    assert.equal(html.includes("min-h-[44px]"), mobile);
    for (const select of html.matchAll(/<select id="([^"]+)"/g)) assert.ok(html.includes(`for="${select[1]}"`));
  }
});

test("calculator without both endpoints displays no estimate", () => {
  const html = renderToStaticMarkup(React.createElement(MapDistanceCalculator, {
    pins: [], startId: null, endId: null, onStartChange() {}, onEndChange() {}, isDarkMode: true, estimate: null,
  }));
  assert.match(html, /Select origin/);
  assert.match(html, /Select destination/);
  assert.doesNotMatch(html, /Calculated Distance:/);
});
