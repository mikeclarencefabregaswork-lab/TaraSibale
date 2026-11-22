import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Lock } from "lucide-react";
import { AuthField } from "../src/components/AuthField";

test("shared password fields preserve labels, autofill and non-submitting visibility controls", () => {
  for (const compact of [true, false]) for (const showPassword of [true, false]) {
    const html = renderToStaticMarkup(React.createElement(AuthField, {
      id: "login-password", name: "loginPassword", label: "Password", autoComplete: "current-password",
      type: showPassword ? "text" : "password", value: "secret", onChange() {},
      icon: Lock, isDarkMode: false, compact, placeholder: "Password", showPassword,
      onTogglePassword() {}, onForgotPassword() {},
    }));
    assert.match(html, /for="login-password"/);
    assert.match(html, /autoComplete="current-password"/);
    assert.match(html, /required=""/);
    assert.ok(html.includes(`aria-label="${showPassword ? "Hide" : "Show"} password"`));
    assert.ok(html.includes(`aria-pressed="${showPassword}"`));
    const buttons = [...html.matchAll(/<button[^>]*>/g)].map(match => match[0]);
    assert.equal(buttons.length, 2);
    assert.ok(buttons.every(button => button.includes('type="button"')));
    assert.ok(html.includes(compact ? "py-2.5 rounded-xl" : "py-3 rounded-2xl"));
  }
});
