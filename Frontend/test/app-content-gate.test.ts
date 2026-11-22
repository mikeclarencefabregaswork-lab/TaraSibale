import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppContentGate } from "../src/components/AppContentGate";

test("account aliases stay available before account/catalog readiness, including errors", () => {
  for (const activeTab of ["auth", "login", "signup"]) for (const apiError of [null, "Unavailable"]) {
    const html = renderToStaticMarkup(React.createElement(AppContentGate, {
      activeTab, stateReady: false, isLoadingContent: true, apiError, attractionCount: 0, accommodationCount: 0,
    }, React.createElement("p", null, "Account content")));
    assert.match(html, /class="page-ready"/);
    assert.match(html, /Account content/);
    assert.doesNotMatch(html, /Retry loading page/);
  }
});

test("content gating preserves loading, failed account loading and cached catalog behavior", () => {
  for (const scenario of [
    { stateReady: false, isLoadingContent: false, apiError: null, attractionCount: 1, accommodationCount: 0, ready: false, retry: false },
    { stateReady: true, isLoadingContent: true, apiError: null, attractionCount: 0, accommodationCount: 0, ready: false, retry: false },
    { stateReady: false, isLoadingContent: true, apiError: "Unavailable", attractionCount: 0, accommodationCount: 0, ready: false, retry: true },
    { stateReady: true, isLoadingContent: true, apiError: "Unavailable", attractionCount: 0, accommodationCount: 0, ready: true, retry: false },
    { stateReady: true, isLoadingContent: true, apiError: null, attractionCount: 1, accommodationCount: 0, ready: true, retry: false },
    { stateReady: true, isLoadingContent: true, apiError: null, attractionCount: 0, accommodationCount: 1, ready: true, retry: false },
    { stateReady: true, isLoadingContent: false, apiError: null, attractionCount: 0, accommodationCount: 0, ready: true, retry: false },
  ]) {
    const html = renderToStaticMarkup(React.createElement(AppContentGate, { activeTab: "explore", ...scenario }, React.createElement("p", null, "Ready content")));
    assert.equal(html.includes("Ready content"), scenario.ready);
    assert.equal(html.includes("Retry loading page"), scenario.retry);
  }
});
