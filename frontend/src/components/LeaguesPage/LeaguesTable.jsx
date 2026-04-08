import { useNavigate } from "react-router-dom";

const LeaguesTable = ({ leagues }) => {
  const navigate = useNavigate();

  return (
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
            League Name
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
            Sport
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
            Teams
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
            Status
          </th>
        </tr>
      </thead>

      <tbody>
        {leagues.map((league) => (
          <tr
            key={league._id}
            style={{ transition: "background 0.15s", cursor: "pointer" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--slate)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            onClick={() => navigate(`/leagues/${league._id}`)}
          >
            <td
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--grey)",
                color: "var(--white)",
                fontWeight: 500,
              }}
            >
              {league.name}
            </td>
            <td
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--grey)",
                color: "var(--white-dim)",
              }}
            >
              {league.sportType}
            </td>
            <td
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--grey)",
                color: "var(--green)",
                fontWeight: 600,
              }}
            >
              {league.currentTeamCount || 0}
            </td>
            <td
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--grey)",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  padding: "0.25rem 0.75rem",
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  background: "rgba(0, 255, 135, 0.1)",
                  color: "var(--green)",
                  border: "1px solid rgba(0, 255, 135, 0.3)",
                }}
              >
                Active
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default LeaguesTable;
