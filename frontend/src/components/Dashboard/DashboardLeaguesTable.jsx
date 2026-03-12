// List of created leagues made by the user. Displayed in Dashboard page
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const DashboardLeaguesTable = ({ leagues, onEdit, onDelete, onManageTeams }) => {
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
      // use viewport-relative coords since portal uses `fixed`
      x: rect.right,
      y: rect.bottom,
      league,
    });
  };

  useEffect(() => {
  const close = (e) => {
    // if clicking one of the menu buttons, do not close immediately
    if (e.target.closest("[data-menu-button]")) return;
    if (e.target.closest("[data-menu-popup]")) return;

    setOpenMenu(null);
  };

  document.addEventListener("mousedown", close);
  return () => document.removeEventListener("mousedown", close);
}, []);

  // Shared reset for menu buttons — neutralizes any global button CSS
  const menuBtnBase = {
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "6px 14px",
    fontSize: "13px",
    fontWeight: "400",
    lineHeight: "1.4",
    background: "none",
    border: "none",
    cursor: "pointer",
  };

  return (
    <>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="text-xs uppercase tracking-wider text-gray-400">
            <th className="border-b border-gray-100 pb-2 px-2 text-left font-medium">League Name</th>
            <th className="border-b border-gray-100 pb-2 px-2 text-left font-medium">Sport</th>
            <th className="border-b border-gray-100 pb-2 px-2 text-left font-medium">Teams</th>
            <th className="border-b border-gray-100 pb-2 px-2 w-8"></th>
          </tr>
        </thead>
        <tbody>
          {leagues.map((league) => (
            <tr key={league._id} className="group hover:bg-gray-50 transition-colors">
              <td className="py-2.5 px-2">{league.name}</td>
              <td className="py-2.5 px-2 text-gray-500">{league.sportType}</td>
              <td className="py-2.5 px-2 text-gray-500">{league.currentTeamCount}</td>
              <td className="py-2.5 px-2">
                <button
                  data-menu-button
                  ref={(el) => (buttonRefs.current[league._id] = el)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-400 leading-none"
                  style={{ fontSize: "18px" }}
                  onClick={() => handleMenuToggle(league)}
                >
                  ⋮
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {openMenu && createPortal(
        <div
          data-menu-popup
          style={{
            position: "fixed",
            top: openMenu.y + 4,
            left: openMenu.x - 140, // align right edge to button
            minWidth: "140px",
            background: "white",
            border: "1px solid rgba(0,0,0,0.1)",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            zIndex: 9999,
            animation: "menuIn 0.08s ease-out",
            transformOrigin: "top right",
            overflow: "hidden",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <style>{`@keyframes menuIn { from { opacity:0; transform:scale(0.95); } to { opacity:1; transform:scale(1); } }`}</style>
        <button
          style={{ ...menuBtnBase, color: "#374151" }}
          onMouseEnter={(e) => e.currentTarget.style.background = "#f3f4f6"}
          onMouseLeave={(e) => e.currentTarget.style.background = "none"}
          onClick={() => { onManageTeams(openMenu.league); setOpenMenu(null); }}
        >
        Manage Teams
        </button>

        <button
          style={{ ...menuBtnBase, color: "#374151" }}
          onMouseEnter={(e) => e.currentTarget.style.background = "#f3f4f6"}
          onMouseLeave={(e) => e.currentTarget.style.background = "none"}
          onClick={() => { onEdit(openMenu.league); setOpenMenu(null); }}
        >
        Edit league
        </button>
          <button
            style={{ ...menuBtnBase, color: "#ef4444" }}
            onMouseEnter={(e) => e.currentTarget.style.background = "#f3f4f6"}
            onMouseLeave={(e) => e.currentTarget.style.background = "none"}
            onClick={() => { onDelete(openMenu.league); setOpenMenu(null); }}
          >
            Archive
          </button>
        </div>,
        document.body
      )}
    </>
  );
};

export default DashboardLeaguesTable;