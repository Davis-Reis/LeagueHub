import Navbar from "../../components/Navbar";
import CreateLeagueModal from "../../components/Dashboard/CreateLeagueModal";
import LeagueForm from "../../components/Dashboard/LeagueForm";
import DashboardLeaguesTable from "../../components/Dashboard/DashboardLeaguesTable";
import { useLeagueStore } from "../../stores/league.store";
import { useAuthStore } from "../../stores/auth.store";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { useNavigate } from "react-router-dom";
import { useTeamStore } from "../../stores/team.store";
import DashboardTeamsTable from "../../components/Dashboard/DashboardTeamsTable";

const roleBadgeStyle = (type) => ({
  display: "inline-block",
  padding: "0.3rem 0.8rem",
  fontSize: "0.7rem",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  fontWeight: 600,
  background:
    type === "admin"
      ? "rgba(0,255,135,0.15)"
      : type === "coach"
        ? "rgba(59,130,246,0.15)"
        : "rgba(168,85,247,0.15)",
  color:
    type === "admin"
      ? "var(--green)"
      : type === "coach"
        ? "#3b82f6"
        : "#a855f7",
  border: `1px solid ${
    type === "admin"
      ? "rgba(0,255,135,0.3)"
      : type === "coach"
        ? "rgba(59,130,246,0.3)"
        : "rgba(168,85,247,0.3)"
  }`,
});

const sectionTitleStyle = {
  fontFamily: "'Bebas Neue', sans-serif",
  fontSize: "3rem",
};

