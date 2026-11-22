import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AdminImageField } from "../src/components/admin/AdminImageField";
import { AdminEditorDialog } from "../src/components/admin/AdminEditorDialog";

test("image fields preserve URL validation and keep preset buttons out of submission", () => {
  for (const accent of ["teal", "indigo"] as const) {
    const html = renderToStaticMarkup(React.createElement(AdminImageField, {
      label: "Photo URL", presetLabel: "Quick Presets:", accent, isDarkMode: false,
      value: "https://example.test/image.jpg", onChange() {}, presets: [{ label: "Coast", url: "https://example.test/coast.jpg" }],
    }));
    assert.match(html, /type="url"[^>]*required=""/);
    const id = /<input id="([^"]+)"/.exec(html)![1];
    assert.ok(html.includes(`for="${id}"`));
    assert.match(html, /<button[^>]*type="button"/);
    assert.match(html, /Coast<\/button>/);
  }
});

test("editor shell retains its dialog name, form, error, cancel action and disabled save", () => {
  const html = renderToStaticMarkup(React.createElement(AdminEditorDialog, {
    title: "Edit Island Landmark", description: "Editor details", accent: "teal",
    isDarkMode: true, error: "Save failed", saving: true, submitLabel: "Save Landmark Changes",
    onClose() {}, onSubmit() {},
  }, React.createElement("input", { name: "landmark" })));
  assert.match(html, /aria-label="Edit Island Landmark"/);
  assert.match(html, /<form[^>]*>[\s\S]*name="landmark"[\s\S]*<\/form>/);
  assert.match(html, /role="alert"[^>]*>Save failed/);
  assert.match(html, /<button[^>]*type="button"[^>]*>Cancel<\/button>/);
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled=""/);
});
