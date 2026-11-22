import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { AdminPage } from "../src/components/AdminPage";
import { DEFAULT_SYSTEM_PERMISSIONS, INITIAL_VERIFICATION_APPLICANTS } from "../src/data/adminDefaults";
import type { Accommodation, Attraction, UserProfile } from "../src/types";
import "../src/index.css";

const admin: UserProfile = { id: "admin", name: "Test Admin", shortName: "Admin", email: "admin@example.test", role: "admin", initials: "TA", badge: "Admin", isVerified: true };

export function AdminFixture() {
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [applicants, setApplicants] = useState(INITIAL_VERIFICATION_APPLICANTS);
  const [permissions, setPermissions] = useState(DEFAULT_SYSTEM_PERMISSIONS);
  return <>
    <AdminPage isDarkMode={false} currentUser={admin} attractions={attractions}
      accommodations={accommodations} verificationApplicants={applicants} systemPermissions={permissions}
      onUpdateAttractions={async value => setAttractions(value)}
      onUpdateAccommodations={async value => setAccommodations(value)}
      onUpdateVerificationApplicants={async value => setApplicants(value)}
      onUpdateSystemPermissions={async value => setPermissions(value)}
      onLoginAsAdmin={() => {}} setActiveTab={() => {}} />
    <output hidden id="saved-attractions">{JSON.stringify(attractions)}</output>
    <output hidden id="saved-accommodations">{JSON.stringify(accommodations)}</output>
  </>;
}

createRoot(document.getElementById("root")!).render(<AdminFixture />);
