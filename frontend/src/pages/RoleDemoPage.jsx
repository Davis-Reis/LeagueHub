import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useLeagueRoleStore } from "../stores/leagueRole.store";

const RoleDummyPage = () => {
  const { leagueId } = useParams();

  const fetchMembership = useLeagueRoleStore((s) => s.fetchMembership);
  const getRole = useLeagueRoleStore((s) => s.getRole);
  const isLoading = useLeagueRoleStore((s) => s.isLoading);
  const error = useLeagueRoleStore((s) => s.error);

  const role = getRole(leagueId);

  useEffect(() => {
    if (leagueId) {
      fetchMembership(leagueId);
    }
  }, [leagueId, fetchMembership]);

  const isAdmin = role === "admin";
  const isPlayer = role === "player";

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Role Dummy Page</h1>
        <p className="text-neutral-400 mb-8">
          Testing your real membership system
        </p>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mb-6">
          <p className="text-sm text-neutral-400">League ID</p>
          <p className="font-medium">{leagueId}</p>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mb-6">
          <p className="text-sm text-neutral-400 mb-2">Current Role</p>

          {isLoading ? (
            <p>Loading membership...</p>
          ) : error ? (
            <p className="text-red-400">{error}</p>
          ) : role ? (
            <p className="text-yellow-400 font-semibold capitalize">{role}</p>
          ) : (
            <p className="text-neutral-400">No role found</p>
          )}
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mb-6">
          <h2 className="text-xl font-semibold mb-2">Shared Content</h2>
          <p className="text-neutral-300">
            Anyone with an active membership can see this section.
          </p>
        </div>

        {isAdmin && (
          <div className="bg-green-950 border border-green-800 rounded-xl p-4 mb-6">
            <h2 className="text-xl font-semibold mb-3">Admin Controls</h2>
            <div className="flex flex-wrap gap-3">
              <button className="px-4 py-2 rounded bg-green-600 hover:bg-green-500">
                Edit League
              </button>
              <button className="px-4 py-2 rounded bg-green-600 hover:bg-green-500">
                Generate Schedule
              </button>
              <button className="px-4 py-2 rounded bg-green-600 hover:bg-green-500">
                Manage Players
              </button>
            </div>
          </div>
        )}

        {isPlayer && (
          <div className="bg-blue-950 border border-blue-800 rounded-xl p-4 mb-6">
            <h2 className="text-xl font-semibold mb-3">Player View</h2>
            <p className="text-neutral-300">
              You can see league info, schedule, and standings, but you cannot
              manage the league.
            </p>
          </div>
        )}

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <h2 className="text-xl font-semibold mb-3">Game Example</h2>

          <div className="flex items-center justify-between border border-neutral-800 rounded-lg p-4">
            <div>
              <p className="font-medium">Wildcats vs Huskies</p>
              <p className="text-sm text-neutral-400">Friday • 7:00 PM</p>
            </div>

            {isAdmin ? (
              <button className="px-4 py-2 rounded bg-yellow-500 text-black font-medium">
                Edit Score
              </button>
            ) : (
              <span className="text-sm text-neutral-400">View only</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleDummyPage;
