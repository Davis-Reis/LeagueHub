import { useEffect, useState } from "react";

const LeagueForm = ({ league, onSubmit, onClose }) => {
  const [name, setName] = useState("");
  const [sportType, setSportType] = useState("");
  const [maxTeamCount, setMaxTeamCount] = useState("");
  const [seasonStart, setSeasonStart] = useState("");
  const [seasonEnd, setSeasonEnd] = useState("");

  useEffect(() => {
    if (league) {
      setName(league.name || "");
      setSportType(league.sportType || "");
      setMaxTeamCount(league.maxTeamCount || "");
      setSeasonStart(league.seasonStart ? league.seasonStart.split("T")[0] : "");
      setSeasonEnd(league.seasonEnd ? league.seasonEnd.split("T")[0] : "");
    }
  }, [league]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit({ name, sportType, seasonStart, seasonEnd, maxTeamCount });
    onClose();
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: "var(--white-muted)",
    marginBottom: "0.5rem",
  };

  return (
    <div>
      <h2
        style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "1.75rem",
          marginBottom: "1.5rem",
        }}
      >
        {league ? "EDIT" : "CREATE"} <span style={{ color: "var(--green)" }}>LEAGUE</span>
      </h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "1rem" }}>
          <label style={labelStyle}>League Name</label>
          <input
            type="text"
            placeholder="Enter league name"
            value={name}
            required
            onChange={(e) => setName(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={labelStyle}>Sport Type</label>
          <select
            value={sportType}
            required
            onChange={(e) => setSportType(e.target.value)}
            style={{ width: "100%" }}
          >
            <option value="">Select sport</option>
            <option value="Soccer">Soccer</option>
            <option value="Volleyball">Volleyball</option>
            <option value="Football">Football</option>
            <option value="Basketball">Basketball</option>
            <option value="Baseball">Baseball</option>
            <option value="Hockey">Hockey</option>
            <option value="Tennis">Tennis</option>
          </select>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={labelStyle}>Max Teams</label>
          <input
            type="number"
            placeholder="Number of teams"
            value={maxTeamCount}
            required
            min="2"
            onChange={(e) => setMaxTeamCount(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
          <div>
            <label style={labelStyle}>Season Start</label>
            <input
              type="date"
              value={seasonStart}
              required
              onChange={(e) => setSeasonStart(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>

          <div>
            <label style={labelStyle}>Season End</label>
            <input
              type="date"
              value={seasonEnd}
              required
              onChange={(e) => setSeasonEnd(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onClose}
            className="outline"
            style={{ padding: "0.75rem 1.5rem" }}
          >
            Cancel
          </button>

          <button type="submit" className="primary" style={{ padding: "0.75rem 1.5rem" }}>
            {league ? "Update" : "Create"} League
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeagueForm;
