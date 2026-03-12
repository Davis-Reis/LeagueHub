/**
 * LeaguePreviewPage.jsx
 * 
 * Public-facing page for viewing league details.
 * Allows users to browse league information including:
 * - League name, sport type, and season dates
 * - Total team and player counts
 * - List of all teams with expandable roster views
 * - Coach and player information for each team
 * 
 * This is a read-only view accessible to all authenticated users.
 * Route: /leagues/:leagueId
 */

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "../../components/Navbar";
import { useLeagueStore } from "../../stores/league.store";
import { useTeamStore } from "../../stores/team.store";
import { useShallow } from "zustand/react/shallow";

/**
 * LeaguePreviewPage component
 * Fetches and displays league data with expandable team rosters
 */
const LeaguePreviewPage = () => {
  const { leagueId } = useParams();
  const navigate = useNavigate();
  const [league, setLeague] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedTeam, setExpandedTeam] = useState(null);

  const { getLeagueById } = useLeagueStore();

  const { teams, getLeagueTeams } = useTeamStore(
    useShallow((state) => ({
      teams: state.teams,
      getLeagueTeams: state.getLeagueTeams,
    }))
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const leagueData = await getLeagueById(leagueId);
        setLeague(leagueData);
        await getLeagueTeams(leagueId);
      } catch (error) {
        toast.error("Failed to load league");
        navigate("/leagues");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [leagueId]);

  const toggleTeam = (teamId) => {
    setExpandedTeam(expandedTeam === teamId ? null : teamId);
  };

  const totalPlayers = teams.reduce((acc, t) => acc + (t.players?.length || 0), 0);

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

  if (!league) {
    return null;
  }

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
        {/* Back Button */}
        <div style={{ marginBottom: "2rem" }}>
          <button
            style={backButtonStyle}
            onClick={() => navigate("/leagues")}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--green)";
              e.currentTarget.style.color = "var(--green)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--grey)";
              e.currentTarget.style.color = "var(--white-dim)";
            }}
          >
            ← Back to Leagues
          </button>
        </div>

        {/* Hero Section */}
        <div
          style={{
            background: "var(--charcoal)",
            border: "1px solid var(--grey)",
            padding: "3rem",
            marginBottom: "2rem",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "-20px",
              right: "-20px",
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "12rem",
              color: "var(--green)",
              opacity: 0.05,
              lineHeight: 1,
              pointerEvents: "none",
            }}
          >
            {league.sportType?.charAt(0) || "L"}
          </div>

          <div style={{ position: "relative", zIndex: 1 }}>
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
                marginBottom: "1rem",
              }}
            >
              {league.sportType}
            </div>

            <h1
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "3.5rem",
                marginBottom: "1rem",
                lineHeight: 1,
              }}
            >
              {league.name}
            </h1>

            <div
              style={{
                display: "flex",
                gap: "3rem",
                marginTop: "2rem",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.7rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "var(--white-muted)",
                    marginBottom: "0.25rem",
                  }}
                >
                  Teams
                </div>
                <div
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "2rem",
                    color: "var(--green)",
                  }}
                >
                  {teams.length}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "0.7rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "var(--white-muted)",
                    marginBottom: "0.25rem",
                  }}
                >
                  Players
                </div>
                <div
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "2rem",
                    color: "var(--green)",
                  }}
                >
                  {totalPlayers}
                </div>
              </div>

              {league.seasonStart && (
                <div>
                  <div
                    style={{
                      fontSize: "0.7rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      color: "var(--white-muted)",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Season
                  </div>
                  <div style={{ fontSize: "1rem", color: "var(--white-dim)" }}>
                    {new Date(league.seasonStart).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                    {league.seasonEnd && (
                      <>
                        {" — "}
                        {new Date(league.seasonEnd).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Teams Section */}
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
            }}
          >
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.25rem",
                letterSpacing: "0.05em",
              }}
            >
              TEAMS & ROSTERS
            </h2>
          </div>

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
              <p style={{ color: "var(--white-muted)" }}>
                No teams have joined this league yet.
              </p>
            </div>
          ) : (
            <div>
              {teams.map((team, index) => (
                <div
                  key={team._id}
                  style={{
                    borderBottom: index < teams.length - 1 ? "1px solid var(--grey)" : "none",
                  }}
                >
                  {/* Team Header */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "1.25rem 1.5rem",
                      cursor: "pointer",
                      transition: "background 0.15s",
                    }}
                    onClick={() => toggleTeam(team._id)}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--slate)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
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
                        <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                          {team.name}
                        </div>
                        <div style={{ fontSize: "0.8rem", color: "var(--white-muted)" }}>
                          {team.players?.length || 0} players
                          {team.coach && ` • Coach: ${team.coach}`}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <span
                        style={{
                          color: "var(--white-muted)",
                          fontSize: "0.8rem",
                        }}
                      >
                        {expandedTeam === team._id ? "Hide roster" : "View roster"}
                      </span>
                      <span
                        style={{
                          color: "var(--green)",
                          fontSize: "1.25rem",
                          transform: expandedTeam === team._id ? "rotate(90deg)" : "none",
                          transition: "transform 0.2s",
                        }}
                      >
                        →
                      </span>
                    </div>
                  </div>

                  {/* Expanded Roster */}
                  {expandedTeam === team._id && (
                    <div
                      style={{
                        background: "var(--black)",
                        borderTop: "1px solid var(--grey)",
                      }}
                    >
                      {team.coach && (
                        <div
                          style={{
                            padding: "1rem 1.5rem",
                            borderBottom: "1px solid var(--grey)",
                            display: "flex",
                            alignItems: "center",
                            gap: "1rem",
                          }}
                        >
                          <div
                            style={{
                              width: "36px",
                              height: "36px",
                              background: "rgba(0, 255, 135, 0.1)",
                              border: "1px solid rgba(0, 255, 135, 0.3)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.75rem",
                              color: "var(--green)",
                            }}
                          >
                            HC
                          </div>
                          <div>
                            <div style={{ fontWeight: 500 }}>{team.coach}</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
                              Head Coach
                            </div>
                          </div>
                        </div>
                      )}

                      {team.players?.length > 0 ? (
                        <div style={{ padding: "1rem 1.5rem" }}>
                          <div
                            style={{
                              fontSize: "0.7rem",
                              textTransform: "uppercase",
                              letterSpacing: "0.1em",
                              color: "var(--white-muted)",
                              marginBottom: "1rem",
                            }}
                          >
                            Players
                          </div>
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                              gap: "0.75rem",
                            }}
                          >
                            {team.players.map((player) => (
                              <div
                                key={player._id}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.75rem",
                                  padding: "0.75rem",
                                  background: "var(--charcoal)",
                                  border: "1px solid var(--grey)",
                                }}
                              >
                                <div
                                  style={{
                                    fontFamily: "'Bebas Neue', sans-serif",
                                    fontSize: "1.25rem",
                                    color: "var(--green)",
                                    minWidth: "32px",
                                  }}
                                >
                                  #{player.jerseyNumber}
                                </div>
                                <div style={{ fontWeight: 500, fontSize: "0.9rem" }}>
                                  {player.name}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            padding: "2rem 1.5rem",
                            textAlign: "center",
                            color: "var(--white-muted)",
                            fontSize: "0.875rem",
                          }}
                        >
                          No players on this team yet.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaguePreviewPage;
