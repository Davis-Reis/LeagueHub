import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "sonner";

import SignupPage from "./pages/SignupPage/SignupPage";
import VerifyEmailPage from "./pages/VerifyEmailPage/VerifyEmailPage";
import LoginPage from "./pages/LoginPage/LoginPage";

import { useAuthStore } from "./stores/auth.store";
import LandingPage from "./pages/LandingPage/LandingPage";
import DashboardPage from "./pages/DashboardPage/DashboardPage";
import LeaguesPage from "./pages/LeaguesPage/LeaguesPage";
import LeaguePreviewPage from "./pages/LeaguePreviewPage/LeaguePreviewPage";
import LeagueDetailPage from "./pages/LeagueDetailPage/LeagueDetailPage";
import TeamDetailPage from "./pages/TeamDetailPage/TeamDetailPage";
import GameSchedule from "./pages/GameSchedulePage/GameSchedule";
import AcceptInvitePage from "./pages/AcceptInvitePage/AcceptInvitePage";
import PlayerTeamDetail from "./pages/PlayerTeamDetail";
import PlayerSearch from "./pages/PlayerSearch";
import ProfilePage from "./pages/DashboardPage/ProfilePage";
import AnnouncementsPage from "./pages/AnnouncementsPage";

const VerifyEmailRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const hasCheckedAuth = useAuthStore((s) => s.hasCheckedAuth);

  if (!hasCheckedAuth) return null;

  if (!isAuthenticated || !user) {
    return <Navigate to="/signup" replace />;
  }

  if (user.isVerified) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const hasCheckedAuth = useAuthStore((s) => s.hasCheckedAuth);

  if (!hasCheckedAuth) return <div>Loading...</div>; // or a loader

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user?.isVerified) return <Navigate to="/verify-email" replace />;

  return children;
};

const RedirectAuthenticatedUser = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const hasCheckedAuth = useAuthStore((s) => s.hasCheckedAuth);

  if (!hasCheckedAuth) return null; // or a loader

  if (isAuthenticated && user && !user.isVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  if (isAuthenticated && user?.isVerified) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route
          path="/signup"
          element={
            <RedirectAuthenticatedUser>
              <SignupPage />
            </RedirectAuthenticatedUser>
          }
        />

        <Route
          path="/login"
          element={
            <RedirectAuthenticatedUser>
              <LoginPage />
            </RedirectAuthenticatedUser>
          }
        />

        <Route
          path="/verify-email"
          element={
            <VerifyEmailRoute>
              <VerifyEmailPage />
            </VerifyEmailRoute>
          }
        />

        <Route path="/invite/accept" element={<AcceptInvitePage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* League Detail - Admin view for managing a single league */}
        <Route
          path="/dashboard/league/:leagueId"
          element={
            <ProtectedRoute>
              <LeagueDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Schedule View - Display and manage game schedule */}
        <Route
          path="/dashboard/league/:leagueId/schedule"
          element={
            <ProtectedRoute>
              <GameSchedule />
            </ProtectedRoute>
          }
        />

        {/* Team Detail - Admin view for managing a single team */}
        <Route
          path="/dashboard/league/:leagueId/team/:teamId"
          element={
            <ProtectedRoute>
              <TeamDetailPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teams/:teamId/"
          element={
            <ProtectedRoute>
              <PlayerTeamDetail />
            </ProtectedRoute>
          }
        />

        <Route path="/leagues" element={<LeaguesPage />} />

        <Route path="/leagues/:leagueId" element={<LeaguePreviewPage />} />

        <Route
          path="/player-search"
          element={
            <ProtectedRoute>
              <PlayerSearch />
            </ProtectedRoute>
          }
        />

        <Route
          path="/announcements"
          element={
            <ProtectedRoute>
              <AnnouncementsPage />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Toaster position="top-right" richColors />
    </>
  );
}

export default App;
