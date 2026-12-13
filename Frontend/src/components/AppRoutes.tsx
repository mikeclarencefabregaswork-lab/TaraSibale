import React, { lazy, Suspense } from "react";
import { Hero } from "./Hero";
import { AttractionsSection } from "./AttractionsSection";
import { BookingSection } from "./BookingSection";
import type { Accommodation, Attraction, BookingRecord, BookingRequest, CultureItem, FerryRoute, GroupMessage, HikingTrail, Review, SocialPost, SystemPermissions, UserProfile, VerificationApplicant } from "../types";

const AuthPage = lazy(() => import("./AuthPage").then(module => ({ default: module.AuthPage })));
const ReviewSystem = lazy(() => import("./ReviewSystem").then(module => ({ default: module.ReviewSystem })));
const AdminPage = lazy(() =>
  import("./AdminPage").then((module) => ({
    default: module.AdminPage,
  })),
);
const InteractiveMap = lazy(() =>
  import("./InteractiveMap").then((module) => ({
    default: module.InteractiveMap,
  })),
);
const CloudVaultCalendar = lazy(() =>
  import("./CloudVaultCalendar").then((module) => ({
    default: module.CloudVaultCalendar,
  })),
);
const CulturalGuide = lazy(() =>
  import("./CulturalGuide").then((module) => ({
    default: module.CulturalGuide,
  })),
);
const GroupMessaging = lazy(() =>
  import("./GroupMessaging").then((module) => ({
    default: module.GroupMessaging,
  })),
);
const ItineraryPlanner = lazy(() =>
  import("./ItineraryPlanner").then((module) => ({
    default: module.ItineraryPlanner,
  })),
);
const SocialFeed = lazy(() =>
  import("./SocialFeed").then((module) => ({
    default: module.SocialFeed,
  })),
);
const TravelInfoSection = lazy(() =>
  import("./TravelInfoSection").then((module) => ({
    default: module.TravelInfoSection,
  })),
);

interface AppRoutesProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openGuide: () => void;
  isDarkMode: boolean;
  attractions: Attraction[];
  handleOpenReviewForAttraction: (attractionId: string) => void;
  searchQuery: string;
  isLoadingContent: boolean;
  accommodations: Accommodation[];
  currentUser: UserProfile | null;
  handleAddBooking: (booking: BookingRequest) => Promise<BookingRecord>;
  userBookings: BookingRecord[];
  preSelectedReviewTarget: string | null;
  reviews: Review[];
  handleAddReview: (review: Review) => Promise<Review>;
  handleUpdateReview: (updated: Review) => void;
  stateReady: boolean;
  ferryRoutes: FerryRoute[];
  handleSwapItineraryFerry: (dayNumber: number, itemId: string, ferry: FerryRoute) => void;
  hikingTrails: HikingTrail[];
  handleMapAttraction: (attraction: Attraction) => void;
  handleMapAccommodation: () => void;
  isOffline: boolean;
  cultureItems: CultureItem[];
  lastRefreshedAt: string | null;
  groupMessages: GroupMessage[];
  handleSendGroupMessage: (text: string) => Promise<void>;
  socialPosts: SocialPost[];
  handleAddPost: (post: Pick<SocialPost, "caption" | "location" | "image">) => Promise<SocialPost>;
  handleUpdatePost: (updated: SocialPost) => void;
  updateCatalog: (updates: { attractions?: Attraction[]; accommodations?: Accommodation[]; ferryRoutes?: FerryRoute[]; }) => Promise<void>;
  verificationApplicants: VerificationApplicant[];
  handleUpdateVerificationApplicants: (items: VerificationApplicant[]) => Promise<void>;
  systemPermissions: SystemPermissions;
  handleUpdateSystemPermissions: (permissions: SystemPermissions) => Promise<void>;
  handleLoginSuccess: (user: UserProfile) => void;
  handleLogout: () => Promise<void>;
}

