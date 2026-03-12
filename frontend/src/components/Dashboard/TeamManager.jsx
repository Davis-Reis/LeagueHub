import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTeamStore } from "../../stores/team.store";
import { useShallow } from "zustand/react/shallow";

const TeamManager = ({ league, onClose }) => {
  const [teamName, setTeamName] = useState("");
  const [playerForms, setPlayerForms] = useState({});

  const { teams, getLeagueTeams, createTeam, addPlayerToTeam } = useTeamStore(
    useShallow((state) => ({
      teams: state.teams,
      getLeagueTeams: state.getLeagueTeams,
      createTeam: state.createTeam,
      addPlayerToTeam: state.addPlayerToTeam,
    }))
  );

  useEffect(() => {
    if (league?._id) {
      getLeagueTeams(league._id).catch((error) => {
        toast.error(error.message);
      });
    }
  }, [league?._id, getLeagueTeams]);

  const handleCreateTeam = async (e) => {
    e.preventDefault();

    if (!teamName.trim()) {
      toast.error("Team name is required.");
      return;
    }

    try {
      const result = await createTeam(league._id, { name: teamName.trim() });
      toast.success(result.message);
      setTeamName("");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handlePlayerFieldChange = (teamId, field, value) => {
    setPlayerForms((prev) => ({
      ...prev,
      [teamId]: {
        ...prev[teamId],
        [field]: value,
      },
    }));
  };

  const handleAddPlayer = async (e, teamId) => {
    e.preventDefault();

    const form = playerForms[teamId] || {};

    if (!form.name || !form.jerseyNumber) {
      toast.error("Player name and jersey number are required.");
      return;
    }

    try {
      const result = await addPlayerToTeam(teamId, {
        name: form.name,
        jerseyNumber: Number(form.jerseyNumber),
        contactInfo: form.contactInfo || "",
      });

      toast.success(result.message);

      setPlayerForms((prev) => ({
        ...prev,
        [teamId]: {
          name: "",
          jerseyNumber: "",
          contactInfo: "",
        },
      }));
    } catch (error) {
      toast.error(error.message);
    }
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.7rem",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: "var(--white-muted)",
    marginBottom: "0.5rem",
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "1.5rem" }}>
        <div
          style={{
            fontSize: "0.75rem",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--white-muted)",
            marginBottom: "0.25rem",
          }}
        >
          Managing Teams
        </div>
        <h2
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "1.75rem",
          }}
        >
          {league.name}
        </h2>
      </div>

      {/* Add Team Form */}
      <form
        onSubmit={handleCreateTeam}
        style={{
          display: "flex",
          gap: "0.75rem",
          marginBottom: "2rem",
          padding: "1.25rem",
          background: "var(--slate)",
          border: "1px solid var(--grey)",
        }}
      >
        <input
          type="text"
          placeholder="Enter team name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          style={{ flex: 1 }}
        />
        <button type="submit" className="primary" style={{ padding: "0.75rem 1.25rem" }}>
          + Add Team
        </button>
      </form>

      {/* Teams List */}
      {teams.length === 0 ? (
        <div
          style={{
            padding: "3rem",
            textAlign: "center",
            border: "1px dashed var(--grey)",
          }}
        >
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "3rem",
              color: "var(--green)",
              opacity: 0.2,
              marginBottom: "0.5rem",
            }}
          >
            0
          </div>
          <p style={{ color: "var(--white-muted)" }}>No teams added yet.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {teams.map((team) => {
            const form = playerForms[team._id] || {};

            return (
              <div
                key={team._id}
                style={{
                  border: "1px solid var(--grey)",
                  background: "var(--slate)",
                }}
              >
                {/* Team Header */}
                <div
                  style={{
                    padding: "1rem 1.25rem",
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
                      margin: 0,
                    }}
                  >
                    {team.name}
                  </h3>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--green)",
                      fontWeight: 600,
                    }}
                  >
                    {team.players?.length || 0} players
                  </span>
                </div>

                {/* Roster */}
                <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--grey)" }}>
                  <div style={labelStyle}>Roster</div>

                  {team.players?.length ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {team.players.map((player) => (
                        <div
                          key={player._id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "1rem",
                            padding: "0.5rem 0",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "'Bebas Neue', sans-serif",
                              fontSize: "1.25rem",
                              color: "var(--green)",
                              minWidth: "40px",
                            }}
                          >
                            #{player.jerseyNumber}
                          </span>
                          <span style={{ color: "var(--white)", fontWeight: 500 }}>
                            {player.name}
                          </span>
                          {player.contactInfo && (
                            <span style={{ color: "var(--white-muted)", fontSize: "0.875rem" }}>
                              {player.contactInfo}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: "var(--white-muted)", margin: 0 }}>
                      No players added yet.
                    </p>
                  )}
                </div>

                {/* Add Player Form */}
                <form
                  onSubmit={(e) => handleAddPlayer(e, team._id)}
                  style={{ padding: "1rem 1.25rem" }}
                >
                  <div style={labelStyle}>Add Player</div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto auto",
                      gap: "0.75rem",
                      alignItems: "end",
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Player name"
                      value={form.name || ""}
                      onChange={(e) =>
                        handlePlayerFieldChange(team._id, "name", e.target.value)
                      }
                    />
                    <input
                      type="number"
                      placeholder="#"
                      value={form.jerseyNumber || ""}
                      onChange={(e) =>
                        handlePlayerFieldChange(team._id, "jerseyNumber", e.target.value)
                      }
                      style={{ width: "70px" }}
                    />
                    <button
                      type="submit"
                      className="primary"
                      style={{ padding: "0.75rem 1rem" }}
                    >
                      Add
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Contact info (optional)"
                    value={form.contactInfo || ""}
                    onChange={(e) =>
                      handlePlayerFieldChange(team._id, "contactInfo", e.target.value)
                    }
                    style={{ marginTop: "0.75rem", width: "100%" }}
                  />
                </form>
              </div>
            );
          })}
        </div>
      )}

      {/* Close Button */}
      <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "flex-end" }}>
        <button type="button" onClick={onClose} className="outline" style={{ padding: "0.75rem 1.5rem" }}>
          Close
        </button>
      </div>
    </div>
  );
};

export default TeamManager;
