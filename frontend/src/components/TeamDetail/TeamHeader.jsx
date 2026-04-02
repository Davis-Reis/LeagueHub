import { backButtonStyle } from "./teamDetail.utils";

const TeamHeader = ({
  league,
  team,
  leagueId,
  navigate,
  onOpenSettings,
  onOpenAddPlayer,
}) => {
  return (
    <>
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
            onClick={() => navigate(`/dashboard/league/${leagueId}`)}
          >
            {league.name}
          </span>
          <span style={{ color: "var(--white-muted)" }}>/</span>
          <span style={{ color: "var(--green)" }}>{team.name}</span>
        </div>
      </div>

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
          {onOpenSettings && (
            <button
              className="outline"
              onClick={onOpenSettings}
              style={{ padding: "0.875rem 1.5rem" }}
            >
              ⚙ Settings
            </button>
          )}

          {onOpenAddPlayer && (
            <button
              className="primary"
              onClick={onOpenAddPlayer}
              style={{ padding: "0.875rem 1.5rem" }}
            >
              + Add Player
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default TeamHeader;