const DashboardPage = () => {
  const [showModal, setShowModal] = useState(false);
  const [coachLeagues, setCoachLeagues] = useState([]);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const { leagues, deleteLeague, createLeague, getAdminLeagues, getMyLeagues } =
    useLeagueStore(
      useShallow((state) => ({
        leagues: state.leagues,
        deleteLeague: state.deleteLeague,
        createLeague: state.createLeague,
        getAdminLeagues: state.getAdminLeagues,
        getMyLeagues: state.getMyLeagues,
      })),
    );

  const { myTeams, getMyTeams, leaveTeam } = useTeamStore();

  const isAdmin = user?.accountType === "admin";
  const isCoach = user?.accountType === "coach";
  const isPlayer = user?.accountType === "player";

  useEffect(() => {
    if (!user?._id) return;

    if (isAdmin) {
      getAdminLeagues(user._id);
    }

    if (isCoach || isAdmin) {
      getMyLeagues("coach").then((data) => setCoachLeagues(data || []));
    }

    getMyTeams();
  }, [user?._id]);

  const handleDelete = async (league) => {
    if (confirm(`Are you sure you want to delete ${league.name}?`)) {
      try {
        const result = await deleteLeague(league._id);
        toast.success(result.message);
      } catch (error) {
        toast.error(error.message);
      }
    }
  };

  const handleLeagueSubmit = async (leagueData) => {
    try {
      await createLeague(leagueData);
      toast.success("League created successfully!");
      setShowModal(false);
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    }
  };

  const handleLeaveTeam = async (team) => {
    if (confirm(`Are you sure you want to leave ${team.name}?`)) {
      try {
        await leaveTeam(team._id);
        toast.success("You left the team successfully.");
      } catch (error) {
        toast.error(error.message || "Failed to leave team.");
      }
    }
  };

  const dashboardTitle = isAdmin
    ? "ADMIN DASHBOARD"
    : isCoach
      ? "COACH DASHBOARD"
      : "PLAYER DASHBOARD";

  const dashboardSubtitle = isAdmin
    ? "Manage your leagues, teams, and schedules"
    : isCoach
      ? "Manage your teams, rosters, and attendance"
      : "View your teams, stats, and schedules";

  return (
    <div style={{ minHeight: "100vh", background: "var(--black)" }}>
      <Navbar />

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "3rem 4rem",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "3rem",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                marginBottom: "0.5rem",
              }}
            >
              <span
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.2em",
                  color: "var(--white-muted)",
                }}
              >
                Welcome back, {user?.firstName}
              </span>
              <span style={roleBadgeStyle(user?.accountType)}>
                {user?.accountType}
              </span>
            </div>
            <h1 style={sectionTitleStyle}>
              {dashboardTitle.split(" ")[0]}{" "}
              <span style={{ color: "var(--green)" }}>
                {dashboardTitle.split(" ").slice(1).join(" ")}
              </span>
            </h1>
            <p style={{ color: "var(--white-dim)", marginTop: "0.25rem" }}>
              {dashboardSubtitle}
            </p>
            {isPlayer && (
              <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
                <button
                  className="primary"
                  onClick={() => navigate("/player-search")}
                >
                  Search Players
                </button>
                <button
                  className="outline"
                  onClick={() => navigate("/announcements")}
                >
                  View Announcements
                </button>
              </div>
            )}
          </div>

          {isAdmin && (
            <button
              className="primary"
              onClick={() => setShowModal(true)}
              style={{ padding: "0.875rem 1.5rem" }}
            >
              + Create League
            </button>
          )}
        </div>

        {/* ===== ADMIN: Your Leagues Section ===== */}
        {isAdmin && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "1.5rem",
                marginBottom: "3rem",
              }}
            >
              {[
                { label: "Total Leagues", value: leagues.length },
                {
                  label: "Total Teams",
                  value: leagues.reduce(
                    (acc, l) => acc + (l.currentTeamCount || 0),
                    0,
                  ),
                },
                {
                  label: "Active Seasons",
                  value:
                    leagues.filter((l) => l.status === "active").length ||
                    leagues.length,
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  style={{
                    background: "var(--charcoal)",
                    border: "1px solid var(--grey)",
                    padding: "1.5rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.75rem",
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
                      fontSize: "2.5rem",
                      color: "var(--green)",
                    }}
                  >
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                background: "var(--charcoal)",
                border: "1px solid var(--grey)",
                marginBottom: "3rem",
              }}
            >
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
                  YOUR LEAGUES
                </h2>
                <span
                  style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}
                >
                  {leagues.length} {leagues.length === 1 ? "league" : "leagues"}
                </span>
              </div>

              {leagues.length === 0 ? (
                <div style={{ padding: "4rem 2rem", textAlign: "center" }}>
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
                    style={{
                      color: "var(--white-muted)",
                      marginBottom: "1.5rem",
                    }}
                  >
                    You haven't created any leagues yet.
                  </p>
                  <button className="primary" onClick={() => setShowModal(true)}>
                    Create Your First League
                  </button>
                </div>
              ) : (
                <div style={{ padding: "0.5rem" }}>
                  <DashboardLeaguesTable
                    leagues={leagues}
                    onDelete={handleDelete}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {showModal && isAdmin && (
          <CreateLeagueModal onClose={() => setShowModal(false)}>
            <LeagueForm
              onSubmit={handleLeagueSubmit}
              onClose={() => setShowModal(false)}
            />
          </CreateLeagueModal>
        )}

        {/* ===== COACH: Coaching Leagues Section ===== */}
        {(isCoach || (isAdmin && coachLeagues.length > 0)) && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "1.5rem",
              }}
            >
              <div>
                <h1 style={sectionTitleStyle}>
                  COACHING{" "}
                  <span style={{ color: "var(--green)" }}>LEAGUES</span>
                </h1>
                <p style={{ color: "var(--white-muted)", fontSize: "0.85rem" }}>
                  Leagues you are assigned to as a coach
                </p>
              </div>
            </div>

            <div
              style={{
                background: "var(--charcoal)",
                border: "1px solid var(--grey)",
                marginBottom: "3rem",
              }}
            >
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
                  MY COACHING ASSIGNMENTS
                </h2>
                <span
                  style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}
                >
                  {coachLeagues.length}{" "}
                  {coachLeagues.length === 1 ? "league" : "leagues"}
                </span>
              </div>

              {coachLeagues.length === 0 ? (
                <div style={{ padding: "4rem 2rem", textAlign: "center" }}>
                  <div
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "4rem",
                      color: "#3b82f6",
                      opacity: 0.2,
                      marginBottom: "1rem",
                    }}
                  >
                    00
                  </div>
                  <p
                    style={{
                      color: "var(--white-muted)",
                      marginBottom: "1.5rem",
                    }}
                  >
                    You haven't been assigned to any leagues yet.
                  </p>
                  <p style={{ color: "var(--white-muted)", fontSize: "0.85rem" }}>
                    Ask a league admin to invite you as a coach.
                  </p>
                </div>
              ) : (
                <div style={{ padding: "0.5rem" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        {["League", "Sport", "Role", ""].map((h) => (
                          <th
                            key={h}
                            style={{
                              textAlign: "left",
                              padding: "1rem 1.25rem",
                              fontSize: "0.7rem",
                              textTransform: "uppercase",
                              letterSpacing: "0.1em",
                              color: "var(--white-muted)",
                              borderBottom: "1px solid var(--grey)",
                              fontWeight: 500,
                            }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {coachLeagues.map((league) => (
                        <tr
                          key={league._id}
                          style={{
                            cursor: "pointer",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background = "var(--slate)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.background = "transparent")
                          }
                          onClick={() =>
                            navigate(`/dashboard/league/${league._id}`)
                          }
                        >
                          <td
                            style={{
                              padding: "1rem 1.25rem",
                              borderBottom: "1px solid var(--grey)",
                              fontWeight: 500,
                            }}
                          >
                            {league.name}
                          </td>
                          <td
                            style={{
                              padding: "1rem 1.25rem",
                              borderBottom: "1px solid var(--grey)",
                              color: "var(--white-muted)",
                            }}
                          >
                            {league.sportType}
                          </td>
                          <td
                            style={{
                              padding: "1rem 1.25rem",
                              borderBottom: "1px solid var(--grey)",
                            }}
                          >
                            <span style={roleBadgeStyle("coach")}>Coach</span>
                          </td>
                          <td
                            style={{
                              padding: "1rem 1.25rem",
                              borderBottom: "1px solid var(--grey)",
                              textAlign: "right",
                            }}
                          >
                            <button
                              className="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/dashboard/league/${league._id}`);
                              }}
                              style={{
                                padding: "0.4rem 1rem",
                                fontSize: "0.75rem",
                              }}
                            >
                              Manage →
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* ===== ALL ROLES: Your Teams Section ===== */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "1.5rem",
          }}
        >
          <div>
            <h1 style={sectionTitleStyle}>
              YOUR <span style={{ color: "var(--green)" }}>TEAMS</span>
            </h1>
            <p style={{ color: "var(--white-muted)", fontSize: "0.85rem" }}>
              {isPlayer
                ? "Teams you've joined as a player"
                : isCoach
                  ? "Teams you're assigned to as a coach"
                  : "Teams you're associated with"}
            </p>
          </div>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button
              className="outline"
              onClick={() => navigate("/player-search")}
            >
              Search Players
            </button>
          </div>
        </div>

        <div
          style={{
            background: "var(--charcoal)",
            border: "1px solid var(--grey)",
          }}
        >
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
              MY TEAMS
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
              {myTeams.length} {myTeams.length === 1 ? "team" : "teams"}
            </span>
          </div>

          {myTeams.length === 0 ? (
            <div style={{ padding: "4rem 2rem", textAlign: "center" }}>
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
                style={{
                  color: "var(--white-muted)",
                  marginBottom: "1.5rem",
                }}
              >
                {isPlayer
                  ? "You haven't joined any teams yet. Ask your coach or admin for an invite."
                  : "You aren't on any team yet."}
              </p>
              <button className="primary" onClick={() => navigate("/leagues")}>
                Browse Leagues
              </button>
            </div>
          ) : (
            <div style={{ padding: "0.5rem" }}>
              <DashboardTeamsTable
                teams={myTeams}
                onLeaveTeam={handleLeaveTeam}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
