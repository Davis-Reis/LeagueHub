import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

const DashboardTeamsTable = ({ teams, onLeaveTeam }) => {
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(null);
  const buttonRefs = useRef({});

  const handleMenuToggle = (team) => {
    if (openMenu?.id === team._id) {
      setOpenMenu(null);
      return;
    }

    const btn = buttonRefs.current[team._id];
    const rect = btn.getBoundingClientRect();

    setOpenMenu({
      id: team._id,
      x: rect.right,
      y: rect.bottom,
      team,
    });
  };

  useEffect(() => {
    const close = (e) => {
      if (e.target.closest("[data-menu-button]")) return;
      if (e.target.closest("[data-menu-popup]")) return;
      setOpenMenu(null);
    };

    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const menuBtnStyle = {
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "0.625rem 1rem",
    fontSize: "0.8rem",
    fontWeight: "500",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "var(--white-dim)",
    textTransform: "none",
    letterSpacing: "normal",
    transition: "background 0.15s, color 0.15s",
  };

  return (
    <>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {["Team Name", "League", "Sport", "Role", ""].map((h) => (
              <th
                key={h}
                style={{
                  textAlign: "left",
                  padding: "1rem 1.25rem",
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "var(--white-muted)",
                  borderBottom: "1px solid var(--grey)",
                  fontWeight: 500,
                  ...(h === "" ? { width: "50px" } : {}),
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {teams.map((team) => {
            const leagueId = team.league?._id;
            const teamUrl = leagueId
              ? `/dashboard/league/${leagueId}/team/${team._id}`
              : `/teams/${team._id}`;
            const role = team.myRole || "player";

            return (
              <tr
                key={team._id}
                style={{
                  transition: "background 0.15s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--slate)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
                onClick={() => navigate(teamUrl)}
              >
                <td
                  style={{
                    padding: "1rem 1.25rem",
                    borderBottom: "1px solid var(--grey)",
                    color: "var(--white)",
                    fontWeight: 500,
                  }}
                >
                  {team.name}
                </td>

                <td
                  style={{
                    padding: "1rem 1.25rem",
                    borderBottom: "1px solid var(--grey)",
                    color: "var(--white-dim)",
                  }}
                >
                  {team.league?.name || "—"}
                </td>

                <td
                  style={{
                    padding: "1rem 1.25rem",
                    borderBottom: "1px solid var(--grey)",
                    color: "var(--green)",
                    fontWeight: 600,
                  }}
                >
                  {team.league?.sportType || "—"}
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
                      padding: "0.2rem 0.6rem",
                      fontSize: "0.7rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      fontWeight: 600,
                      background:
                        role === "coach"
                          ? "rgba(59,130,246,0.15)"
                          : "rgba(168,85,247,0.15)",
                      color: role === "coach" ? "#3b82f6" : "#a855f7",
                      border: `1px solid ${
                        role === "coach"
                          ? "rgba(59,130,246,0.3)"
                          : "rgba(168,85,247,0.3)"
                      }`,
                    }}
                  >
                    {role}
                  </span>
                </td>

                <td
                  style={{
                    padding: "1rem 0.5rem",
                    borderBottom: "1px solid var(--grey)",
                  }}
                >
                  <button
                    data-menu-button
                    ref={(el) => (buttonRefs.current[team._id] = el)}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMenuToggle(team);
                    }}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "var(--white-muted)",
                      fontSize: "1.25rem",
                      cursor: "pointer",
                      padding: "0.25rem 0.5rem",
                      lineHeight: 1,
                      transition: "color 0.15s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--white)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--white-muted)")
                    }
                  >
                    ⋮
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {openMenu &&
        createPortal(
          <div
            data-menu-popup
            style={{
              position: "fixed",
              top: openMenu.y + 4,
              left: openMenu.x - 160,
              minWidth: "160px",
              background: "var(--charcoal)",
              border: "1px solid var(--grey)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
              zIndex: 9999,
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              style={menuBtnStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--slate)";
                e.currentTarget.style.color = "var(--white)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "none";
                e.currentTarget.style.color = "var(--white-dim)";
              }}
              onClick={() => {
                const lid = openMenu.team.league?._id;
                const url = lid
                  ? `/dashboard/league/${lid}/team/${openMenu.team._id}`
                  : `/teams/${openMenu.team._id}`;
                navigate(url);
                setOpenMenu(null);
              }}
            >
              Open
            </button>

            {openMenu.team.myRole === "player" && (
              <button
                style={{ ...menuBtnStyle, color: "#ef4444" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "none";
                }}
                onClick={() => {
                  onLeaveTeam(openMenu.team);
                  setOpenMenu(null);
                }}
              >
                Leave Team
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  );
};

export default DashboardTeamsTable;
