import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTeamStore } from "../../stores/team.store";
import { useShallow } from "zustand/react/shallow";

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  background: "#fff",
  color: "#111827",
  boxSizing: "border-box",
};

const primaryButtonStyle = {
  padding: "10px 16px",
  border: "none",
  borderRadius: "8px",
  background: "#0f172a",
  color: "#fff",
  fontWeight: "600",
  cursor: "pointer",
};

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

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "700px",
        margin: "0 auto",
        padding: "10px 4px",
        boxSizing: "border-box",
      }}
    >
      <h2
        style={{
          margin: "0 0 18px 0",
          fontSize: "32px",
          fontWeight: "700",
          color: "#0f172a",
          textAlign: "center",
        }}
      >
        {league.name}
      </h2>

      <form
        onSubmit={handleCreateTeam}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          marginBottom: "24px",
        }}
      >
        <input
          type="text"
          placeholder="Enter team name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          style={inputStyle}
        />

        <div>
          <button type="submit" style={primaryButtonStyle}>
            Add Team
          </button>
        </div>
      </form>

      {teams.length === 0 ? (
        <p style={{ color: "#6b7280", textAlign: "center" }}>No teams added yet.</p>
      ) : (
        teams.map((team) => {
          const form = playerForms[team._id] || {};

          return (
            <div
              key={team._id}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: "14px",
                padding: "20px",
                marginBottom: "20px",
                background: "#f9fafb",
              }}
            >
              <h3
                style={{
                  margin: "0 0 14px 0",
                  fontSize: "22px",
                  fontWeight: "700",
                  color: "#0f172a",
                  textAlign: "center",
                }}
              >
                {team.name}
              </h3>

              <div style={{ marginBottom: "18px" }}>
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: "700",
                    marginBottom: "8px",
                    color: "#1f2937",
                    textAlign: "center",
                  }}
                >
                  Roster
                </div>

                {team.players?.length ? (
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "20px",
                      color: "#374151",
                      lineHeight: "1.7",
                    }}
                  >
                    {team.players.map((player) => (
                      <li key={player._id}>
                        {player.name} — #{player.jerseyNumber}
                        {player.contactInfo ? ` — ${player.contactInfo}` : ""}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p
                    style={{
                      margin: 0,
                      color: "#6b7280",
                      textAlign: "center",
                    }}
                  >
                    No players added yet.
                  </p>
                )}
              </div>

              <form
                onSubmit={(e) => handleAddPlayer(e, team._id)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <input
                  type="text"
                  placeholder="Player name"
                  value={form.name || ""}
                  onChange={(e) =>
                    handlePlayerFieldChange(team._id, "name", e.target.value)
                  }
                  style={inputStyle}
                />

                <input
                  type="number"
                  placeholder="Jersey #"
                  value={form.jerseyNumber || ""}
                  onChange={(e) =>
                    handlePlayerFieldChange(team._id, "jerseyNumber", e.target.value)
                  }
                  style={inputStyle}
                />

                <input
                  type="text"
                  placeholder="Contact info (optional)"
                  value={form.contactInfo || ""}
                  onChange={(e) =>
                    handlePlayerFieldChange(team._id, "contactInfo", e.target.value)
                  }
                  style={inputStyle}
                />

                <div>
                  <button type="submit" style={primaryButtonStyle}>
                    Add Player
                  </button>
                </div>
              </form>
            </div>
          );
        })
      )}

      <div style={{ marginTop: "20px", textAlign: "right" }}>
        <button type="button" onClick={onClose} style={primaryButtonStyle}>
          Close
        </button>
      </div>
    </div>
  );
};

export default TeamManager;