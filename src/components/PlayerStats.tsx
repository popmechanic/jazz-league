import { useAccount } from "jazz-tools/react";
import { JazzAccount, calculateBattingAverage, calculateERA } from "../schema";

export function PlayerStats() {
  const { me } = useAccount(JazzAccount, {
    resolve: {
      root: {
        myLeague: {
          teams: true
        }
      }
    }
  });

  const league = me?.root?.myLeague;
  const allPlayers = league?.teams?.flatMap(team => 
    team?.players?.map(player => ({
      ...player,
      originalPlayer: player,
      teamName: team?.name || '',
      teamColor: team?.teamColor || '#0066CC'
    })) || []
  ) || [];

  // Sort players by batting average
  const sortedByAverage = [...allPlayers]
    .filter(p => p.stats && p.stats.atBats > 0)
    .sort((a, b) => {
      const avgA = a.stats!.hits / a.stats!.atBats;
      const avgB = b.stats!.hits / b.stats!.atBats;
      return avgB - avgA;
    });

  // Sort pitchers by ERA
  const pitchers = [...allPlayers]
    .filter(p => p.stats && p.stats.pitchingInnings > 0)
    .sort((a, b) => {
      const eraA = (a.stats!.earnedRuns * 9) / a.stats!.pitchingInnings;
      const eraB = (b.stats!.earnedRuns * 9) / b.stats!.pitchingInnings;
      return eraA - eraB;
    });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Player Statistics</h2>
          <p className="text-sm text-gray-500 mt-1">
            League-wide player performance and rankings
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Batting Leaders */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              Batting Leaders
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Player
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Team
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    AVG
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    H/AB
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedByAverage.slice(0, 10).map((player, index) => (
                  <tr key={player?.originalPlayer?.$jazz.id || `batting-${index}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {player.firstName} {player.lastName}
                      </div>
                      {player.jerseyNumber && (
                        <div className="text-xs text-gray-500">#{player.jerseyNumber}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div
                          className="w-2 h-2 rounded-full mr-2"
                          style={{ backgroundColor: player.teamColor }}
                        />
                        <span className="text-sm text-gray-500">{player.teamName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      {calculateBattingAverage(player.stats!)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {player.stats!.hits}/{player.stats!.atBats}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sortedByAverage.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No batting statistics available yet
              </div>
            )}
          </div>
        </div>

        {/* Pitching Leaders */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              Pitching Leaders
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Player
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Team
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ERA
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    W-L
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pitchers.slice(0, 10).map((player, index) => (
                  <tr key={player?.originalPlayer?.$jazz.id || `pitching-${index}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {player.firstName} {player.lastName}
                      </div>
                      {player.jerseyNumber && (
                        <div className="text-xs text-gray-500">#{player.jerseyNumber}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div
                          className="w-2 h-2 rounded-full mr-2"
                          style={{ backgroundColor: player.teamColor }}
                        />
                        <span className="text-sm text-gray-500">{player.teamName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      {calculateERA(player.stats!)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {player.stats!.wins}-{player.stats!.losses}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pitchers.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No pitching statistics available yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full Stats Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            Complete Statistics
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50">
                  Player
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Team
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  G
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  AB
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  H
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  R
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  RBI
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  AVG
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  BB
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SO
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SB
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  E
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {allPlayers.map((player, index) => (
                <tr key={player?.originalPlayer?.$jazz.id || `player-${index}`}>
                  <td className="px-6 py-4 whitespace-nowrap sticky left-0 bg-white">
                    <div className="text-sm font-medium text-gray-900">
                      {player.firstName} {player.lastName}
                    </div>
                    {player.jerseyNumber && (
                      <div className="text-xs text-gray-500">#{player.jerseyNumber}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div
                        className="w-2 h-2 rounded-full mr-2"
                        style={{ backgroundColor: player.teamColor }}
                      />
                      <span className="text-sm text-gray-500">{player.teamName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.gamesPlayed || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.atBats || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.hits || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.runs || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.rbis || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center font-semibold text-gray-900">
                    {player.stats ? calculateBattingAverage(player.stats) : ".000"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.walks || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.strikeouts || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.stolenBases || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {player.stats?.errors || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {allPlayers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No players in the league yet. Add teams and players to see statistics.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}