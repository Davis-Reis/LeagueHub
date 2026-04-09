/**
 * LeagueDetailPage.jsx
 *
 * Admin dashboard page for managing a specific league.
 * Provides functionality to:
 * - View league statistics (teams, players, season dates)
 * - Create and manage teams within the league
 * - Edit league settings (name, sport type, dates, team limits)
 * - Delete the league
 *
 * Accessible only to authenticated admin users.
 * Route: /dashboard/league/:leagueId
 */

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "../../components/Navbar";
import CreateLeagueModal from "../../components/Dashboard/CreateLeagueModal";
import { useLeagueStore } from "../../stores/league.store";
import { useTeamStore } from "../../stores/team.store";
import { useGameStore } from "../../stores/game.store";
import { useLeagueInviteStore } from "../../stores/leagueInvite.store";
import { useShallow } from "zustand/react/shallow";
import { useLeagueRoleStore } from "../../stores/leagueRole.store";
import { useAuthStore } from "../../stores/auth.store";

/**
 * Icon component - renders SVG icons for the settings menu
 * Uses a simple lookup object to map icon names to SVG paths
 * @param {string} name - Icon identifier (edit, plus, calendar, megaphone, trash, users)
 * @param {number} size - Icon dimensions in pixels (default: 20)
 * @param {string} color - Stroke color for the icon (default: currentColor)
 */
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  // SVG path definitions for each icon type
  const icons = {
    edit: (
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    calendar: (
      <path d="M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18" />
    ),
    megaphone: <path d="M3 11l18-5v12L3 13v-2zM11.6 16.8a3 3 0 1 1-5.8-1.6" />,
    trash: (
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
    ),
    users: (
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
};

const LeagueDetailPage = () => {
  // Get leagueId from URL parameters
  const { leagueId } = useParams();
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const fetchMembership = useLeagueRoleStore((s) => s.fetchMembership);
  const getRole = useLeagueRoleStore((s) => s.getRole);

  const role = getRole(leagueId);
  const isAdmin = role === "admin";
  const isCoach = role === "coach";

  // ============ Modal visibility states ============
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [showEditLeague, setShowEditLeague] = useState(false);
  const [showInviteCoach, setShowInviteCoach] = useState(false);

  // ============ Form data states ============
  const [teamName, setTeamName] = useState("");
  const [coachInviteEmail, setCoachInviteEmail] = useState("");
  const [league, setLeague] = useState(null); // Current league data
  const [loading, setLoading] = useState(true); // Loading state for initial fetch

  // Form state for editing league - initialized when league data loads
  const [editForm, setEditForm] = useState({
    name: "",
    sportType: "",
    maxTeamCount: "",
    seasonStart: "",
    seasonEnd: "",
  });

  // ============ Store hooks ============
  // Get league-related functions from the league store
  const { getLeagueById, updateLeague, deleteLeague } = useLeagueStore();

  // Get team-related state and functions from the team store
  // useShallow prevents unnecessary re-renders when unrelated state changes
  const { teams, getLeagueTeams, createTeam } = useTeamStore(
    useShallow((state) => ({
      teams: state.teams,
      getLeagueTeams: state.getLeagueTeams,
      createTeam: state.createTeam,
    })),
  );

  const { createLeagueInvite } = useLeagueInviteStore();

  const { generateSchedule, getGamesByLeagueId, getLeagueStandings, games, leagueStandings } =
    useGameStore(
      useShallow((state) => ({
        generateSchedule: state.generateSchedule,
        getGamesByLeagueId: state.getGamesByLeagueId,
        getLeagueStandings: state.getLeagueStandings,
        games: state.games,
        leagueStandings: state.leagueStandings,
      })),
    );

  /**
   * Fetches league data, teams, and existing games from the API
   * Called on component mount and after updates
   */
  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch the league details
      const leagueData = await getLeagueById(leagueId);
      setLeague(leagueData);

      // Pre-populate the edit form with current league values
      // Split the ISO date string to get just the date part for the input
      setEditForm({
        name: leagueData.name || "",
        sportType: leagueData.sportType || "",
        maxTeamCount: leagueData.maxTeamCount || "",
        seasonStart: leagueData.seasonStart
          ? leagueData.seasonStart.split("T")[0]
          : "",
        seasonEnd: leagueData.seasonEnd
          ? leagueData.seasonEnd.split("T")[0]
          : "",
      });

      // Fetch all teams belonging to this league
      await getLeagueTeams(leagueId);

      // Fetch existing games/schedule
      await getGamesByLeagueId(leagueId);

      try {
        await getLeagueStandings(leagueId);
      } catch {
        /* standings are optional if the request fails */
      }
    } catch (error) {
      toast.error("Failed to load league");
      navigate("/dashboard"); // Redirect back if league not found
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (leagueId) {
      fetchMembership(leagueId);
    }
  }, [leagueId, fetchMembership]);

  // Fetch data when component mounts or leagueId changes
  useEffect(() => {
    fetchData();
  }, [leagueId]);

  /**
   * Handles creating a new team in the league
   * Validates input and calls the API
   */
  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!isAdmin) return toast.error("Only admins can create teams.");

    // Validate team name is not empty
    if (!teamName.trim()) {
      toast.error("Team name is required.");
      return;
    }

    try {
      // Create team via store function
      const result = await createTeam(leagueId, { name: teamName.trim() });
      toast.success(result.message);

      // Reset form and close modal
      setTeamName("");
      setShowCreateTeam(false);
    } catch (error) {
      toast.error(error.message);
    }
  };

  /**
   * Handles updating league information
   * Sends editForm data to the API
   */
  const handleUpdateLeague = async (e) => {
    e.preventDefault();
    if (!isAdmin) return toast.error("Only admins can update the league.");

    try {
      await updateLeague(leagueId, editForm);
      toast.success("League updated successfully!");
      setShowEditLeague(false);
      fetchData(); // Refresh data to show updates
    } catch (error) {
      toast.error(error.message);
    }
  };

  /**
   * Handles league deletion with confirmation
   * Redirects to dashboard after successful deletion
   */
  const handleDeleteLeague = async () => {
    if (!isAdmin) return toast.error("Only admins can delete the league.");

    // Show confirmation dialog before deleting
    if (
      confirm(
        `Are you sure you want to delete "${league.name}"? This action cannot be undone.`,
      )
    ) {
      try {
        await deleteLeague(leagueId);
        toast.success("League deleted successfully");
        navigate("/dashboard"); // Redirect after deletion
      } catch (error) {
        toast.error(error.message);
      }
    }
  };

  /**
   * Handles league schedule generation
   * Uses round-robin algorithm to create games for all teams
   */
  const handleGenerateSchedule = async () => {
    if (!isAdmin) return toast.error("Only admins can generate schedules.");

    // Validate minimum team requirement
    if (teams.length < 2) {
      toast.error("Need at least 2 teams to generate a schedule.");
      return;
    }

    const toastId = toast.loading("Generating schedule...");

    try {
      const result = await generateSchedule(leagueId);
      toast.success(result.message || "Schedule generated!", { id: toastId });
      setShowConfig(false);
      navigate(`/dashboard/league/${leagueId}/schedule`);
    } catch (error) {
      toast.error(error.message || "Failed to generate schedule", {
        id: toastId,
      });
    }
  };

  const handleInviteCoach = async (e) => {
    e.preventDefault();
    if (!isAdmin) return toast.error("Only admins can invite coaches.");
    if (!coachInviteEmail.trim()) {
      toast.error("Email is required.");
      return;
    }

    try {
      const result = await createLeagueInvite(leagueId, {
        email: coachInviteEmail.trim(),
        role: "coach",
      });

      if (result.inviteLink) {
        toast.success(`Invite link: ${result.inviteLink}`, { duration: 30000 });
        console.log("Coach invite link:", result.inviteLink);
      } else {
        toast.success("Coach invite sent successfully!");
      }

      setCoachInviteEmail("");
      setShowInviteCoach(false);
    } catch (error) {
      toast.error(error.message || "Failed to send coach invite.");
    }
  };

  // ============ Loading State ============
  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--black)" }}>
        <Navbar />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "50vh",
            color: "var(--white-muted)",
          }}
        >
          Loading...
        </div>
      </div>
    );
  }

  // Safety check - shouldn't happen but prevents errors
  if (!league) {
    return null;
  }

  // ============ Reusable Style Objects ============
  // Style for form labels
  const labelStyle = {
    display: "block",
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: "var(--white-muted)",
    marginBottom: "0.5rem",
  };

  // Style for the back navigation button
  const backButtonStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.5rem 1rem",
    background: "transparent",
    border: "1px solid var(--grey)",
    color: "var(--white-dim)",
    fontSize: "0.875rem",
    cursor: "pointer",
    transition: "all 0.15s",
  };

  // ============ Component Render ============
  return (
    <div style={{ minHeight: "100vh", background: "var(--black)" }}>
      <Navbar />

      {/* Main content container - centered with max width */}
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "3rem 4rem",
        }}
      >
        {/* ============ Navigation Row ============ */}
        {/* Contains back button and breadcrumb navigation */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "2rem",
          }}
        >
          {/* Back button - returns to dashboard */}
          <button
            style={backButtonStyle}
            onClick={() => navigate("/dashboard")}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--green)";
              e.currentTarget.style.color = "var(--green)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--grey)";
              e.currentTarget.style.color = "var(--white-dim)";
            }}
          >
            ← Back to Dashboard
          </button>

          {/* Breadcrumb navigation - shows current location */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.875rem",
            }}
          >
            <span
              style={{ color: "var(--white-muted)", cursor: "pointer" }}
              onClick={() => navigate("/dashboard")}
            >
              Dashboard
            </span>
            <span style={{ color: "var(--white-muted)" }}>/</span>
            <span style={{ color: "var(--green)" }}>{league.name}</span>
          </div>
        </div>

        {/* ============ Page Header ============ */}
        {/* Shows league name, sport type badge, and action buttons */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "3rem",
          }}
        >
          <div>
            {/* Sport type badge */}
            <div
              style={{
                display: "inline-block",
                padding: "0.25rem 0.75rem",
                background: "rgba(0, 255, 135, 0.1)",
                border: "1px solid rgba(0, 255, 135, 0.3)",
                color: "var(--green)",
                fontSize: "0.7rem",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                marginBottom: "0.75rem",
              }}
            >
              {league.sportType}
            </div>

            {/* League title */}
            <h1
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "3rem",
                marginBottom: "0.5rem",
              }}
            >
              {league.name}
            </h1>
            <p style={{ color: "var(--white-dim)" }}>
              {isAdmin
                ? "Manage teams, rosters, and league settings"
                : isCoach
                  ? "View teams and manage your roster"
                  : "View league teams and schedule"}
            </p>
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", gap: "1rem" }}>
            {isAdmin && (
              <button
                className="outline"
                onClick={() => setShowConfig(true)}
                style={{ padding: "0.875rem 1.5rem" }}
              >
                ⚙ Settings
              </button>
            )}

            {games.length > 0 && (
              <button
                className="outline"
                onClick={() =>
                  navigate(`/dashboard/league/${leagueId}/schedule`)
                }
                style={{
                  padding: "0.875rem 1.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <Icon name="calendar" size={18} color="var(--green)" />
                View Schedule
              </button>
            )}

            {isAdmin && (
              <button
                className="outline"
                onClick={() => setShowInviteCoach(true)}
                style={{
                  padding: "0.875rem 1.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <Icon name="users" size={18} color="var(--green)" />
                Invite Coach
              </button>
            )}

            {isAdmin && (
              <button
                className="primary"
                onClick={() => setShowCreateTeam(true)}
                style={{ padding: "0.875rem 1.5rem" }}
              >
                + Create Team
              </button>
            )}
          </div>
        </div>

        {/* ============ Statistics Cards ============ */}
        {/* Displays key league metrics in a 5-column grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "1.5rem",
            marginBottom: "3rem",
          }}
        >
          {/* Map through stats array to render each card */}
          {[
            { label: "Teams", value: teams.length, max: league.maxTeamCount },
            {
              label: "Total Players",
              value: teams.reduce(
                (acc, t) => acc + (t.players?.length || 0),
                0,
              ),
            },
            {
              label: "Games",
              value: games.filter((g) => !g.isByeMatch).length,
              clickable: games.length > 0,
              onClick: () => navigate(`/dashboard/league/${leagueId}/schedule`),
            },
            {
              label: "Season Start",
              value: league.seasonStart
                ? new Date(league.seasonStart).toLocaleDateString()
                : "—",
            },
            {
              label: "Season End",
              value: league.seasonEnd
                ? new Date(league.seasonEnd).toLocaleDateString()
                : "—",
            },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                background: "var(--charcoal)",
                border: "1px solid var(--grey)",
                padding: "1.5rem",
                cursor: stat.clickable ? "pointer" : "default",
                transition: "all 0.15s",
              }}
              onClick={stat.onClick}
              onMouseEnter={(e) => {
                if (stat.clickable) {
                  e.currentTarget.style.borderColor = "var(--green)";
                }
              }}
              onMouseLeave={(e) => {
                if (stat.clickable) {
                  e.currentTarget.style.borderColor = "var(--grey)";
                }
              }}
            >
              <div
                style={{
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "var(--white-muted)",
                  marginBottom: "0.5rem",
                }}
              >
                {stat.label}
              </div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "2rem",
                  color: "var(--green)",
                }}
              >
                {stat.value}
                {/* Show max count for teams (e.g., "5/10") */}
                {stat.max && (
                  <span
                    style={{ fontSize: "1rem", color: "var(--white-muted)" }}
                  >
                    /{stat.max}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ============ League standings ============ */}
        {teams.length > 0 && (
          <div
            style={{
              background: "var(--charcoal)",
              border: "1px solid var(--grey)",
              marginBottom: "3rem",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "1.25rem 1.5rem",
                borderBottom: "1px solid var(--grey)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.75rem",
              }}
            >
              <h2
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1.25rem",
                  letterSpacing: "0.05em",
                  margin: 0,
                }}
              >
                STANDINGS
              </h2>
              <span
                style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}
              >
                Ranked by points, then goal difference, then goals scored. Points:
                3 per win, 1 per draw. Only completed games count.
              </span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "0.875rem",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid var(--grey)",
                      color: "var(--white-muted)",
                      textAlign: "left",
                    }}
                  >
                    <th style={{ padding: "0.75rem 1rem", width: "3rem" }}>#</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Team</th>
                    <th style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                      GP
                    </th>
                    <th style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                      W
                    </th>
                    <th style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                      D
                    </th>
                    <th style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                      L
                    </th>
                    <th style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                      GF
                    </th>
                    <th style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                      GA
                    </th>
                    <th style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                      GD
                    </th>
                    <th
                      style={{
                        padding: "0.75rem 1rem",
                        textAlign: "center",
                        color: "var(--green)",
                      }}
                    >
                      Pts
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leagueStandings.length === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        style={{
                          padding: "2rem 1.5rem",
                          textAlign: "center",
                          color: "var(--white-muted)",
                        }}
                      >
                        No completed games yet — standings update when games are
                        marked complete.
                      </td>
                    </tr>
                  ) : (
                    leagueStandings.map((row) => (
                      <tr
                        key={row.team._id}
                        style={{
                          borderBottom: "1px solid var(--grey)",
                          cursor: "pointer",
                        }}
                        onClick={() =>
                          navigate(
                            `/dashboard/league/${leagueId}/team/${row.team._id}`,
                          )
                        }
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background = "var(--slate)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background = "transparent")
                        }
                      >
                        <td
                          style={{
                            padding: "0.85rem 1rem",
                            fontFamily: "'Bebas Neue', sans-serif",
                            color: "var(--green)",
                          }}
                        >
                          {row.rank}
                        </td>
                        <td style={{ padding: "0.85rem 1rem", fontWeight: 600 }}>
                          {row.team.name}
                        </td>
                        <td style={{ padding: "0.85rem 0.5rem", textAlign: "center" }}>
                          {row.played}
                        </td>
                        <td style={{ padding: "0.85rem 0.5rem", textAlign: "center" }}>
                          {row.wins}
                        </td>
                        <td style={{ padding: "0.85rem 0.5rem", textAlign: "center" }}>
                          {row.ties}
                        </td>
                        <td style={{ padding: "0.85rem 0.5rem", textAlign: "center" }}>
                          {row.losses}
                        </td>
                        <td style={{ padding: "0.85rem 0.5rem", textAlign: "center" }}>
                          {row.goalsFor}
                        </td>
                        <td style={{ padding: "0.85rem 0.5rem", textAlign: "center" }}>
                          {row.goalsAgainst}
                        </td>
                        <td style={{ padding: "0.85rem 0.5rem", textAlign: "center" }}>
                          {row.goalDifference > 0 ? "+" : ""}
                          {row.goalDifference}
                        </td>
                        <td
                          style={{
                            padding: "0.85rem 1rem",
                            textAlign: "center",
                            fontFamily: "'Bebas Neue', sans-serif",
                            color: "var(--green)",
                          }}
                        >
                          {row.points}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============ Teams List Section ============ */}
        <div
          style={{
            background: "var(--charcoal)",
            border: "1px solid var(--grey)",
          }}
        >
          {/* Section header */}
          <div
            style={{
              padding: "1.25rem 1.5rem",
              borderBottom: "1px solid var(--grey)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.25rem",
                letterSpacing: "0.05em",
              }}
            >
              TEAMS
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
              {teams.length} {teams.length === 1 ? "team" : "teams"}
            </span>
          </div>

          {/* Conditional rendering: empty state or team list */}
          {teams.length === 0 ? (
            <div
              style={{
                padding: "4rem 2rem",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "4rem",
                  color: "var(--green)",
                  opacity: 0.2,
                  marginBottom: "1rem",
                }}
              >
                00
              </div>
              <p
                style={{ color: "var(--white-muted)", marginBottom: "1.5rem" }}
              >
                No teams in this league yet.
              </p>

              {isAdmin && (
                <button
                  className="primary"
                  onClick={() => setShowCreateTeam(true)}
                >
                  Create First Team
                </button>
              )}
            </div>
          ) : (
            // Team list - each row is clickable to navigate to team detail
            <div>
              {teams.map((team, index) => (
                <div
                  key={team._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "1.25rem 1.5rem",
                    borderBottom:
                      index < teams.length - 1
                        ? "1px solid var(--grey)"
                        : "none",
                    cursor: "pointer",
                    transition: "background 0.15s",
                  }}
                  onClick={() =>
                    navigate(`/dashboard/league/${leagueId}/team/${team._id}`)
                  }
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--slate)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  {/* Team info: avatar, name, player count */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
                    {/* Team avatar - shows first letter of team name */}
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        background: "var(--slate)",
                        border: "1px solid var(--grey)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "1.25rem",
                        color: "var(--green)",
                      }}
                    >
                      {team.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, marginBottom: "0.25rem" }}>
                        {team.name}
                      </div>
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--white-muted)",
                        }}
                      >
                        {team.players?.length || 0} players
                      </div>
                    </div>
                  </div>

                  {/* Right side: coach name and arrow indicator */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
                    {team.coach && (
                      <span
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--white-dim)",
                        }}
                      >
                        Coach: {team.coach}
                      </span>
                    )}
                    <span
                      style={{
                        color: "var(--white-muted)",
                        fontSize: "1.25rem",
                      }}
                    >
                      →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ============ CREATE TEAM MODAL ============ */}
      {isAdmin && showCreateTeam && (
        <CreateLeagueModal onClose={() => setShowCreateTeam(false)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "1.5rem",
              }}
            >
              CREATE <span style={{ color: "var(--green)" }}>TEAM</span>
            </h2>

            <form onSubmit={handleCreateTeam}>
              {/* Team name input */}
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={labelStyle}>Team Name</label>
                <input
                  type="text"
                  placeholder="Enter team name"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  style={{ width: "100%" }}
                  autoFocus
                />
              </div>

              {/* Form action buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowCreateTeam(false)}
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
                  Create Team
                </button>
              </div>
            </form>
          </div>
        </CreateLeagueModal>
      )}

      {/* ============ SETTINGS MENU MODAL ============ */}
      {/* Shows list of available actions for the league */}
      {isAdmin && showConfig && (
        <CreateLeagueModal onClose={() => setShowConfig(false)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "1.5rem",
              }}
            >
              LEAGUE <span style={{ color: "var(--green)" }}>SETTINGS</span>
            </h2>

            {/* Settings menu buttons */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              {/* Edit League Info button */}
              <button
                className="outline"
                style={{
                  padding: "1rem 1.5rem",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                }}
                onClick={() => {
                  setShowConfig(false); // Close settings menu
                  setShowEditLeague(true); // Open edit form
                }}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="edit" size={20} color="var(--green)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Edit League Info
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Change name, sport type, dates, and team limits
                  </div>
                </div>
              </button>

              {/* Add Team button */}
              <button
                className="outline"
                style={{
                  padding: "1rem 1.5rem",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                }}
                onClick={() => {
                  setShowConfig(false);
                  setShowCreateTeam(true);
                }}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="users" size={20} color="var(--green)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Add Team
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Create a new team in this league
                  </div>
                </div>
              </button>

              {/* View Schedule button - only shown if schedule exists */}
              {games.length > 0 && (
                <button
                  className="outline"
                  style={{
                    padding: "1rem 1.5rem",
                    textAlign: "left",
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                  }}
                  onClick={() => {
                    setShowConfig(false);
                    navigate(`/dashboard/league/${leagueId}/schedule`);
                  }}
                >
                  <div
                    style={{
                      width: "24px",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="calendar" size={20} color="var(--green)" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                      View Schedule
                    </div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--white-muted)",
                        textTransform: "none",
                        letterSpacing: "normal",
                      }}
                    >
                      View and manage the game schedule
                    </div>
                  </div>
                </button>
              )}

              {/* Generate Schedule button */}
              <button
                className="outline"
                style={{
                  padding: "1rem 1.5rem",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                }}
                onClick={handleGenerateSchedule}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="calendar" size={20} color="var(--green)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    {games.length > 0
                      ? "Regenerate Schedule"
                      : "Generate Schedule"}
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    {games.length > 0
                      ? "Create a new schedule (replaces existing)"
                      : "Auto-generate game schedules for all teams"}
                  </div>
                </div>
              </button>

              {/* Invite Coach button */}
              <button
                className="outline"
                style={{
                  padding: "1rem 1.5rem",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                }}
                onClick={() => {
                  setShowConfig(false);
                  setShowInviteCoach(true);
                }}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="users" size={20} color="var(--green)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Invite Coach
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Send an invite to add a coach to this league
                  </div>
                </div>
              </button>

              {/* Announcements button */}
              <button
                className="outline"
                style={{
                  padding: "1rem 1.5rem",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                }}
                onClick={() => toast.info("Announcements coming soon")}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="megaphone" size={20} color="var(--green)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Announcements
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Send updates to all teams
                  </div>
                </div>
              </button>

              {/* Delete League button - styled in red for danger action */}
              <button
                className="outline"
                style={{
                  padding: "1rem 1.5rem",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  borderColor: "rgba(239, 68, 68, 0.3)",
                  color: "#ef4444",
                  marginTop: "0.5rem",
                }}
                onClick={() => {
                  setShowConfig(false);
                  handleDeleteLeague();
                }}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="trash" size={20} color="#ef4444" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Delete League
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Permanently remove this league and all teams
                  </div>
                </div>
              </button>
            </div>

            {/* Close button */}
            <div
              style={{
                marginTop: "1.5rem",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                type="button"
                onClick={() => setShowConfig(false)}
                className="outline"
                style={{ padding: "0.75rem 1.5rem" }}
              >
                Close
              </button>
            </div>
          </div>
        </CreateLeagueModal>
      )}

      {/* ============ EDIT LEAGUE MODAL ============ */}
      {/* Form for editing league details */}
      {isAdmin && showEditLeague && (
        <CreateLeagueModal onClose={() => setShowEditLeague(false)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "1.5rem",
              }}
            >
              EDIT <span style={{ color: "var(--green)" }}>LEAGUE</span>
            </h2>

            <form onSubmit={handleUpdateLeague}>
              <div style={{ marginBottom: "1rem" }}>
                <label style={labelStyle}>League Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={labelStyle}>Sport Type</label>
                <select
                  value={editForm.sportType}
                  onChange={(e) =>
                    setEditForm({ ...editForm, sportType: e.target.value })
                  }
                  style={{ width: "100%" }}
                >
                  <option value="">Select sport</option>
                  <option value="Soccer">Soccer</option>
                  <option value="Volleyball">Volleyball</option>
                  <option value="Football">Football</option>
                  <option value="Basketball">Basketball</option>
                  <option value="Baseball">Baseball</option>
                  <option value="Hockey">Hockey</option>
                </select>
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={labelStyle}>Max Teams</label>
                <input
                  type="number"
                  value={editForm.maxTeamCount}
                  onChange={(e) =>
                    setEditForm({ ...editForm, maxTeamCount: e.target.value })
                  }
                  style={{ width: "100%" }}
                  min="2"
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1.5rem",
                }}
              >
                <div>
                  <label style={labelStyle}>Season Start</label>
                  <input
                    type="date"
                    value={editForm.seasonStart}
                    onChange={(e) =>
                      setEditForm({ ...editForm, seasonStart: e.target.value })
                    }
                    style={{ width: "100%" }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Season End</label>
                  <input
                    type="date"
                    value={editForm.seasonEnd}
                    onChange={(e) =>
                      setEditForm({ ...editForm, seasonEnd: e.target.value })
                    }
                    style={{ width: "100%" }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowEditLeague(false)}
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
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </CreateLeagueModal>
      )}

      {/* ============ INVITE COACH MODAL ============ */}
      {isAdmin && showInviteCoach && (
        <CreateLeagueModal onClose={() => setShowInviteCoach(false)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "0.5rem",
              }}
            >
              INVITE <span style={{ color: "var(--green)" }}>COACH</span>
            </h2>
            <p
              style={{
                color: "var(--white-muted)",
                fontSize: "0.85rem",
                marginBottom: "1.5rem",
              }}
            >
              Send an invite link to add a coach to this league. The coach must
              have a LeagueHub account with the same email.
            </p>

            <form onSubmit={handleInviteCoach}>
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={labelStyle}>Coach Email</label>
                <input
                  type="email"
                  placeholder="coach@example.com"
                  value={coachInviteEmail}
                  onChange={(e) => setCoachInviteEmail(e.target.value)}
                  style={{ width: "100%" }}
                  autoFocus
                  required
                />
              </div>

              <div
                style={{
                  padding: "1rem",
                  background: "rgba(59, 130, 246, 0.08)",
                  border: "1px solid rgba(59, 130, 246, 0.2)",
                  marginBottom: "1.5rem",
                  fontSize: "0.8rem",
                  color: "var(--white-dim)",
                }}
              >
                The coach will receive a link to join this league. Once they
                accept, they can manage teams, rosters, and attendance.
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowInviteCoach(false)}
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
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </CreateLeagueModal>
      )}
    </div>
  );
};

export default LeagueDetailPage;
