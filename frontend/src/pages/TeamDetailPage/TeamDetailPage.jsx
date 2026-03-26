/**
 * TeamDetailPage.jsx
 *
 * Admin dashboard page for managing a specific team within a league.
 * Provides functionality to:
 * - View team statistics (player count, coach, status)
 * - Add, edit, and remove players from the roster
 * - Assign or update the team's head coach
 * - Edit team name and settings
 * - Delete the team
 *
 * Accessible only to authenticated admin users.
 * Route: /dashboard/league/:leagueId/team/:teamId
 */

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "../../components/Navbar";
import CreateLeagueModal from "../../components/Dashboard/CreateLeagueModal";
import { useLeagueStore } from "../../stores/league.store";
import { useTeamStore } from "../../stores/team.store";
import { useShallow } from "zustand/react/shallow";

/**
 * Icon component - renders SVG icons for the settings menu
 * @param {string} name - Icon identifier (edit, userPlus, award, mail, trash)
 * @param {number} size - Icon dimensions in pixels
 * @param {string} color - Stroke color for the icon
 */
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    edit: (
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    ),
    userPlus: (
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6" />
    ),
    award: (
      <path d="M12 15l-2 5 2-1.5 2 1.5-2-5zM8.21 13.89L7 23l5-3 5 3-1.21-9.12M12 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
    ),
    mail: (
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" />
    ),
    trash: (
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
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

const TeamDetailPage = () => {
  const { leagueId, teamId } = useParams();
  const navigate = useNavigate();
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [showEditTeam, setShowEditTeam] = useState(false);
  const [showEditPlayer, setShowEditPlayer] = useState(null);
  const [showAssignCoach, setShowAssignCoach] = useState(false);
  const [playerForm, setPlayerForm] = useState({
    name: "",
    jerseyNumber: "",
    contactInfo: "",
  });
  const [editPlayerForm, setEditPlayerForm] = useState({
    name: "",
    jerseyNumber: "",
    contactInfo: "",
  });
  const [teamNameEdit, setTeamNameEdit] = useState("");
  const [coachName, setCoachName] = useState("");
  const [league, setLeague] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  const { getLeagueById } = useLeagueStore();

  const {
    getTeamById,
    addPlayerToTeam,
    updateTeam,
    removePlayerFromTeam,
    updatePlayer,
    deleteTeam,
  } = useTeamStore(
    useShallow((state) => ({
      getTeamById: state.getTeamById,
      addPlayerToTeam: state.addPlayerToTeam,
      updateTeam: state.updateTeam,
      removePlayerFromTeam: state.removePlayerFromTeam,
      updatePlayer: state.updatePlayer,
      deleteTeam: state.deleteTeam,
    })),
  );

  const fetchData = async () => {
    try {
      setLoading(true);
      const [leagueData, teamData] = await Promise.all([
        getLeagueById(leagueId),
        getTeamById(teamId),
      ]);
      setLeague(leagueData);
      setTeam(teamData);
      setTeamNameEdit(teamData.name);
      setCoachName(teamData.coach || "");
    } catch (error) {
      toast.error("Failed to load team");
      navigate(`/dashboard/leagues/${leagueId}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [leagueId, teamId]);

  const handleAddPlayer = async (e) => {
    e.preventDefault();

    if (!playerForm.name || !playerForm.jerseyNumber) {
      toast.error("Player name and jersey number are required.");
      return;
    }

    try {
      const result = await addPlayerToTeam(teamId, {
        name: playerForm.name,
        jerseyNumber: Number(playerForm.jerseyNumber),
        contactInfo: playerForm.contactInfo || "",
      });
      toast.success(result.message);
      setPlayerForm({ name: "", jerseyNumber: "", contactInfo: "" });
      setShowAddPlayer(false);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleRemovePlayer = async (playerId, playerName) => {
    if (confirm(`Remove ${playerName} from the team?`)) {
      try {
        if (removePlayerFromTeam) {
          await removePlayerFromTeam(teamId, playerId);
          toast.success("Player removed");
          fetchData();
        } else {
          toast.info("Remove player feature coming soon");
        }
      } catch (error) {
        toast.error(error.message);
      }
    }
  };

  const handleEditPlayer = async (e) => {
    e.preventDefault();

    try {
      if (updatePlayer) {
        await updatePlayer(teamId, showEditPlayer._id, editPlayerForm);
        toast.success("Player updated");
        setShowEditPlayer(null);
        fetchData();
      } else {
        toast.info("Edit player feature coming soon");
        setShowEditPlayer(null);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleUpdateTeam = async (e) => {
    e.preventDefault();

    try {
      if (updateTeam) {
        await updateTeam(teamId, { name: teamNameEdit });
        toast.success("Team updated");
        setShowEditTeam(false);
        fetchData();
      } else {
        toast.info("Update team feature coming soon");
        setShowEditTeam(false);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleAssignCoach = async (e) => {
    e.preventDefault();

    try {
      if (updateTeam) {
        await updateTeam(teamId, { coach: coachName.trim() });
        toast.success(coachName.trim() ? "Coach assigned" : "Coach removed");
        setShowAssignCoach(false);
        fetchData();
      } else {
        toast.info("Assign coach feature coming soon");
        setShowAssignCoach(false);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteTeam = async () => {
    if (
      confirm(
        `Delete "${team.name}"? This will remove all players and cannot be undone.`,
      )
    ) {
      try {
        if (deleteTeam) {
          await deleteTeam(teamId);
          toast.success("Team deleted");
          navigate(`/dashboard/leagues/${leagueId}`);
        } else {
          toast.info("Delete team feature coming soon");
        }
      } catch (error) {
        toast.error(error.message);
      }
    }
  };

  const openEditPlayer = (player) => {
    setEditPlayerForm({
      name: player.name,
      jerseyNumber: player.jerseyNumber,
      contactInfo: player.contactInfo || "",
    });
    setShowEditPlayer(player);
  };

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

  if (!team || !league) {
    return null;
  }

  const labelStyle = {
    display: "block",
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: "var(--white-muted)",
    marginBottom: "0.5rem",
  };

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
        {/* Back Button & Breadcrumb */}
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
            onClick={() => navigate(`/dashboard/leagues/${leagueId}`)}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--green)";
              e.currentTarget.style.color = "var(--green)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--grey)";
              e.currentTarget.style.color = "var(--white-dim)";
            }}
          >
            ← Back to {league.name}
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
              onClick={() => navigate(`/dashboard/leagues/${leagueId}`)}
            >
              {league.name}
            </span>
            <span style={{ color: "var(--white-muted)" }}>/</span>
            <span style={{ color: "var(--green)" }}>{team.name}</span>
          </div>
        </div>

        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "3rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
            <div
              style={{
                width: "80px",
                height: "80px",
                background: "var(--charcoal)",
                border: "2px solid var(--green)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "2.5rem",
                color: "var(--green)",
              }}
            >
              {team.name.charAt(0).toUpperCase()}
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
                {league.sportType} • {league.name}
              </div>
              <h1
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "3rem",
                }}
              >
                {team.name}
              </h1>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <button
              className="outline"
              onClick={() => setShowConfig(true)}
              style={{ padding: "0.875rem 1.5rem" }}
            >
              ⚙ Settings
            </button>
            <button
              className="primary"
              onClick={() => setShowAddPlayer(true)}
              style={{ padding: "0.875rem 1.5rem" }}
            >
              + Add Player
            </button>
          </div>
        </div>

        {/* Team Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "1.5rem",
            marginBottom: "3rem",
          }}
        >
          <div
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
              Players
            </div>
            <div
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "2rem",
                color: "var(--green)",
              }}
            >
              {team.players?.length || 0}
            </div>
          </div>

          <div
            style={{
              background: "var(--charcoal)",
              border: "1px solid var(--grey)",
              padding: "1.5rem",
              cursor: "pointer",
              transition: "border-color 0.15s",
            }}
            onClick={() => setShowAssignCoach(true)}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "var(--green)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "var(--grey)")
            }
          >
            <div
              style={{
                fontSize: "0.7rem",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "var(--white-muted)",
                marginBottom: "0.5rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              Coach
              <span style={{ fontSize: "0.65rem", color: "var(--green)" }}>
                Click to edit
              </span>
            </div>
            <div
              style={{
                fontSize: "1.25rem",
                fontWeight: 500,
                color: team.coach ? "var(--white)" : "var(--white-muted)",
              }}
            >
              {team.coach || "Not Assigned"}
            </div>
          </div>

          <div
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
              Status
            </div>
            <div
              style={{
                fontSize: "1.25rem",
                fontWeight: 500,
                color: "var(--white)",
              }}
            >
              Active
            </div>
          </div>
        </div>

        {/* Roster Section */}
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
            <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
              {team.players?.length || 0} players
            </span>
          </div>

          {!team.players?.length ? (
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
                No players on this team yet.
              </p>
              <button
                className="primary"
                onClick={() => setShowAddPlayer(true)}
              >
                Add First Player
              </button>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th
                    style={{
                      textAlign: "left",
                      padding: "1rem 1.5rem",
                      fontSize: "0.7rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      color: "var(--white-muted)",
                      borderBottom: "1px solid var(--grey)",
                      fontWeight: 500,
                      width: "80px",
                    }}
                  >
                    #
                  </th>
                  <th
                    style={{
                      textAlign: "left",
                      padding: "1rem 1.5rem",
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
                      padding: "1rem 1.5rem",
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
                  <th
                    style={{
                      textAlign: "right",
                      padding: "1rem 1.5rem",
                      fontSize: "0.7rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      color: "var(--white-muted)",
                      borderBottom: "1px solid var(--grey)",
                      fontWeight: 500,
                      width: "150px",
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {team.players.map((player, index) => (
                  <tr
                    key={player._id}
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
                        padding: "1rem 1.5rem",
                        borderBottom:
                          index < team.players.length - 1
                            ? "1px solid var(--grey)"
                            : "none",
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "1.5rem",
                        color: "var(--green)",
                      }}
                    >
                      {player.jerseyNumber}
                    </td>
                    <td
                      style={{
                        padding: "1rem 1.5rem",
                        borderBottom:
                          index < team.players.length - 1
                            ? "1px solid var(--grey)"
                            : "none",
                        fontWeight: 500,
                      }}
                    >
                      {player.name}
                    </td>
                    <td
                      style={{
                        padding: "1rem 1.5rem",
                        borderBottom:
                          index < team.players.length - 1
                            ? "1px solid var(--grey)"
                            : "none",
                        color: "var(--white-dim)",
                      }}
                    >
                      {player.contactInfo || "—"}
                    </td>
                    <td
                      style={{
                        padding: "1rem 1.5rem",
                        borderBottom:
                          index < team.players.length - 1
                            ? "1px solid var(--grey)"
                            : "none",
                        textAlign: "right",
                      }}
                    >
                      <button
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "var(--white-muted)",
                          cursor: "pointer",
                          padding: "0.25rem 0.5rem",
                          fontSize: "0.8rem",
                          marginRight: "0.5rem",
                        }}
                        onClick={() => openEditPlayer(player)}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.color = "var(--green)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color = "var(--white-muted)")
                        }
                      >
                        Edit
                      </button>
                      <button
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "var(--white-muted)",
                          cursor: "pointer",
                          padding: "0.25rem 0.5rem",
                          fontSize: "0.8rem",
                        }}
                        onClick={() =>
                          handleRemovePlayer(player._id, player.name)
                        }
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.color = "#ef4444")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color = "var(--white-muted)")
                        }
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Player Modal */}
      {showAddPlayer && (
        <CreateLeagueModal onClose={() => setShowAddPlayer(false)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "1.5rem",
              }}
            >
              ADD <span style={{ color: "var(--green)" }}>PLAYER</span>
            </h2>

            <form onSubmit={handleAddPlayer}>
              <div style={{ marginBottom: "1rem" }}>
                <label style={labelStyle}>Player Name</label>
                <input
                  type="text"
                  placeholder="Enter player name"
                  value={playerForm.name}
                  onChange={(e) =>
                    setPlayerForm({ ...playerForm, name: e.target.value })
                  }
                  style={{ width: "100%" }}
                  autoFocus
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={labelStyle}>Jersey Number</label>
                <input
                  type="number"
                  placeholder="#"
                  value={playerForm.jerseyNumber}
                  onChange={(e) =>
                    setPlayerForm({
                      ...playerForm,
                      jerseyNumber: e.target.value,
                    })
                  }
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={labelStyle}>Contact Info (Optional)</label>
                <input
                  type="text"
                  placeholder="Email or phone"
                  value={playerForm.contactInfo}
                  onChange={(e) =>
                    setPlayerForm({
                      ...playerForm,
                      contactInfo: e.target.value,
                    })
                  }
                  style={{ width: "100%" }}
                />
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
                  onClick={() => setShowAddPlayer(false)}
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
                  Add Player
                </button>
              </div>
            </form>
          </div>
        </CreateLeagueModal>
      )}

      {/* Edit Player Modal */}
      {showEditPlayer && (
        <CreateLeagueModal onClose={() => setShowEditPlayer(null)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "1.5rem",
              }}
            >
              EDIT <span style={{ color: "var(--green)" }}>PLAYER</span>
            </h2>

            <form onSubmit={handleEditPlayer}>
              <div style={{ marginBottom: "1rem" }}>
                <label style={labelStyle}>Player Name</label>
                <input
                  type="text"
                  value={editPlayerForm.name}
                  onChange={(e) =>
                    setEditPlayerForm({
                      ...editPlayerForm,
                      name: e.target.value,
                    })
                  }
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={labelStyle}>Jersey Number</label>
                <input
                  type="number"
                  value={editPlayerForm.jerseyNumber}
                  onChange={(e) =>
                    setEditPlayerForm({
                      ...editPlayerForm,
                      jerseyNumber: e.target.value,
                    })
                  }
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={labelStyle}>Contact Info</label>
                <input
                  type="text"
                  value={editPlayerForm.contactInfo}
                  onChange={(e) =>
                    setEditPlayerForm({
                      ...editPlayerForm,
                      contactInfo: e.target.value,
                    })
                  }
                  style={{ width: "100%" }}
                />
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
                  onClick={() => setShowEditPlayer(null)}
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

      {/* Assign Coach Modal */}
      {showAssignCoach && (
        <CreateLeagueModal onClose={() => setShowAssignCoach(false)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "1.5rem",
              }}
            >
              ASSIGN <span style={{ color: "var(--green)" }}>COACH</span>
            </h2>

            <form onSubmit={handleAssignCoach}>
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={labelStyle}>Coach Name</label>
                <input
                  type="text"
                  placeholder="Enter coach name (leave empty to remove)"
                  value={coachName}
                  onChange={(e) => setCoachName(e.target.value)}
                  style={{ width: "100%" }}
                  autoFocus
                />
                <p
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--white-muted)",
                    marginTop: "0.5rem",
                  }}
                >
                  Leave blank and save to remove the current coach.
                </p>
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
                  onClick={() => setShowAssignCoach(false)}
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
                  {coachName.trim() ? "Assign Coach" : "Remove Coach"}
                </button>
              </div>
            </form>
          </div>
        </CreateLeagueModal>
      )}

      {/* Team Config Modal */}
      {showConfig && (
        <CreateLeagueModal onClose={() => setShowConfig(false)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "1.5rem",
              }}
            >
              TEAM <span style={{ color: "var(--green)" }}>SETTINGS</span>
            </h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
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
                  setShowEditTeam(true);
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
                    Edit Team Name
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Change the team's display name
                  </div>
                </div>
              </button>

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
                  setShowAddPlayer(true);
                }}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="userPlus" size={20} color="var(--green)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Add Players
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Add new players to the roster
                  </div>
                </div>
              </button>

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
                  setShowAssignCoach(true);
                }}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="award" size={20} color="var(--green)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Assign Coach
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Set or change the team's head coach
                  </div>
                </div>
              </button>

              <button
                className="outline"
                style={{
                  padding: "1rem 1.5rem",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                }}
                onClick={() => toast.info("Send invites feature coming soon")}
              >
                <div
                  style={{
                    width: "24px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="mail" size={20} color="var(--green)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Send Invites
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Invite players via email link
                  </div>
                </div>
              </button>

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
                  handleDeleteTeam();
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
                    Delete Team
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--white-muted)",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    Permanently remove this team
                  </div>
                </div>
              </button>
            </div>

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

      {/* Edit Team Name Modal */}
      {showEditTeam && (
        <CreateLeagueModal onClose={() => setShowEditTeam(false)}>
          <div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.75rem",
                marginBottom: "1.5rem",
              }}
            >
              EDIT <span style={{ color: "var(--green)" }}>TEAM</span>
            </h2>

            <form onSubmit={handleUpdateTeam}>
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={labelStyle}>Team Name</label>
                <input
                  type="text"
                  value={teamNameEdit}
                  onChange={(e) => setTeamNameEdit(e.target.value)}
                  style={{ width: "100%" }}
                />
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
                  onClick={() => setShowEditTeam(false)}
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
    </div>
  );
};

export default TeamDetailPage;
