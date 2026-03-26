import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useGameStore } from "../../stores/game.store";

const GameSchedule = () => {
  const { leagueId } = useParams();
  const { games, getGamesByLeagueId, isLoading, error } = useGameStore();

  useEffect(() => {
    if (leagueId) {
      getGamesByLeagueId(leagueId);
    }
  }, [leagueId, getGamesByLeagueId]);

  if (isLoading) return <div>Loading games...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h1>Game Schedule</h1>

      {games.length === 0 ? (
        <div>No games found.</div>
      ) : (
        games.map((game) => {
          if (game.isByeMatch) {
            const byeTeam =
              game.byeTeam?.name || game.byeTeam?.teamName || "Unknown Team";

            return (
              <div key={game._id}>
                Week {game.week}: {byeTeam} - BYE
              </div>
            );
          }

          const home =
            game.homeTeam?.name || game.homeTeam?.teamName || "Home Team";

          const away =
            game.awayTeam?.name || game.awayTeam?.teamName || "Away Team";

          return (
            <div key={game._id}>
              Week {game.week}: {home} vs {away}
            </div>
          );
        })
      )}
    </div>
  );
};

export default GameSchedule;
