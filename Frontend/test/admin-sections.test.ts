import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AdminOverview } from "../src/components/admin/AdminOverview";
import { AdminVerifications } from "../src/components/admin/AdminVerifications";
import { AdminPermissions } from "../src/components/admin/AdminPermissions";
import { DEFAULT_SYSTEM_PERMISSIONS } from "../src/data/adminDefaults";
import type { VerificationApplicant } from "../src/types";

const applicant: VerificationApplicant = {
  id: "app-1", fullName: "Island Host", email: "host@example.test", phone: "123",
  appliedRole: "host", businessOrTitleName: "Island Stay", barangay: "Poblacion",
  documentType: "Clearance", documentSummary: "Submitted", status: "PENDING", submittedAt: "2026-01-01",
};
const noop = () => {};
const save = async () => {};

test("overview preserves pending counts, shortcuts and latest partner queue", () => {
  const html = renderToStaticMarkup(React.createElement(AdminOverview, {
    isDarkMode: false, attractions: [], accommodations: [], pendingCount: 1, approvedCount: 2,
    systemPermissions: DEFAULT_SYSTEM_PERMISSIONS, openNewLandmarkModal: noop,
    openNewAccModal: noop, setAdminSubTab: noop, verificationApplicants: [applicant],
  }));
  assert.match(html, /2 Certified Partners on Island/);
  assert.match(html, /1 pending applications awaiting inspection/);
  for (const label of ["Add New Landmark", "Add Accommodation", "Review Verifications", "Island Host"]) assert.ok(html.includes(label));
});

test("verification actions match each applicant status in both themes", () => {
  for (const isDarkMode of [true, false]) {
    for (const status of ["PENDING", "APPROVED", "REJECTED"] as const) {
      const html = renderToStaticMarkup(React.createElement(AdminVerifications, {
        isDarkMode, verifStatusFilter: "ALL", setVerifStatusFilter: noop,
        verifRoleFilter: "ALL", setVerifRoleFilter: noop, filteredApplicants: [{ ...applicant, status }],
        handleApproveApplicant: save, handleRejectApplicant: save, handleRevertToPending: save,
      }));
      assert.equal(html.includes("Approve &amp; Certify"), status !== "APPROVED");
      assert.equal(html.includes("Reject / Resubmit"), status !== "REJECTED");
      assert.equal(html.includes("Revert to Pending"), status !== "PENDING");
      assert.match(html, /Island Stay/);
    }
  }
});

test("review sign-in requirement remains enabled and locked; saving locks all switches", () => {
  for (const saving of [true, false]) {
    const html = renderToStaticMarkup(React.createElement(AdminPermissions, {
      isDarkMode: false, saving, systemPermissions: { ...DEFAULT_SYSTEM_PERMISSIONS, requireLoginForReviews: false },
      handleResetPermissions: save, togglePermission: save,
    }));
    const switches = [...html.matchAll(/<button[^>]*aria-pressed[^>]*>/g)].map(match => match[0]);
    assert.equal(switches.length, 10);
    const locked = switches.find(button => button.includes("Signed-In Account Required for Reviews"))!;
    assert.match(locked, /disabled=""/);
    assert.match(locked, /aria-pressed="true"/);
    assert.equal(switches.filter(button => button.includes('disabled=""')).length, saving ? 10 : 1);
  }
});
