// List of created leagues made by the user. Displayed in Dashboard page
import { useState } from "react";
const DashboardLeaguesTable = ({ leagues, onEdit, onDelete }) => {
  const [openMenuId, setOpenMenuId] = useState(null);
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          <th className="border-b p-2 text-left">League Name</th>
          <th className="border-b p-2 text-left">Sport</th>
          <th className="border-b p-2 text-left">Teams</th>
          <th className="border-b p-2 text-left">Config</th>
        </tr>
      </thead>

      <tbody>
        {leagues.map((league) => (
          <tr
            key={league._id}
            className="hover:bg-gray-50 relative group"
          >
            <td className="p-2">{league.name}</td>
            <td className="p-2">{league.sportType}</td>
            <td className="p-2">{league.currentTeamCount}</td>

            {/* Config cell */}
            <td className="p-2 relative">
              {/* Three-dot button shows only on hover */}
              <button
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() =>
                  setOpenMenuId(openMenuId === league._id ? null : league._id)
                }
              >
                ⋮
              </button>

              {/* Dropdown menu */}
              {openMenuId === league._id && (
                <div className="absolute right-0 top-full mt-1 w-36 bg-white border rounded shadow-lg z-10">
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={() => onEdit(league)}
                  >
                    Edit League
                  </button>
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-500"
                    onClick={() => onDelete(league)}
                  >
                    Delete League
                  </button>
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default DashboardLeaguesTable;