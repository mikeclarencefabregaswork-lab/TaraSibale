import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TrailPlayback } from "../src/components/map/TrailPlayback";
import { TrailWaypoints } from "../src/components/map/TrailWaypoints";
import type { TrailWaypoint } from "../src/types";

test("playback preserves progress, altitude and responsive button labels", () => {
  for (const mobile of [true, false]) for (const isSimulating of [true, false]) {
    const html = renderToStaticMarkup(React.createElement(TrailPlayback, {
      distanceKm: 4, progress: 50, simulatedDistance: "2.00", simulatedAltitude: 100,
      isSimulating, onToggle() {}, onReset() {}, isDarkMode: false, mobile,
    }));
    assert.match(html, /2.00 \/ 4 km \(50%\)/);
    assert.match(html, /width:50%/);
    assert.match(html, />100m<\/strong>/);
    assert.ok(html.includes(isSimulating ? ">Pause<" : mobile ? ">Simulate<" : ">Simulate Walk<"));
    assert.match(html, /title="Reset Trek"/);
  }
});

test("waypoint selection is retained in both themes and mobile omits desktop descriptions", () => {
  const waypoints = [{ id: "peak", name: "Summit", elevationMeters: 200, description: "Ridge viewpoint" }] as TrailWaypoint[];
  for (const mobile of [true, false]) for (const isDarkMode of [true, false]) {
    const html = renderToStaticMarkup(React.createElement(TrailWaypoints, {
      waypoints, selectedId: "peak", onSelect() {}, mobile, isDarkMode,
    }));
    assert.match(html, /Summit/);
    assert.match(html, /200m/);
    assert.match(html, /ring-1 ring-teal-500/);
    assert.equal(html.includes("Ridge viewpoint"), !mobile);
    assert.ok(html.includes(mobile ? "max-h-40" : "max-h-48"));
  }
});
