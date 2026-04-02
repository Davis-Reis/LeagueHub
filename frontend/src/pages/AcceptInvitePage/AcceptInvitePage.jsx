import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "../../components/Navbar";
import { useLeagueInviteStore } from "../../stores/leagueInvite.store";
import { useAuthStore } from "../../stores/auth.store";

const AcceptInvitePage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const { user, logout, isAuthenticated } = useAuthStore();

  const [submitting, setSubmitting] = useState(false);

  const {
    invite,
    isLoading,
    validateLeagueInvite,
    acceptLeagueInvite,
    clearInviteState,
  } = useLeagueInviteStore();

  useEffect(() => {
    const runValidation = async () => {
      if (!token) {
        toast.error("Missing invite token.");
        return;
      }

      try {
        await validateLeagueInvite(token);
      } catch (error) {
        toast.error(error.message || "Invalid or expired invite.");
      }
    };

    runValidation();

    return () => clearInviteState();
  }, [token, validateLeagueInvite, clearInviteState]);

  const handleAcceptInvite = async () => {
    if (!token) {
      toast.error("Missing invite token.");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please log in first.");
      navigate(
        `/login?redirect=/invite/accept?token=${encodeURIComponent(token)}`,
      );
      return;
    }

    try {
      setSubmitting(true);
      const result = await acceptLeagueInvite(token);
      toast.success("Invite accepted!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message || "Failed to accept invite.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSwitchAccount = async () => {
    await logout();

    navigate(
      `/login?redirect=${encodeURIComponent(`/invite/accept?token=${token}`)}`,
    );
  };

  const emailMismatch =
    isAuthenticated &&
    invite?.email &&
    user?.email &&
    invite.email.toLowerCase().trim() !== user.email.toLowerCase().trim();

  return (
    <div style={{ minHeight: "100vh", background: "var(--black)" }}>
      <Navbar />

      <div
        style={{
          maxWidth: "700px",
          margin: "0 auto",
          padding: "4rem 2rem",
        }}
      >
        <div
          style={{
            background: "var(--charcoal)",
            border: "1px solid var(--grey)",
            padding: "2rem",
          }}
        >
          <h1
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "2.5rem",
              marginBottom: "1rem",
            }}
          >
            LEAGUE <span style={{ color: "var(--green)" }}>INVITE</span>
          </h1>

          {isLoading ? (
            <p style={{ color: "var(--white-muted)" }}>Validating invite...</p>
          ) : !token ? (
            <p style={{ color: "#ef4444" }}>Invite token is missing.</p>
          ) : !invite ? (
            <p style={{ color: "#ef4444" }}>
              This invite is invalid or expired.
            </p>
          ) : (
            <>
              <div
                style={{ marginBottom: "1.5rem", color: "var(--white-dim)" }}
              >
                <p>
                  <strong style={{ color: "var(--white)" }}>League:</strong>{" "}
                  {invite.leagueName}
                </p>
                <p>
                  <strong style={{ color: "var(--white)" }}>Role:</strong>{" "}
                  {invite.role}
                </p>
                <p>
                  <strong style={{ color: "var(--white)" }}>
                    Invited Email:
                  </strong>{" "}
                  {invite.email}
                </p>
                <p>
                  <strong style={{ color: "var(--white)" }}>
                    Signed in as:
                  </strong>{" "}
                  {isAuthenticated
                    ? user?.email || "Unknown user"
                    : "Not logged in"}
                </p>
              </div>

              {emailMismatch && (
                <div
                  style={{
                    background: "rgba(239, 68, 68, 0.1)",
                    border: "1px solid rgba(239, 68, 68, 0.3)",
                    padding: "1rem",
                    marginBottom: "1rem",
                  }}
                >
                  <p style={{ color: "#ef4444", marginBottom: "0.5rem" }}>
                    <strong>Wrong account.</strong>
                  </p>

                  <p style={{ color: "var(--white-dim)", fontSize: "0.9rem" }}>
                    This invite was sent to{" "}
                    <span style={{ color: "var(--white)" }}>
                      {invite.email}
                    </span>
                  </p>

                  <p style={{ color: "var(--white-dim)", fontSize: "0.9rem" }}>
                    You are signed in as{" "}
                    <span style={{ color: "var(--white)" }}>{user.email}</span>
                  </p>

                  <button
                    className="outline"
                    onClick={handleSwitchAccount}
                    style={{ padding: "0.65rem 1.25rem", marginTop: "0.75rem" }}
                  >
                    Switch Account
                  </button>
                </div>
              )}

              {!isAuthenticated ? (
                <button
                  className="primary"
                  onClick={() =>
                    navigate(
                      `/login?redirect=/invite/accept?token=${encodeURIComponent(token)}`,
                    )
                  }
                  style={{ padding: "0.85rem 1.5rem" }}
                >
                  Log In to Accept
                </button>
              ) : (
                <button
                  className="primary"
                  onClick={handleAcceptInvite}
                  disabled={submitting || emailMismatch}
                  style={{
                    padding: "0.85rem 1.5rem",
                    opacity: submitting || emailMismatch ? 0.5 : 1,
                    cursor:
                      submitting || emailMismatch ? "not-allowed" : "pointer",
                    background: emailMismatch ? "var(--grey)" : "",
                    borderColor: emailMismatch ? "var(--grey)" : "",
                  }}
                >
                  {submitting
                    ? "Accepting..."
                    : emailMismatch
                      ? "Wrong Account"
                      : "Accept Invite"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcceptInvitePage;
