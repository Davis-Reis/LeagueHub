/**
 * GameSchedule.jsx
 *
 * Displays the complete game schedule for a league.
 * Features:
 * - Week-by-week view of all games
 * - Visual differentiation for completed vs scheduled games
 * - Bye week indicators
 * - Score entry for completed games
 *
 * Route: /dashboard/league/:leagueId/schedule
 */

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";
import Navbar from "../../components/Navbar";
import { useGameStore } from "../../stores/game.store";
import { useLeagueStore } from "../../stores/league.store";

/**
 * Icon component for SVG icons
 */
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    calendar: (
      <path d="M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18" />
    ),
    clock: <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2" />,
    check: <path d="M20 6L9 17l-5-5" />,
    mapPin: <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />,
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

const GameSchedule = () => {
  const { leagueId } = useParams();
  const navigate = useNavigate();

  // Local state
  const [league, setLeague] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [editingGame, setEditingGame] = useState(null);
  const [scoreForm, setScoreForm] = useState({ scoreHome: 0, scoreAway: 0 });

  // Store hooks
  const { games, getGamesByLeagueId, updateGameScore, isLoading } = useGameStore(
    useShallow((state) => ({
      games: state.games,
      getGamesByLeagueId: state.getGamesByLeagueId,
      updateGameScore: state.updateGameScore,
      isLoading: state.isLoading,
    }))
  );

  const { getLeagueById } = useLeagueStore();

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const leagueData = await getLeagueById(leagueId);
        setLeague(leagueData);
        await getGamesByLeagueId(leagueId);
      } catch (error) {
        toast.error("Failed to load schedule");
      }
    };

    if (leagueId) {
      fetchData();
    }
  }, [leagueId]);

  // Group games by week
  const gamesByWeek = games.reduce((acc, game) => {
    const week = game.week;
    if (!acc[week]) acc[week] = [];
    acc[week].push(game);
    return acc;
  }, {});

  const weeks = Object.keys(gamesByWeek).sort((a, b) => a - b);

  // Handle score submission
  const handleScoreSubmit = async (gameId) => {
    try {
      await updateGameScore(gameId, {
        ...scoreForm,
        status: "completed",
      });
      toast.success("Score updated!");
      setEditingGame(null);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "TBD";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  // Style definitions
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

  // Loading state
  if (isLoading && games.length === 0) {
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
          Loading schedule...
        </div>
      </div>
    );
  }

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
        {/* Navigation */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "2rem",
          }}
        >
          <button
            style={backButtonStyle}
            onClick={() => navigate(`/dashboard/league/${leagueId}`)}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--green)";
              e.currentTarget.style.color = "var(--green)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--grey)";
              e.currentTarget.style.color = "var(--white-dim)";
            }}
          >
            ← Back to League
          </button>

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
            <span
              style={{ color: "var(--white-muted)", cursor: "pointer" }}
              onClick={() => navigate(`/dashboard/league/${leagueId}`)}
            >
              {league?.name}
            </span>
            <span style={{ color: "var(--white-muted)" }}>/</span>
            <span style={{ color: "var(--green)" }}>Schedule</span>
          </div>
        </div>

        {/* Header */}
        <div style={{ marginBottom: "3rem" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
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
            <Icon name="calendar" size={14} color="var(--green)" />
            {games.filter((g) => !g.isByeMatch).length} Games
          </div>
          <h1
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "3rem",
              marginBottom: "0.5rem",
            }}
          >
            GAME <span style={{ color: "var(--green)" }}>SCHEDULE</span>
          </h1>
          <p style={{ color: "var(--white-dim)" }}>
            {league?.name} • {league?.sportType}
          </p>
        </div>

        {/* Schedule Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "1.5rem",
            marginBottom: "3rem",
          }}
        >
          {[
            { label: "Total Weeks", value: weeks.length },
            { label: "Games", value: games.filter((g) => !g.isByeMatch).length },
            {
              label: "Completed",
              value: games.filter((g) => g.status === "completed").length,
            },
            {
              label: "Upcoming",
              value: games.filter(
                (g) => g.status === "scheduled" && !g.isByeMatch
              ).length,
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
              </div>
            </div>
          ))}
        </div>

        {/* Week Filter Tabs */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            marginBottom: "2rem",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => setSelectedWeek(null)}
            style={{
              padding: "0.5rem 1rem",
              background:
                selectedWeek === null ? "var(--green)" : "transparent",
              border: `1px solid ${selectedWeek === null ? "var(--green)" : "var(--grey)"}`,
              color: selectedWeek === null ? "var(--black)" : "var(--white-dim)",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "0.875rem",
              transition: "all 0.15s",
            }}
          >
            All Weeks
          </button>
          {weeks.map((week) => (
            <button
              key={week}
              onClick={() => setSelectedWeek(parseInt(week))}
              style={{
                padding: "0.5rem 1rem",
                background:
                  selectedWeek === parseInt(week) ? "var(--green)" : "transparent",
                border: `1px solid ${selectedWeek === parseInt(week) ? "var(--green)" : "var(--grey)"}`,
                color:
                  selectedWeek === parseInt(week)
                    ? "var(--black)"
                    : "var(--white-dim)",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "0.875rem",
                transition: "all 0.15s",
              }}
            >
              Week {week}
            </button>
          ))}
        </div>

        {/* Empty State */}
        {games.length === 0 ? (
          <div
            style={{
              background: "var(--charcoal)",
              border: "1px solid var(--grey)",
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
            <p style={{ color: "var(--white-muted)", marginBottom: "1.5rem" }}>
              No games scheduled yet.
            </p>
            <button
              className="primary"
              onClick={() => navigate(`/dashboard/league/${leagueId}`)}
            >
              Generate Schedule
            </button>
          </div>
        ) : (
          /* Games List by Week */
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {weeks
              .filter((week) => selectedWeek === null || parseInt(week) === selectedWeek)
              .map((week) => (
                <div
                  key={week}
                  style={{
                    background: "var(--charcoal)",
                    border: "1px solid var(--grey)",
                  }}
                >
                  {/* Week Header */}
                  <div
                    style={{
                      padding: "1rem 1.5rem",
                      borderBottom: "1px solid var(--grey)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <h3
                      style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "1.25rem",
                        letterSpacing: "0.05em",
                      }}
                    >
                      WEEK <span style={{ color: "var(--green)" }}>{week}</span>
                    </h3>
                    <span
                      style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}
                    >
                      {formatDate(gamesByWeek[week][0]?.gameDate)}
                    </span>
                  </div>

                  {/* Games in Week */}
                  <div>
                    {gamesByWeek[week].map((game, idx) => (
                      <div
                        key={game._id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "1.25rem 1.5rem",
                          borderBottom:
                            idx < gamesByWeek[week].length - 1
                              ? "1px solid var(--grey)"
                              : "none",
                          background:
                            game.status === "completed"
                              ? "rgba(0, 255, 135, 0.03)"
                              : "transparent",
                        }}
                      >
                        {game.isByeMatch ? (
                          /* Bye Week Display */
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "1rem",
                              width: "100%",
                            }}
                          >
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
                                color: "var(--white-muted)",
                              }}
                            >
                              BYE
                            </div>
                            <div>
                              <div style={{ fontWeight: 500 }}>
                                {game.byeTeam?.name || "Unknown Team"}
                              </div>
                              <div
                                style={{
                                  fontSize: "0.8rem",
                                  color: "var(--white-muted)",
                                }}
                              >
                                Bye Week - No game scheduled
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* Regular Game Display */
                          <>
                            {/* Home Team */}
                            <div
                              style={{
                                flex: 1,
                                display: "flex",
                                alignItems: "center",
                                gap: "1rem",
                              }}
                            >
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
                                {(game.homeTeam?.name || "H").charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div style={{ fontWeight: 500 }}>
                                  {game.homeTeam?.name || "Home Team"}
                                </div>
                                <div
                                  style={{
                                    fontSize: "0.75rem",
                                    color: "var(--white-muted)",
                                  }}
                                >
                                  HOME
                                </div>
                              </div>
                            </div>

                            {/* Score / VS */}
                            <div
                              style={{
                                flex: 0,
                                padding: "0 2rem",
                                textAlign: "center",
                              }}
                            >
                              {game.status === "completed" ? (
                                <div
                                  style={{
                                    fontFamily: "'Bebas Neue', sans-serif",
                                    fontSize: "2rem",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.75rem",
                                  }}
                                >
                                  <span
                                    style={{
                                      color:
                                        game.scoreHome > game.scoreAway
                                          ? "var(--green)"
                                          : "var(--white-dim)",
                                    }}
                                  >
                                    {game.scoreHome}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: "1rem",
                                      color: "var(--white-muted)",
                                    }}
                                  >
                                    -
                                  </span>
                                  <span
                                    style={{
                                      color:
                                        game.scoreAway > game.scoreHome
                                          ? "var(--green)"
                                          : "var(--white-dim)",
                                    }}
                                  >
                                    {game.scoreAway}
                                  </span>
                                </div>
                              ) : (
                                <div
                                  style={{
                                    fontFamily: "'Bebas Neue', sans-serif",
                                    fontSize: "1.5rem",
                                    color: "var(--white-muted)",
                                  }}
                                >
                                  VS
                                </div>
                              )}
                              <div
                                style={{
                                  fontSize: "0.7rem",
                                  color:
                                    game.status === "completed"
                                      ? "var(--green)"
                                      : "var(--white-muted)",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  marginTop: "0.25rem",
                                }}
                              >
                                {game.status === "completed" ? "Final" : "Scheduled"}
                              </div>
                            </div>

                            {/* Away Team */}
                            <div
                              style={{
                                flex: 1,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "flex-end",
                                gap: "1rem",
                              }}
                            >
                              <div style={{ textAlign: "right" }}>
                                <div style={{ fontWeight: 500 }}>
                                  {game.awayTeam?.name || "Away Team"}
                                </div>
                                <div
                                  style={{
                                    fontSize: "0.75rem",
                                    color: "var(--white-muted)",
                                  }}
                                >
                                  AWAY
                                </div>
                              </div>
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
                                {(game.awayTeam?.name || "A").charAt(0).toUpperCase()}
                              </div>
                            </div>

                            {/* Action Button */}
                            <div style={{ marginLeft: "1.5rem" }}>
                              {game.status === "scheduled" ? (
                                <button
                                  onClick={() => {
                                    setEditingGame(game._id);
                                    setScoreForm({ scoreHome: 0, scoreAway: 0 });
                                  }}
                                  style={{
                                    padding: "0.5rem 1rem",
                                    background: "transparent",
                                    border: "1px solid var(--grey)",
                                    color: "var(--white-dim)",
                                    cursor: "pointer",
                                    fontSize: "0.75rem",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.05em",
                                    transition: "all 0.15s",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = "var(--green)";
                                    e.currentTarget.style.color = "var(--green)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = "var(--grey)";
                                    e.currentTarget.style.color = "var(--white-dim)";
                                  }}
                                >
                                  Enter Score
                                </button>
                              ) : (
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                    color: "var(--green)",
                                    fontSize: "0.75rem",
                                  }}
                                >
                                  <Icon name="check" size={16} color="var(--green)" />
                                  Complete
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Score Entry Modal */}
        {editingGame && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
            }}
            onClick={() => setEditingGame(null)}
          >
            <div
              style={{
                background: "var(--charcoal)",
                border: "1px solid var(--grey)",
                padding: "2rem",
                maxWidth: "400px",
                width: "100%",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1.5rem",
                  marginBottom: "1.5rem",
                }}
              >
                ENTER <span style={{ color: "var(--green)" }}>SCORE</span>
              </h3>

              {(() => {
                const game = games.find((g) => g._id === editingGame);
                return (
                  <div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr auto 1fr",
                        gap: "1rem",
                        alignItems: "center",
                        marginBottom: "1.5rem",
                      }}
                    >
                      {/* Home Score */}
                      <div style={{ textAlign: "center" }}>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--white-muted)",
                            textTransform: "uppercase",
                            marginBottom: "0.5rem",
                          }}
                        >
                          {game?.homeTeam?.name || "Home"}
                        </div>
                        <input
                          type="number"
                          min="0"
                          value={scoreForm.scoreHome}
                          onChange={(e) =>
                            setScoreForm({
                              ...scoreForm,
                              scoreHome: parseInt(e.target.value) || 0,
                            })
                          }
                          style={{
                            width: "100%",
                            textAlign: "center",
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: "2rem",
                            padding: "1rem",
                          }}
                        />
                      </div>

                      <div
                        style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: "1.5rem",
                          color: "var(--white-muted)",
                        }}
                      >
                        -
                      </div>

                      {/* Away Score */}
                      <div style={{ textAlign: "center" }}>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--white-muted)",
                            textTransform: "uppercase",
                            marginBottom: "0.5rem",
                          }}
                        >
                          {game?.awayTeam?.name || "Away"}
                        </div>
                        <input
                          type="number"
                          min="0"
                          value={scoreForm.scoreAway}
                          onChange={(e) =>
                            setScoreForm({
                              ...scoreForm,
                              scoreAway: parseInt(e.target.value) || 0,
                            })
                          }
                          style={{
                            width: "100%",
                            textAlign: "center",
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: "2rem",
                            padding: "1rem",
                          }}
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
                        className="outline"
                        onClick={() => setEditingGame(null)}
                        style={{ padding: "0.75rem 1.5rem" }}
                      >
                        Cancel
                      </button>
                      <button
                        className="primary"
                        onClick={() => handleScoreSubmit(editingGame)}
                        style={{ padding: "0.75rem 1.5rem" }}
                      >
                        Save Score
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameSchedule;
