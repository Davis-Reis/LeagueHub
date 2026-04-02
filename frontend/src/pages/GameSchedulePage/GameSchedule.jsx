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
import { useTeamStore } from "../../stores/team.store";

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
    mapPin: (
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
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

const GameSchedule = () => {
  const { leagueId } = useParams();
  const navigate = useNavigate();

  // Local state
  const [league, setLeague] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [editingGame, setEditingGame] = useState(null);
  const [editingScheduleGame, setEditingScheduleGame] = useState(null);

  const [scoreForm, setScoreForm] = useState({ scoreHome: 0, scoreAway: 0 });

  const [scheduleForm, setScheduleForm] = useState({
    gameDate: "",
    gameTime: "",
    location: "",
  });

  const [eventLogGame, setEventLogGame] = useState(null);
  const [gameEvents, setGameEvents] = useState([]);

  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [gamePlayers, setGamePlayers] = useState([]);

  // Format jersey number for display
  const formatJerseyNumber = (num) => {
    if (num === 0 || num) return num;
    return '??';
  };

  // Store hooks
  const {
    games,
    mode,
    getGamesByLeagueId,
    updateGameScore,
    updateGameDetails,
    startLiveGame,
    endLiveGame,
    getGameEvents,
    isLoading,
  } = useGameStore(
    useShallow((state) => ({
      games: state.games,
      mode: state.mode,
      getGamesByLeagueId: state.getGamesByLeagueId,
      updateGameScore: state.updateGameScore,
      updateGameDetails: state.updateGameDetails,
      startLiveGame: state.startLiveGame,
      endLiveGame: state.endLiveGame,
      getGameEvents: state.getGameEvents,
      isLoading: state.isLoading,
    })),
  );

  const { getLeagueById } = useLeagueStore();

  const { getLeagueTeams, recordPlayerGoal } = useTeamStore();

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const leagueData = await getLeagueById(leagueId);
        setLeague(leagueData);
        await getGamesByLeagueId(leagueId);
        
        // Fetch teams to get player data
        const teamsData = await getLeagueTeams(leagueId);
        
        // Combine all players from all teams
        const allPlayers = [];
        teamsData.forEach(team => {
          team.players.forEach(player => {
            allPlayers.push({
              ...player,
              teamId: team._id,
              teamName: team.name,
            });
          });
        });
        setGamePlayers(allPlayers);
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
      const game = games.find(g => g._id === gameId);
      await updateGameScore(gameId, {
        ...scoreForm,
        status: game?.status === "live" ? "live" : "completed",
      });
      toast.success("Score updated!");
      setEditingGame(null);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Handle event log opening
  const handleEventLogOpen = async (gameId) => {
    try {
      const response = await getGameEvents(gameId);
      setGameEvents(response.events);
      setEventLogGame(gameId);
    } catch (error) {
      toast.error("Failed to load event log");
    }
  };

  // Handle goal recording
  const handleRecordGoal = async (gameId) => {
    if (!selectedPlayer) {
      toast.error("Please select a player");
      return;
    }

    try {
      const player = gamePlayers.find(p => p._id === selectedPlayer);
      if (!player) {
        toast.error("Player not found");
        return;
      }

      await recordPlayerGoal(player.teamId, selectedPlayer, gameId);
      
      // Refresh the games data to show updated scores
      await getGamesByLeagueId(leagueId);
      
      toast.success(`Goal recorded for ${player.name}!`);
      setSelectedPlayer("");
    } catch (error) {
      toast.error(error.message || "Failed to record goal");
    }
  };

  // Handle details submission
  const handleScheduleSubmit = async (gameId) => {
    try {
      await updateGameDetails(gameId, scheduleForm);
      toast.success("Schedule updated!");
      setEditingScheduleGame(null);
    } catch (error) {
      toast.error(error.message || "Failed to update schedule.");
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

  // Format time for display
  const formatTime = (timeString) => {
    if (!timeString) return "TBD";

    const [hour, minute] = timeString.split(":");
    if (hour == null || minute == null) return timeString;

    const date = new Date();
    date.setHours(Number(hour), Number(minute), 0, 0);

    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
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

  const scheduleLabel = mode === "tournament" ? "Day" : "Week";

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
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "1.5rem",
            marginBottom: "3rem",
          }}
        >
          {[
            { label: `Total ${scheduleLabel}s`, value: weeks.length },
            {
              label: "Games",
              value: games.filter((g) => !g.isByeMatch).length,
            },
            {
              label: "Live",
              value: games.filter((g) => g.status === "live").length,
            },
            {
              label: "Completed",
              value: games.filter((g) => g.status === "completed").length,
            },
            {
              label: "Upcoming",
              value: games.filter(
                (g) => g.status === "scheduled" && !g.isByeMatch,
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
              color:
                selectedWeek === null ? "var(--black)" : "var(--white-dim)",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "0.875rem",
              transition: "all 0.15s",
            }}
          >
            All
          </button>
          {weeks.map((week) => (
            <button
              key={week}
              onClick={() => setSelectedWeek(parseInt(week))}
              style={{
                padding: "0.5rem 1rem",
                background:
                  selectedWeek === parseInt(week)
                    ? "var(--green)"
                    : "transparent",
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
              {scheduleLabel} {week}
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
          <div
            style={{ display: "flex", flexDirection: "column", gap: "2rem" }}
          >
            {weeks
              .filter(
                (week) =>
                  selectedWeek === null || parseInt(week) === selectedWeek,
              )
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
                      {scheduleLabel.toUpperCase()}{" "}
                      <span style={{ color: "var(--green)" }}>{week}</span>
                    </h3>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--white-muted)",
                      }}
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
                              : game.status === "live"
                              ? "rgba(255, 107, 107, 0.03)"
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
                                {(game.homeTeam?.name || "H")
                                  .charAt(0)
                                  .toUpperCase()}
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
                                flex: 1, // makes it equal width
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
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
                                  fontSize: "0.75rem",
                                  color:
                                    game.status === "completed"
                                      ? "var(--green)"
                                      : game.status === "live"
                                      ? "#ff6b6b"
                                      : "var(--white-muted)",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  marginTop: "0.25rem",
                                }}
                              >
                                {game.status === "completed"
                                  ? "Final"
                                  : game.status === "live"
                                  ? "Live"
                                  : "Scheduled"}
                              </div>

                              <div
                                style={{
                                  marginTop: "0.5rem",
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: "0.35rem",
                                  fontSize: "0.75rem",
                                  color: "var(--white-muted)",
                                  width: "100%", // ✅ important
                                }}
                              >
                                <div>{formatDate(game.gameDate)}</div>

                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "0.4rem",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  <Icon
                                    name="clock"
                                    size={14}
                                    color="var(--white-muted)"
                                  />
                                  <span>{formatTime(game.gameTime)}</span>
                                </div>

                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "0.4rem",
                                    maxWidth: "180px",
                                  }}
                                >
                                  <Icon
                                    name="mapPin"
                                    size={14}
                                    color="var(--white-muted)"
                                  />
                                  <span
                                    style={{
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      whiteSpace: "nowrap",
                                      display: "block",
                                      maxWidth: "140px",
                                    }}
                                  >
                                    {game.location || "TBD"}
                                  </span>
                                </div>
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
                                {(game.awayTeam?.name || "A")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                            </div>

                            {/* Action Button */}
                            <div
                              style={{
                                marginLeft: "1.5rem",
                                display: "flex",
                                flexDirection: "column",
                                gap: "0.5rem",
                              }}
                            >
                              <button
                                onClick={() => {
                                  setEditingScheduleGame(game._id);
                                  setScheduleForm({
                                    gameDate: game.gameDate
                                      ? new Date(game.gameDate)
                                          .toISOString()
                                          .split("T")[0]
                                      : "",
                                    gameTime: game.gameTime || "",
                                    location: game.location || "",
                                  });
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
                                  e.currentTarget.style.borderColor =
                                    "var(--green)";
                                  e.currentTarget.style.color = "var(--green)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.borderColor =
                                    "var(--grey)";
                                  e.currentTarget.style.color =
                                    "var(--white-dim)";
                                }}
                              >
                                Edit Schedule
                              </button>

                              <button
                                onClick={() => {
                                  setEditingGame(game._id);
                                  setScoreForm({
                                    scoreHome: game.scoreHome ?? 0,
                                    scoreAway: game.scoreAway ?? 0,
                                  });
                                  // Populate players from both teams
                                  const players = [];
                                  if (game.homeTeam?.players) {
                                    game.homeTeam.players.forEach(player => {
                                      players.push({
                                        _id: player._id,
                                        name: player.name,
                                        teamId: game.homeTeam._id,
                                        teamName: game.homeTeam.name,
                                      });
                                    });
                                  }
                                  if (game.awayTeam?.players) {
                                    game.awayTeam.players.forEach(player => {
                                      players.push({
                                        _id: player._id,
                                        name: player.name,
                                        teamId: game.awayTeam._id,
                                        teamName: game.awayTeam.name,
                                      });
                                    });
                                  }
                                  setGamePlayers(players);
                                  setSelectedPlayer("");
                                }}
                                style={{
                                  padding: "0.5rem 1rem",
                                  background: "transparent",
                                  border: "1px solid var(--grey)",
                                  color:
                                    game.status === "completed"
                                      ? "var(--green)"
                                      : "var(--white-dim)",
                                  cursor: "pointer",
                                  fontSize: "0.75rem",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  transition: "all 0.15s",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.borderColor =
                                    "var(--green)";
                                  e.currentTarget.style.color = "var(--green)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.borderColor =
                                    "var(--grey)";
                                  e.currentTarget.style.color =
                                    game.status === "completed"
                                      ? "var(--green)"
                                      : "var(--white-dim)";
                                }}
                              >
                                {game.status === "completed"
                                  ? "Edit Score"
                                  : "Enter Score"}
                              </button>

                              {game.status === "scheduled" && (
                                <button
                                  onClick={async () => {
                                    try {
                                      await startLiveGame(game._id);
                                      toast.success("Game started live!");
                                    } catch (error) {
                                      toast.error(error.message);
                                    }
                                  }}
                                  style={{
                                    padding: "0.5rem 1rem",
                                    background: "var(--green)",
                                    border: "1px solid var(--green)",
                                    color: "var(--black)",
                                    cursor: "pointer",
                                    fontSize: "0.75rem",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.05em",
                                    transition: "all 0.15s",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = "transparent";
                                    e.currentTarget.style.color = "var(--green)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = "var(--green)";
                                    e.currentTarget.style.color = "var(--black)";
                                  }}
                                >
                                  Start Game
                                </button>
                              )}

                              {game.status === "live" && (
                                <button
                                  onClick={async () => {
                                    try {
                                      await endLiveGame(game._id);
                                      toast.success("Game ended!");
                                    } catch (error) {
                                      toast.error(error.message);
                                    }
                                  }}
                                  style={{
                                    padding: "0.5rem 1rem",
                                    background: "var(--red)",
                                    border: "1px solid var(--red)",
                                    color: "var(--white)",
                                    cursor: "pointer",
                                    fontSize: "0.75rem",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.05em",
                                    transition: "all 0.15s",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = "transparent";
                                    e.currentTarget.style.borderColor = "var(--red)";
                                    e.currentTarget.style.color = "var(--red)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = "var(--red)";
                                    e.currentTarget.style.borderColor = "var(--red)";
                                    e.currentTarget.style.color = "var(--white)";
                                  }}
                                >
                                  End Game
                                </button>
                              )}

                              {(game.status === "live" || game.status === "completed") && (
                                <button
                                  onClick={() => handleEventLogOpen(game._id)}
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
                                  Event Log
                                </button>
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
            onClick={() => {
              setEditingGame(null);
              setGamePlayers([]);
              setSelectedPlayer("");
            }}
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
                RECORD <span style={{ color: "var(--green)" }}>GOALS</span>
              </h3>

              {(() => {
                const game = games.find((g) => g._id === editingGame);
                return (
                  <div>
                    {/* Current Score Display */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "2rem",
                        marginBottom: "2rem",
                        padding: "1rem",
                        background: "var(--black)",
                        borderRadius: "8px",
                      }}
                    >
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
                        <div
                          style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: "3rem",
                            color: "var(--green)",
                          }}
                        >
                          {game?.scoreHome || 0}
                        </div>
                      </div>

                      <div
                        style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: "2rem",
                          color: "var(--white-muted)",
                        }}
                      >
                        -
                      </div>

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
                        <div
                          style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: "3rem",
                            color: "var(--green)",
                          }}
                        >
                          {game?.scoreAway || 0}
                        </div>
                      </div>
                    </div>

                    {/* Goal Recording Section */}
                    <div style={{ marginBottom: "2rem" }}>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--white-muted)",
                          textTransform: "uppercase",
                          marginBottom: "0.5rem",
                        }}
                      >
                        Record Goal
                      </div>
                      
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        <select
                          value={selectedPlayer}
                          onChange={(e) => setSelectedPlayer(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "0.75rem 1rem",
                            background: "var(--black)",
                            border: "1px solid var(--grey)",
                            color: "var(--white)",
                            fontSize: "0.9rem",
                            minHeight: "2.5rem",
                          }}
                        >
                          <option value="">Select Player</option>
                          {gamePlayers
                            .filter(player => 
                              game?.homeTeam?._id === player.teamId || 
                              game?.awayTeam?._id === player.teamId
                            )
                            .map(player => (
                              <option key={player._id} value={player._id}>
                                {player.jerseyNumber ? `#${player.jerseyNumber} - ` : ''}{player.name}
                              </option>
                            ))}
                        </select>

                        {selectedPlayer && (
                          <div
                            style={{
                              padding: "0.5rem 1rem",
                              background: "var(--charcoal)",
                              border: "1px solid var(--green)",
                              color: "var(--green)",
                              fontSize: "0.9rem",
                              fontWeight: 500,
                              borderRadius: "4px",
                            }}
                          >
                            Selected: {gamePlayers.find(p => p._id === selectedPlayer)?.jerseyNumber ? `#${gamePlayers.find(p => p._id === selectedPlayer)?.jerseyNumber} - ` : ''}{gamePlayers.find(p => p._id === selectedPlayer)?.name}
                          </div>
                        )}
                      </div>
                      
                      <div style={{ display: "flex", gap: "1rem", alignItems: "center", justifyContent: "center" }}>
                        <button
                          onClick={() => handleRecordGoal(editingGame)}
                          style={{
                            padding: "0.75rem 1.5rem",
                            background: "var(--green)",
                            border: "1px solid var(--green)",
                            color: "var(--black)",
                            cursor: "pointer",
                            fontSize: "0.9rem",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "var(--green)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "var(--green)";
                            e.currentTarget.style.color = "var(--black)";
                          }}
                        >
                          ⚽ Goal
                        </button>

                        <button
                          onClick={() => handleRecordPenalty(editingGame)}
                          style={{
                            padding: "0.75rem 1.5rem",
                            background: "#ffd700",
                            border: "1px solid #ffd700",
                            color: "var(--black)",
                            cursor: "pointer",
                            fontSize: "0.9rem",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "#ffd700";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "#ffd700";
                            e.currentTarget.style.color = "var(--black)";
                          }}
                        >
                          🟡 Penalty
                        </button>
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
                        onClick={() => {
                          setEditingGame(null);
                          setGamePlayers([]);
                          setSelectedPlayer("");
                        }}
                        style={{ padding: "0.75rem 1.5rem" }}
                      >
                        Cancel
                      </button>
                      <button
                        className="primary"
                        onClick={() => {
                          setEditingGame(null);
                          setGamePlayers([]);
                          setSelectedPlayer("");
                        }}
                        style={{ padding: "0.75rem 1.5rem" }}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Modals */}
        <>
          {/* Schedule Editing Modal */}
          {editingScheduleGame && (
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
            onClick={() => setEditingScheduleGame(null)}
          >
            <div
              style={{
                background: "var(--charcoal)",
                border: "1px solid var(--grey)",
                padding: "2rem",
                maxWidth: "500px",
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
                EDIT <span style={{ color: "var(--green)" }}>SCHEDULE</span>
              </h3>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      color: "var(--white-muted)",
                      marginBottom: "0.5rem",
                      textTransform: "uppercase",
                    }}
                  >
                    Game Date
                  </label>
                  <input
                    type="date"
                    value={scheduleForm.gameDate}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        gameDate: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "0.85rem 1rem",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      color: "var(--white-muted)",
                      marginBottom: "0.5rem",
                      textTransform: "uppercase",
                    }}
                  >
                    Game Time
                  </label>
                  <input
                    type="time"
                    value={scheduleForm.gameTime}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        gameTime: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "0.85rem 1rem",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      color: "var(--white-muted)",
                      marginBottom: "0.5rem",
                      textTransform: "uppercase",
                    }}
                  >
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="Enter location"
                    value={scheduleForm.location}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        location: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "0.85rem 1rem",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  justifyContent: "flex-end",
                  marginTop: "1.5rem",
                }}
              >
                <button
                  className="outline"
                  onClick={() => setEditingScheduleGame(null)}
                  style={{ padding: "0.75rem 1.5rem" }}
                >
                  Cancel
                </button>
                <button
                  className="primary"
                  onClick={() => handleScheduleSubmit(editingScheduleGame)}
                  style={{ padding: "0.75rem 1.5rem" }}
                >
                  Save Schedule
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Event Log Modal */}
        {eventLogGame && (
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
            onClick={() => setEventLogGame(null)}
          >
            <div
              style={{
                background: "var(--charcoal)",
                border: "1px solid var(--grey)",
                padding: "2rem",
                maxWidth: "600px",
                width: "100%",
                maxHeight: "80vh",
                overflow: "auto",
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
                GAME <span style={{ color: "var(--green)" }}>EVENT LOG</span>
              </h3>

              {(() => {
                const game = games.find((g) => g._id === eventLogGame);
                return game ? (
                  <div style={{ marginBottom: "1.5rem" }}>
                    <div style={{ fontSize: "0.9rem", color: "var(--white-muted)", marginBottom: "0.5rem" }}>
                      {game.league?.name} • {game.homeTeam?.name} vs {game.awayTeam?.name}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--white-dim)" }}>
                      Current Score: {game.scoreHome} - {game.scoreAway} • Status: {game.status.toUpperCase()}
                    </div>
                  </div>
                ) : null;
              })()}

              {gameEvents.length === 0 ? (
                <div style={{ textAlign: "center", padding: "2rem", color: "var(--white-muted)" }}>
                  No events recorded yet.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {gameEvents.map((event, index) => (
                    <div
                      key={index}
                      style={{
                        background: "var(--black)",
                        border: "1px solid var(--grey)",
                        padding: "1rem",
                        borderRadius: "4px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                        <div style={{ fontWeight: 500, color: "var(--white)" }}>
                          {event.type === "goal" && "⚽ Goal Scored"}
                          {event.type === "game_started" && "▶️ Game Started Live"}  
                          {event.type === "game_ended" && "⏹️ Game Ended"}
                          {event.type === "score_update" && "📝 Score Updated"}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
                          {new Date(event.timestamp).toLocaleString()}
                        </div>
                      </div>
                      
                      <div style={{ fontSize: "0.9rem", color: "var(--white-dim)", marginBottom: "0.25rem" }}>
                        {event.description || "Event recorded"}
                      </div>
                      
                      {(event.oldScore || event.newScore) && (
                        <div style={{ fontSize: "0.8rem", color: "var(--white-muted)" }}>
                          Score: {event.oldScore?.home ?? 0}-{event.oldScore?.away ?? 0} → {event.newScore?.home ?? 0}-{event.newScore?.away ?? 0}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginTop: "1.5rem",
                }}
              >
                <button
                  className="outline"
                  onClick={() => setEventLogGame(null)}
                  style={{ padding: "0.75rem 1.5rem" }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
        </>
      </div>
    </div>
  );
};

export default GameSchedule;
