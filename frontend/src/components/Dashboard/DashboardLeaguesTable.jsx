import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

const DashboardLeaguesTable = ({ leagues, onDelete }) => {
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(null);
  const buttonRefs = useRef({});

  const handleMenuToggle = (league) => {
    if (openMenu?.id === league._id) {
      setOpenMenu(null);
      return;
    }
    const btn = buttonRefs.current[league._id];
    const rect = btn.getBoundingClientRect();
    setOpenMenu({
      id: league._id,
      x: rect.right,
      y: rect.bottom,
      league,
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
                width: "50px",
                borderBottom: "1px solid var(--grey)",
              }}
            ></th>
          </tr>
        </thead>
        <tbody>
          {leagues.map((league) => (
            <tr
              key={league._id}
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
              onClick={() => navigate(`/dashboard/leagues/${league._id}`)}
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
                  padding: "1rem 0.5rem",
                  borderBottom: "1px solid var(--grey)",
                }}
              >
                <button
                  data-menu-button
                  ref={(el) => (buttonRefs.current[league._id] = el)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMenuToggle(league);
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
          ))}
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
                navigate(`/dashboard/leagues/${openMenu.league._id}`);
                setOpenMenu(null);
              }}
            >
              Open
            </button>

            <button
              style={{ ...menuBtnStyle, color: "#ef4444" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "none";
              }}
              onClick={() => {
                onDelete(openMenu.league);
                setOpenMenu(null);
              }}
            >
              Delete
            </button>
          </div>,
          document.body,
        )}
    </>
  );
};

export default DashboardLeaguesTable;
