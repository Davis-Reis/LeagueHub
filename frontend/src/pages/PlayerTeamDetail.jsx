import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useTeamStore } from "../stores/team.store";
import { useGameStore } from "../stores/game.store";
import { useAnnouncementStore } from "../stores/announcement.store";

const PlayerTeamDetail = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { getTeamById, isLoading, error } = useTeamStore();
  const { getUpcomingGames, upcomingGames } = useGameStore();
  const { announcements, getTeamAnnouncements } = useAnnouncementStore();

  const [team, setTeam] = useState(null);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const foundTeam = await getTeamById(teamId);
        setTeam(foundTeam);
        getTeamAnnouncements(teamId).catch(() => {});
      } catch (err) {
        console.error(err);
      }
    };

    if (teamId) fetchTeam();
  }, [teamId, getTeamById, getTeamAnnouncements]);

  useEffect(() => {
    const fetchGames = async () => {
      if (!team?.league?._id) return;

      try {
        await getUpcomingGames(team.league._id);
      } catch (err) {
        console.error(err);
      }
    };

    fetchGames();
  }, [team?.league?._id, getUpcomingGames]);

  const initials = useMemo(() => {
    if (!team?.name) return "T";
    return team.name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [team?.name]);

  const teamUpcomingGames = useMemo(() => {
    if (!team?._id) return [];

    return upcomingGames.filter(
      (game) =>
        game.homeTeam?._id === team._id ||
        game.awayTeam?._id === team._id ||
        game.byeTeam?._id === team._id,
    );
  }, [upcomingGames, team?._id]);

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--black)" }}>
        <Navbar />
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "3rem 4rem",
            color: "var(--white-muted)",
          }}
        >
          Loading team...
        </div>
      </div>
    );
  }

  if (error || !team) {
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
                fontSize: "2rem",
                marginBottom: "0.75rem",
              }}
            >
              TEAM NOT FOUND
            </h1>
            <p style={{ color: "var(--white-muted)", marginBottom: "1.25rem" }}>
              {error || "We couldn't load this team."}
            </p>
            <button className="primary" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const thStyle = {
    textAlign: "left",
    padding: "1rem 1.25rem",
    fontSize: "0.7rem",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: "var(--white-muted)",
    borderBottom: "1px solid var(--grey)",
    fontWeight: 500,
  };

  const tdMain = {
    padding: "1rem 1.25rem",
    borderBottom: "1px solid var(--grey)",
    color: "var(--white)",
    fontWeight: 500,
  };

  const tdMuted = {
    padding: "1rem 1.25rem",
    borderBottom: "1px solid var(--grey)",
    color: "var(--white-muted)",
  };

  const tdGreen = {
    padding: "1rem 1.25rem",
    borderBottom: "1px solid var(--grey)",
    color: "var(--green)",
    fontWeight: 600,
  };

  const formatDate = (dateString) => {
    if (!dateString) return "TBD";

    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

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
        {/* top nav */}
        <div style={{ marginBottom: "2rem" }}>
          <button
            onClick={() => navigate("/dashboard")}
            style={{
              background: "transparent",
              border: "1px solid var(--grey)",
              color: "var(--white)",
              padding: "0.9rem 1.2rem",
              cursor: "pointer",
              textTransform: "uppercase",
              fontSize: "0.8rem",
              letterSpacing: "0.08em",
            }}
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* hero */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.3fr 0.7fr",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <div
            style={{
              background: "var(--charcoal)",
              border: "1px solid var(--grey)",
              padding: "2rem",
              display: "flex",
              alignItems: "center",
              gap: "1.5rem",
            }}
          >
            <div
              style={{
                width: "86px",
                height: "86px",
                border: "1px solid var(--green)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--green)",
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "2.5rem",
                background: "var(--black)",
                flexShrink: 0,
              }}
            >
              {team.logo ? (
                <img
                  src={team.logo}
                  alt={team.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                initials
              )}
            </div>

            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.18em",
                  color: "var(--white-muted)",
                  marginBottom: "0.35rem",
                }}
              >
                {team.league?.sportType || "Sport"} •{" "}
                {team.league?.name || "League"}
              </div>

              <h1
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "3.5rem",
                  lineHeight: 1,
                  marginBottom: "0.35rem",
                }}
              >
                {team.name}
              </h1>

              <p style={{ color: "var(--white-muted)" }}>
                Dedicated team page for players, roster, and team info.
              </p>
            </div>
          </div>

          <div
            style={{
              background: "var(--charcoal)",
              border: "1px solid var(--grey)",
              padding: "2rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                  color: "var(--white-muted)",
                  marginBottom: "0.5rem",
                }}
              >
                Team Status
              </div>

              <div
                style={{
                  color: team.isActive ? "var(--green)" : "var(--white-muted)",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "2rem",
                }}
              >
                {team.isActive ? "Active" : "Inactive"}
              </div>
            </div>

            <div style={{ marginTop: "1.5rem" }}>
              <button
                className="primary"
                style={{ width: "100%" }}
                onClick={() =>
                  navigate(`/dashboard/league/${team.league?._id}`)
                }
              >
                View League
              </button>
            </div>
          </div>
        </div>

        {/* stat cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          {[
            { label: "Players", value: team.players?.length || 0 },
            { label: "League", value: team.league?.name || "—" },
            { label: "Sport", value: team.league?.sportType || "—" },
            { label: "Coach", value: team.coach?.name || "Not Assigned" },
          ].map((item, i) => (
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
                {item.label}
              </div>

              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: item.label === "Players" ? "2.5rem" : "1.8rem",
                  color:
                    item.label === "Players" ? "var(--green)" : "var(--white)",
                  lineHeight: 1.1,
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* upcoming games */}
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
              UPCOMING GAMES
            </h2>

            <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
              {teamUpcomingGames.length}{" "}
              {teamUpcomingGames.length === 1 ? "game" : "games"}
            </span>
          </div>

          {teamUpcomingGames.length === 0 ? (
            <div
              style={{
                padding: "3rem 2rem",
                textAlign: "center",
                color: "var(--white-muted)",
              }}
            >
              No upcoming games scheduled.
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={thStyle}>Matchup</th>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>Location</th>
                  <th style={thStyle}>Status</th>
                </tr>
              </thead>

              <tbody>
                {teamUpcomingGames.map((game) => {
                  const isBye = game.isByeMatch;

                  const matchup = isBye
                    ? `${team.name} (BYE)`
                    : `${game.homeTeam?.name || "TBD"} vs ${
                        game.awayTeam?.name || "TBD"
                      }`;

                  return (
                    <tr
                      key={game._id}
                      style={{ transition: "background 0.15s" }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "var(--slate)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      <td style={tdMain}>{matchup}</td>

                      <td style={tdMuted}>
                        {game.gameDate
                          ? `${formatDate(game.gameDate)} • ${formatTime(game.gameTime)}`
                          : "TBD"}
                      </td>

                      <td style={tdMuted}>{game.location || "TBD"}</td>

                      <td style={tdGreen}>{game.status || "scheduled"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* announcements */}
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
              TEAM ANNOUNCEMENTS
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
              {announcements.length}{" "}
              {announcements.length === 1 ? "post" : "posts"}
            </span>
          </div>

          {announcements.length === 0 ? (
            <div
              style={{
                padding: "3rem 2rem",
                textAlign: "center",
                color: "var(--white-muted)",
              }}
            >
              No announcements yet.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {announcements.map((a, idx) => (
                <div
                  key={a._id}
                  style={{
                    padding: "1.25rem 1.5rem",
                    borderBottom:
                      idx < announcements.length - 1
                        ? "1px solid var(--grey)"
                        : "none",
                  }}
                >
                  {a.title && (
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "1rem",
                        marginBottom: "0.3rem",
                      }}
                    >
                      {a.title}
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--white-muted)",
                      marginBottom: "0.5rem",
                    }}
                  >
                    {a.author?.name || "Coach"} &middot;{" "}
                    {new Date(a.createdAt).toLocaleString()}
                  </div>
                  <p
                    style={{
                      color: "var(--white-dim)",
                      fontSize: "0.9rem",
                      lineHeight: 1.5,
                      whiteSpace: "pre-wrap",
                      margin: 0,
                    }}
                  >
                    {a.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* about / roster */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "0.9fr 1.1fr",
            gap: "1.5rem",
          }}
        >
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
                TEAM INFO
              </h2>
            </div>

            <div style={{ padding: "1.5rem" }}>
              <div style={{ marginBottom: "1.25rem" }}>
                <div
                  style={{
                    fontSize: "0.72rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "var(--white-muted)",
                    marginBottom: "0.35rem",
                  }}
                >
                  Team Name
                </div>
                <div style={{ color: "var(--white)" }}>{team.name}</div>
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <div
                  style={{
                    fontSize: "0.72rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "var(--white-muted)",
                    marginBottom: "0.35rem",
                  }}
                >
                  League
                </div>
                <div style={{ color: "var(--white)" }}>
                  {team.league?.name || "—"}
                </div>
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <div
                  style={{
                    fontSize: "0.72rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "var(--white-muted)",
                    marginBottom: "0.35rem",
                  }}
                >
                  Sport
                </div>
                <div style={{ color: "var(--white)" }}>
                  {team.league?.sportType || "—"}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "0.72rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "var(--white-muted)",
                    marginBottom: "0.35rem",
                  }}
                >
                  Status
                </div>
                <div style={{ color: "var(--white)" }}>
                  {team.isActive ? "Active" : "Inactive"}
                </div>
              </div>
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
                ROSTER
              </h2>

              <span
                style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}
              >
                {team.players?.length || 0}{" "}
                {(team.players?.length || 0) === 1 ? "player" : "players"}
              </span>
            </div>

            {team.players?.length ? (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th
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
                      #
                    </th>
                    <th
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
                      Player
                    </th>
                    <th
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
                      Contact
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {team.players.map((player, index) => (
                    <tr
                      key={player._id || index}
                      style={{ transition: "background 0.15s" }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "var(--slate)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      <td
                        style={{
                          padding: "1rem 1.25rem",
                          borderBottom: "1px solid var(--grey)",
                          color: "var(--green)",
                          fontWeight: 600,
                        }}
                      >
                        {player.jerseyNumber || index + 1}
                      </td>
                      <td
                        style={{
                          padding: "1rem 1.25rem",
                          borderBottom: "1px solid var(--grey)",
                          color: "var(--white)",
                          fontWeight: 500,
                        }}
                      >
                        {player.name}
                      </td>
                      <td
                        style={{
                          padding: "1rem 1.25rem",
                          borderBottom: "1px solid var(--grey)",
                          color: "var(--white-muted)",
                        }}
                      >
                        {player.email || "No email"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div
                style={{
                  padding: "3rem 2rem",
                  textAlign: "center",
                  color: "var(--white-muted)",
                }}
              >
                No players yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerTeamDetail;
