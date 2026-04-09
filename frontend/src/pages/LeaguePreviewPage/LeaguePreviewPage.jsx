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
 * Read-only view; league info is public. Standings use a public API so
 * spectators can see the table without logging in.
 * Route: /leagues/:leagueId
 */

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "../../components/Navbar";
import { useLeagueStore } from "../../stores/league.store";
import {
  getLeagueStandingsPublicRequest,
  getGamesByLeagueIdPublicRequest,
} from "../../apis/game.api";
import { getLeagueTeamsPublicRequest } from "../../apis/team.api";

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
  const [publicStandings, setPublicStandings] = useState([]);
  const [previewTeams, setPreviewTeams] = useState([]);
  const [previewGames, setPreviewGames] = useState([]);

  const { getLeagueById } = useLeagueStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const leagueData = await getLeagueById(leagueId);
        setLeague(leagueData);

        const [stRes, teamsRes, gamesRes] = await Promise.allSettled([
          getLeagueStandingsPublicRequest(leagueId),
          getLeagueTeamsPublicRequest(leagueId),
          getGamesByLeagueIdPublicRequest(leagueId),
        ]);

        if (stRes.status === "fulfilled") {
          setPublicStandings(stRes.value.data.standings || []);
        } else {
          setPublicStandings([]);
        }

        if (teamsRes.status === "fulfilled") {
          setPreviewTeams(teamsRes.value.data.teams || []);
        } else {
          setPreviewTeams([]);
        }

        if (gamesRes.status === "fulfilled") {
          setPreviewGames(gamesRes.value.data.games || []);
        } else {
          setPreviewGames([]);
        }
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

  const totalPlayers = previewTeams.reduce(
    (acc, t) => acc + (t.players?.length || 0),
    0,
  );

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
                  {previewTeams.length}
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
                  Games
                </div>
                <div
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "2rem",
                    color: "var(--green)",
                  }}
                >
                  {previewGames.filter((g) => !g.isByeMatch).length}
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

        {/* Standings — public API, visible even when other sections need login */}
        {publicStandings.length > 0 && (
          <div
            style={{
              background: "var(--charcoal)",
              border: "1px solid var(--grey)",
              marginBottom: "2rem",
              overflow: "hidden",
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
                  margin: 0,
                  marginBottom: "0.5rem",
                }}
              >
                LEAGUE <span style={{ color: "var(--green)" }}>STANDINGS</span>
              </h2>
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "var(--white-muted)",
                  margin: 0,
                }}
              >
                Points: 3 win, 1 draw. Sorted by points, then goal difference,
                then goals scored. Completed games only.
              </p>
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
                  {publicStandings.map((row) => (
                    <tr
                      key={row.team._id}
                      style={{ borderBottom: "1px solid var(--grey)" }}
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Upcoming Games Section */}
        {previewGames.length > 0 && (
          <div
            style={{
              background: "var(--charcoal)",
              border: "1px solid var(--grey)",
              marginBottom: "2rem",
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
                UPCOMING <span style={{ color: "var(--green)" }}>GAMES</span>
              </h2>
              <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
                {previewGames.filter((g) => g.status === "scheduled" && !g.isByeMatch).length} scheduled
              </span>
            </div>

            <div>
              {/* Filter to upcoming games only */}
              {previewGames
                .filter((g) => g.status === "scheduled" && !g.isByeMatch)
                .slice(0, 5)
                .map((game, idx, arr) => (
                  <div
                    key={game._id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "1rem 1.5rem",
                      borderBottom: idx < arr.length - 1 ? "1px solid var(--grey)" : "none",
                    }}
                  >
                    {/* Week Badge */}
                    <div
                      style={{
                        padding: "0.25rem 0.75rem",
                        background: "var(--slate)",
                        border: "1px solid var(--grey)",
                        marginRight: "1.5rem",
                        minWidth: "80px",
                        textAlign: "center",
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: "0.75rem",
                          color: "var(--white-muted)",
                        }}
                      >
                        WEEK
                      </div>
                      <div
                        style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: "1.25rem",
                          color: "var(--green)",
                        }}
                      >
                        {game.week}
                      </div>
                    </div>

                    {/* Home Team */}
                    <div
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                      }}
                    >
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          background: "var(--slate)",
                          border: "1px solid var(--grey)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "'Bebas Neue', sans-serif",
                          color: "var(--green)",
                        }}
                      >
                        {(game.homeTeam?.name || "H").charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 500 }}>
                        {game.homeTeam?.name || "Home Team"}
                      </span>
                    </div>

                    {/* VS */}
                    <div
                      style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "1rem",
                        color: "var(--white-muted)",
                        padding: "0 1.5rem",
                      }}
                    >
                      VS
                    </div>

                    {/* Away Team */}
                    <div
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: "0.75rem",
                      }}
                    >
                      <span style={{ fontWeight: 500 }}>
                        {game.awayTeam?.name || "Away Team"}
                      </span>
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          background: "var(--slate)",
                          border: "1px solid var(--grey)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "'Bebas Neue', sans-serif",
                          color: "var(--green)",
                        }}
                      >
                        {(game.awayTeam?.name || "A").charAt(0).toUpperCase()}
                      </div>
                    </div>

                    {/* Date */}
                    <div
                      style={{
                        marginLeft: "1.5rem",
                        textAlign: "right",
                        minWidth: "80px",
                      }}
                    >
                      {game.gameDate ? (
                        <>
                          <div style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                            {new Date(game.gameDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
                            {new Date(game.gameDate).toLocaleDateString("en-US", {
                              weekday: "short",
                            })}
                          </div>
                        </>
                      ) : (
                        <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
                          TBD
                        </span>
                      )}
                    </div>
                  </div>
                ))}

              {/* Show completed games count if any */}
              {previewGames.filter((g) => g.status === "completed").length > 0 && (
                <div
                  style={{
                    padding: "1rem 1.5rem",
                    borderTop: "1px solid var(--grey)",
                    textAlign: "center",
                    fontSize: "0.875rem",
                    color: "var(--white-muted)",
                  }}
                >
                  {previewGames.filter((g) => g.status === "completed").length} game(s) completed
                </div>
              )}

              {/* Empty state for no upcoming games */}
              {previewGames.filter((g) => g.status === "scheduled" && !g.isByeMatch).length === 0 && (
                <div
                  style={{
                    padding: "2rem 1.5rem",
                    textAlign: "center",
                    color: "var(--white-muted)",
                    fontSize: "0.875rem",
                  }}
                >
                  All scheduled games have been completed.
                </div>
              )}
            </div>
          </div>
        )}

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

          {previewTeams.length === 0 ? (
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
              {previewTeams.map((team, index) => (
                <div
                  key={team._id}
                  style={{
                    borderBottom:
                      index < previewTeams.length - 1
                        ? "1px solid var(--grey)"
                        : "none",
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
