import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TrailElevationChart } from "../src/components/TrailElevationChart";
import type { HikingTrail } from "../src/types";

test("elevation chart preserves scale, area closure and labeled checkpoints", () => {
  const trail = {
    distanceKm: 4, peakElevationMeters: 200,
    elevationProfile: [
      { distanceKm: 0, elevationMeters: 0 },
      { distanceKm: 2, elevationMeters: 100, label: "Rest stop" },
      { distanceKm: 4, elevationMeters: 200 },
    ],
  } as HikingTrail;
  const html = renderToStaticMarkup(React.createElement(TrailElevationChart, { trail }));
  assert.match(html, /viewBox="0 0 300 70"/);
  assert.match(html, /d="M 0 65 L 0 65 L 150 40 L 300 15 L 300 65 Z"/);
  assert.match(html, /d="M 0 65 L 0 65 L 150 40 L 300 15" fill="none"/);
  assert.equal((html.match(/<circle /g) ?? []).length, 3);
  assert.equal((html.match(/<text /g) ?? []).length, 1);
  assert.match(html, /<text x="150" y="34"[^>]*>100m<\/text>/);
});

test("an empty elevation profile still renders the original baseline and grid", () => {
  const trail = { distanceKm: 4, peakElevationMeters: 200, elevationProfile: [] } as unknown as HikingTrail;
  const html = renderToStaticMarkup(React.createElement(TrailElevationChart, { trail }));
  assert.equal((html.match(/<line /g) ?? []).length, 2);
  assert.match(html, /d="M 0 65  L 300 65 Z"/);
  assert.doesNotMatch(html, /<circle|<text|NaN/);
});