/** Selects page content; App retains authentication and data ownership. */
export function AppRoutes({
  activeTab,
  setActiveTab,
  openGuide,
  isDarkMode,
  attractions,
  handleOpenReviewForAttraction,
  searchQuery,
  isLoadingContent,
  accommodations,
  currentUser,
  handleAddBooking,
  userBookings,
  preSelectedReviewTarget,
  reviews,
  handleAddReview,
  handleUpdateReview,
  stateReady,
  ferryRoutes,
  handleSwapItineraryFerry,
  hikingTrails,
  handleMapAttraction,
  handleMapAccommodation,
  isOffline,
  cultureItems,
  lastRefreshedAt,
  groupMessages,
  handleSendGroupMessage,
  socialPosts,
  handleAddPost,
  handleUpdatePost,
  updateCatalog,
  verificationApplicants,
  handleUpdateVerificationApplicants,
  systemPermissions,
  handleUpdateSystemPermissions,
  handleLoginSuccess,
  handleLogout,
}: AppRoutesProps): React.JSX.Element | null {
  const bookingContent = (<BookingSection
    accommodations={accommodations}
    isDarkMode={isDarkMode}
    key={currentUser?.id || "guest"}
    onAddBooking={handleAddBooking}
    userBookings={userBookings}
    isLoading={isLoadingContent}
  />);
  const reviewContent = (<ReviewSystem
    key={`${currentUser?.id || "guest"}-${preSelectedReviewTarget || "reviews"}`}
    reviews={reviews}
    attractions={attractions}
    accommodations={accommodations}
    isDarkMode={isDarkMode}
    onAddReview={handleAddReview}
    onUpdateReview={handleUpdateReview}
    userId={currentUser?.id}
    preSelectedTargetId={preSelectedReviewTarget}
  />);
  switch (activeTab) {
    case "explore":
      return (<div className="space-y-10">
        <Hero
          setActiveTab={setActiveTab}
          onOpenAiChat={openGuide}
          isDarkMode={isDarkMode}
        />

        <AttractionsSection
          attractions={attractions}
          isDarkMode={isDarkMode}
          onOpenReviewModal={handleOpenReviewForAttraction}
          searchQuery={searchQuery}
          isLoading={isLoadingContent}
        />

        {bookingContent}

        <Suspense fallback={<p role="status">Loading reviews…</p>}>
          {reviewContent}
        </Suspense>
      </div>);
    case "itinerary":
      return stateReady && !isLoadingContent ? (<ItineraryPlanner
        key={currentUser?.id || "guest"}
        attractions={attractions}
        ferryRoutes={ferryRoutes}
        accommodations={accommodations}
        isDarkMode={isDarkMode}
        onSwapFerry={handleSwapItineraryFerry}
      />) : null;
    case "map":
      return (<InteractiveMap
        hikingTrails={hikingTrails}
        attractions={attractions}
        accommodations={accommodations}
        isDarkMode={isDarkMode}
        onSelectAttraction={handleMapAttraction}
        onSelectAccommodation={handleMapAccommodation}
        isOffline={isOffline}
      />);
    case "stay":
      return (bookingContent);
    case "guide":
      return (<CulturalGuide
        cultureItems={cultureItems}
        isDarkMode={isDarkMode}
      />);
    case "travel":
      return stateReady ? (<TravelInfoSection
        ferryRoutes={ferryRoutes}
        lastUpdated={lastRefreshedAt || undefined}
        isDarkMode={isDarkMode}
      />) : null;
    case "group":
      return stateReady ? (<GroupMessaging
        messages={groupMessages}
        isDarkMode={isDarkMode}
        onSendMessage={handleSendGroupMessage}
      />) : null;
    case "documents":
      return stateReady ? (<CloudVaultCalendar
        isDarkMode={isDarkMode}
        bookings={userBookings}
      />) : null;
    case "social":
      return (<SocialFeed
        key={currentUser?.id || "guest"}
        posts={socialPosts}
        isDarkMode={isDarkMode}
        onAddPost={handleAddPost}
        onUpdatePost={handleUpdatePost}
        userId={currentUser?.id}
      />);
    case "reviews":
      return (reviewContent);
    case "admin":
      return (<AdminPage
        isDarkMode={isDarkMode}
        currentUser={currentUser}
        attractions={attractions}
        onUpdateAttractions={(items) =>
          updateCatalog({ attractions: items })
        }
        accommodations={accommodations}
        onUpdateAccommodations={(items) =>
          updateCatalog({ accommodations: items })
        }
        verificationApplicants={verificationApplicants}
        onUpdateVerificationApplicants={handleUpdateVerificationApplicants}
        systemPermissions={systemPermissions}
        onUpdateSystemPermissions={handleUpdateSystemPermissions}
        onLoginAsAdmin={() => setActiveTab("login")}
        setActiveTab={setActiveTab}
      />);
    case "auth":
    case "login":
    case "signup":
      return (<AuthPage
        key={activeTab}
        initialMode={
          activeTab === "signup" ? "signup" : "login"
        }
        isDarkMode={isDarkMode}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        setActiveTab={setActiveTab}
      />);
    default: return null;
  }
}
