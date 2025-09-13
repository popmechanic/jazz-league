import { useAccount } from "jazz-tools/react";
import { JazzAccount, League, getTeamRecord } from "../schema";
import { Group } from "jazz-tools";

export function LeagueOverview() {
  const { me } = useAccount(JazzAccount, {
    resolve: {
      root: {
        myLeague: {
          teams: true,
          games: true,
        },
      },
    },
  });

  const createNewLeague = () => {
    if (!me) return;
    
    const group = Group.create();
    group.addMember("everyone", "reader");
    
    const newLeague = League.create(
      {
        name: "Spring 2025 Season",
        season: "Spring 2025",
        startDate: new Date("2025-03-01"),
        endDate: new Date("2025-06-30"),
        teams: [],
        games: [],
        practices: [],
        leagueRules: "Standard Little League rules apply",
        contactEmail: (me.profile?.name || "user") + "@example.com",
        contactPhone: "",
      },
      group
    );

    me.root!.$jazz.set("myLeague", newLeague);
  };

  const league = me?.root?.myLeague;

  if (!league) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          No League Created Yet
        </h2>
        <p className="text-gray-600 mb-6">
          Create your first league to get started managing teams and games.
        </p>
        <button
          onClick={createNewLeague}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Create New League
        </button>
      </div>
    );
  }

  const upcomingGames = league.games
    ? [...league.games]
        .filter(game => game && game.gameStatus === "scheduled")
        .sort((a, b) => (a?.scheduledDate?.getTime() || 0) - (b?.scheduledDate?.getTime() || 0))
        .slice(0, 5)
    : [];

  const totalPlayers = league.teams?.reduce(
    (sum, team) => sum + (team?.players?.length || 0),
    0
  ) || 0;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {league.name}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-sm text-blue-600 font-medium">Season</div>
            <div className="text-2xl font-bold text-blue-900">
              {league.season}
            </div>
            <div className="text-sm text-blue-600 mt-1">
              {league.startDate.toLocaleDateString()} - {league.endDate.toLocaleDateString()}
            </div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-sm text-green-600 font-medium">Teams</div>
            <div className="text-2xl font-bold text-green-900">
              {league.teams?.length || 0}
            </div>
            <div className="text-sm text-green-600 mt-1">
              {totalPlayers} total players
            </div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="text-sm text-purple-600 font-medium">Games</div>
            <div className="text-2xl font-bold text-purple-900">
              {league.games?.length || 0}
            </div>
            <div className="text-sm text-purple-600 mt-1">
              {league.games?.filter(g => g && g.gameStatus === "completed").length || 0} completed
            </div>
          </div>
        </div>
      </div>

      {league.teams && league.teams.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              League Standings
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Team
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Division
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Record
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Win %
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Players
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {[...league.teams]
                  .filter(team => team != null)
                  .sort((a, b) => {
                    const aWinPct = (a.wins || 0) / ((a.wins || 0) + (a.losses || 0)) || 0;
                    const bWinPct = (b.wins || 0) / ((b.wins || 0) + (b.losses || 0)) || 0;
                    return bWinPct - aWinPct;
                  })
                  .map((team, index) => {
                    const winPct = (team.wins || 0) / ((team.wins || 0) + (team.losses || 0)) || 0;
                    return (
                      <tr key={team?.$jazz.id || `team-${index}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div
                              className="w-3 h-3 rounded-full mr-3"
                              style={{ backgroundColor: team.teamColor }}
                            />
                            <div className="text-sm font-medium text-gray-900">
                              {team.name}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {team.division}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {getTeamRecord(team)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(winPct * 100).toFixed(0)}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {team.players?.length || 0}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {upcomingGames.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              Upcoming Games
            </h3>
          </div>
          <div className="divide-y divide-gray-200">
            {upcomingGames.map((game, index) => (
              <div key={game?.$jazz.id || `game-${index}`} className="px-6 py-4">
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {game?.homeTeamName || ''} vs {game?.awayTeamName || ''}
                    </div>
                    <div className="text-sm text-gray-500">
                      {game?.scheduledDate?.toLocaleDateString() || ''} at {game?.scheduledTime || ''}
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {game?.field || ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}