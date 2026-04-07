import { useEffect, useState } from "react";
import CreateLeagueModal from "../Dashboard/CreateLeagueModal";
import { labelStyle } from "./teamDetail.utils";
import { getLeagueCoachesRequest } from "../../apis/league.api";

const AssignCoachModal = ({
  open,
  onClose,
  leagueId,
  currentCoachUserId,
  onSubmit,
  onSendCoachInvite,
}) => {
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCoachId, setSelectedCoachId] = useState(
    currentCoachUserId || "",
  );
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSending, setInviteSending] = useState(false);

  useEffect(() => {
    if (!open || !leagueId) return;

    setLoading(true);
    setShowInviteForm(false);
    setInviteEmail("");
    getLeagueCoachesRequest(leagueId)
      .then((res) => {
        setCoaches(res.data.coaches || []);
        setSelectedCoachId(currentCoachUserId || "");
      })
      .catch(() => setCoaches([]))
      .finally(() => setLoading(false));
  }, [open, leagueId, currentCoachUserId]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const coach = coaches.find((c) => c._id === selectedCoachId);
    onSubmit({
      coachUserId: selectedCoachId || null,
      coach: coach ? `${coach.firstName} ${coach.lastName}` : "",
    });
  };

  const handleSendInvite = async () => {
    if (!inviteEmail.trim() || !onSendCoachInvite) return;
    setInviteSending(true);
    try {
      await onSendCoachInvite(inviteEmail.trim());
      setInviteEmail("");
      setShowInviteForm(false);
      setLoading(true);
      getLeagueCoachesRequest(leagueId)
        .then((res) => {
          setCoaches(res.data.coaches || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } catch {
      // error handled by parent
    } finally {
      setInviteSending(false);
    }
  };

  const selectedCoach = coaches.find((c) => c._id === selectedCoachId);

  const cardStyle = (isSelected) => ({
    padding: "0.75rem 1rem",
    border: isSelected
      ? "2px solid var(--green)"
      : "1px solid var(--grey)",
    background: isSelected
      ? "rgba(0,255,135,0.08)"
      : "var(--charcoal)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    transition: "all 0.15s",
  });

  return (
    <CreateLeagueModal onClose={onClose}>
      <div>
        <h2
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "1.75rem",
            marginBottom: "0.5rem",
          }}
        >
          ASSIGN <span style={{ color: "var(--green)" }}>COACH</span>
        </h2>
        <p
          style={{
            color: "var(--white-muted)",
            fontSize: "0.85rem",
            marginBottom: "1.5rem",
          }}
        >
          Select a coach from the league or invite a new one.
        </p>

        {loading ? (
          <div
            style={{
              padding: "2rem",
              textAlign: "center",
              color: "var(--white-muted)",
            }}
          >
            Loading coaches...
          </div>
        ) : (
          <>
            {/* Coach picker list */}
            {!showInviteForm && (
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1.5rem" }}>
                  {coaches.length > 0 && (
                    <label style={labelStyle}>League Coaches</label>
                  )}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.5rem",
                      maxHeight: "300px",
                      overflowY: "auto",
                    }}
                  >
                    {/* No coach option */}
                    <div
                      onClick={() => setSelectedCoachId("")}
                      style={cardStyle(selectedCoachId === "")}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          background: "var(--slate)",
                          border: "1px solid var(--grey)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1rem",
                          color: "var(--white-muted)",
                          flexShrink: 0,
                        }}
                      >
                        —
                      </div>
                      <div>
                        <div
                          style={{
                            fontWeight: 500,
                            fontSize: "0.85rem",
                            color:
                              selectedCoachId === ""
                                ? "var(--green)"
                                : "var(--white-dim)",
                          }}
                        >
                          No Coach
                        </div>
                        <div style={{ fontSize: "0.7rem", color: "var(--white-muted)" }}>
                          Remove current coach assignment
                        </div>
                      </div>
                    </div>

                    {coaches.map((coach) => (
                      <div
                        key={coach._id}
                        onClick={() => setSelectedCoachId(coach._id)}
                        style={cardStyle(selectedCoachId === coach._id)}
                      >
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            background: "rgba(59,130,246,0.15)",
                            border: "1px solid rgba(59,130,246,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            color: "#3b82f6",
                            flexShrink: 0,
                          }}
                        >
                          {coach.firstName.charAt(0)}
                          {coach.lastName.charAt(0)}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontWeight: 500,
                              fontSize: "0.85rem",
                              color:
                                selectedCoachId === coach._id
                                  ? "var(--green)"
                                  : "var(--white)",
                            }}
                          >
                            {coach.firstName} {coach.lastName}
                          </div>
                          <div style={{ fontSize: "0.7rem", color: "var(--white-muted)" }}>
                            {coach.email}
                          </div>
                        </div>
                        {selectedCoachId === coach._id && (
                          <span style={{ color: "var(--green)", fontSize: "1.2rem" }}>
                            ✓
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {coaches.length === 0 && (
                  <div
                    style={{
                      padding: "1.5rem",
                      textAlign: "center",
                      background: "var(--charcoal)",
                      border: "1px dashed var(--grey)",
                      marginBottom: "1rem",
                    }}
                  >
                    <p style={{ color: "var(--white-muted)", fontSize: "0.85rem" }}>
                      No coaches in this league yet. Invite one below.
                    </p>
                  </div>
                )}

                {onSendCoachInvite && (
                  <button
                    type="button"
                    className="outline"
                    onClick={() => setShowInviteForm(true)}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      marginBottom: "1.5rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      fontSize: "0.85rem",
                      border: "1px dashed var(--green)",
                      color: "var(--green)",
                    }}
                  >
                    + Invite a New Coach to This League
                  </button>
                )}

                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    type="button"
                    onClick={onClose}
                    className="outline"
                    style={{ padding: "0.75rem 1.5rem" }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="primary"
                    style={{ padding: "0.75rem 1.5rem" }}
                  >
                    {selectedCoach ? "Assign Coach" : "Remove Coach"}
                  </button>
                </div>
              </form>
            )}

            {/* Inline invite form */}
            {showInviteForm && (
              <div>
                <label style={labelStyle}>Invite Coach by Email</label>
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--white-muted)",
                    marginBottom: "1rem",
                  }}
                >
                  Send an invite to a coach. Once they accept, they'll appear in
                  the list above and you can assign them.
                </p>
                <input
                  type="email"
                  placeholder="coach@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  style={{ width: "100%", marginBottom: "1rem" }}
                  autoFocus
                />

                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setShowInviteForm(false)}
                    className="outline"
                    style={{ padding: "0.75rem 1.5rem" }}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className="primary"
                    onClick={handleSendInvite}
                    disabled={!inviteEmail.trim() || inviteSending}
                    style={{ padding: "0.75rem 1.5rem" }}
                  >
                    {inviteSending ? "Sending..." : "Send Invite"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </CreateLeagueModal>
  );
};

export default AssignCoachModal;
