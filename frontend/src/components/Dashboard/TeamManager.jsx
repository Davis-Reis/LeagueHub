import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTeamStore } from "../../stores/team.store";
import { useShallow } from "zustand/react/shallow";

const TeamManager = ({ league, onClose }) => {
  const [teamName, setTeamName] = useState("");
  const [playerForms, setPlayerForms] = useState({});

  const {
    teams,
    getLeagueTeams,
    createTeam,
    addPlayerToTeam,
  } = useTeamStore(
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
    <div style={{ minWidth: "700px", maxWidth: "900px", padding: "10px" }}>
      <h2 style={{ marginBottom: "16px" }}>Manage Teams — {league.name}</h2>

      <form
        onSubmit={handleCreateTeam}
        style={{
          display: "flex",
          gap: "10px",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <input
          type="text"
          placeholder="Enter team name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          style={{
            flex: 1,
            padding: "8px",
            border: "1px solid #ccc",
            borderRadius: "6px",
          }}
        />
        <button type="submit">Add Team</button>
      </form>

      {teams.length === 0 ? (
        <p>No teams added yet.</p>
      ) : (
        teams.map((team) => {
          const form = playerForms[team._id] || {};

          return (
            <div
              key={team._id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "14px",
                marginBottom: "18px",
                background: "#fafafa",
              }}
            >
              <h3 style={{ marginBottom: "10px" }}>{team.name}</h3>

              <div style={{ marginBottom: "12px" }}>
                <strong>Roster</strong>
                {team.players?.length ? (
                  <ul style={{ marginTop: "8px", paddingLeft: "20px" }}>
                    {team.players.map((player) => (
                      <li key={player._id}>
                        {player.name} — #{player.jerseyNumber}
                        {player.contactInfo ? ` — ${player.contactInfo}` : ""}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ marginTop: "8px" }}>No players added yet.</p>
                )}
              </div>

              <form
                onSubmit={(e) => handleAddPlayer(e, team._id)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 120px 1fr auto",
                  gap: "10px",
                  alignItems: "center",
                }}
              >
                <input
                  type="text"
                  placeholder="Player name"
                  value={form.name || ""}
                  onChange={(e) =>
                    handlePlayerFieldChange(team._id, "name", e.target.value)
                  }
                  style={{
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                  }}
                />

                <input
                  type="number"
                  placeholder="Jersey #"
                  value={form.jerseyNumber || ""}
                  onChange={(e) =>
                    handlePlayerFieldChange(
                      team._id,
                      "jerseyNumber",
                      e.target.value
                    )
                  }
                  style={{
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                  }}
                />

                <input
                  type="text"
                  placeholder="Contact info (optional)"
                  value={form.contactInfo || ""}
                  onChange={(e) =>
                    handlePlayerFieldChange(
                      team._id,
                      "contactInfo",
                      e.target.value
                    )
                  }
                  style={{
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                  }}
                />

                <button type="submit">Add Player</button>
              </form>
            </div>
          );
        })
      )}

      <div style={{ marginTop: "18px", textAlign: "right" }}>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default TeamManager;