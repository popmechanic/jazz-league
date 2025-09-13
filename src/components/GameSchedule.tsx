import { useState } from "react";
import { useAccount } from "jazz-tools/react";
import { JazzAccount, Game, Inning } from "../schema";
import { Group } from "jazz-tools";

export function GameSchedule() {
  const { me } = useAccount(JazzAccount, {
    resolve: {
      root: {
        myLeague: {
          teams: true,
          games: true
        }
      }
    }
  });

  const [showNewGameForm, setShowNewGameForm] = useState(false);
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [newGameData, setNewGameData] = useState({
    homeTeamId: "",
    awayTeamId: "",
    scheduledDate: new Date().toISOString().split('T')[0],
    scheduledTime: "18:00",
    field: "",
    umpire: ""
  });

  const league = me?.root?.myLeague;
  const teams = league?.teams || [];
  const games = league?.games || [];

  const createGame = () => {
    console.log("Creating game with data:", newGameData);
    
    if (!league) {
      console.error("No league found");
      return;
    }
    
    if (!newGameData.homeTeamId || !newGameData.awayTeamId || !newGameData.field) {
      console.error("Missing required fields", { 
        homeTeamId: newGameData.homeTeamId, 
        awayTeamId: newGameData.awayTeamId,
        field: newGameData.field 
      });
      return;
    }
    
    console.log("Available teams:", teams.map(t => ({ id: t?.$jazz.id, name: t?.name })));
    console.log("Looking for teams with IDs:", { home: newGameData.homeTeamId, away: newGameData.awayTeamId });
    
    const homeTeam = teams.find(t => t && t.$jazz && t.$jazz.id === newGameData.homeTeamId);
    const awayTeam = teams.find(t => t && t.$jazz && t.$jazz.id === newGameData.awayTeamId);
    
    if (!homeTeam || !awayTeam) {
      console.error("Teams not found", { 
        homeTeam, 
        awayTeam,
        searchedHomeId: newGameData.homeTeamId,
        searchedAwayId: newGameData.awayTeamId,
        availableTeamIds: teams.map(t => t?.$jazz.id)
      });
      return;
    }
    
    const group = Group.create();
    group.addMember("everyone", "reader");
    
    const newGame = Game.create(
      {
        homeTeamId: newGameData.homeTeamId,
        awayTeamId: newGameData.awayTeamId,
        homeTeamName: homeTeam.name,
        awayTeamName: awayTeam.name,
        scheduledDate: new Date(newGameData.scheduledDate),
        scheduledTime: newGameData.scheduledTime,
        field: newGameData.field,
        gameStatus: "scheduled",
        homeScore: 0,
        awayScore: 0,
        innings: [],
        notes: "",
        umpire: newGameData.umpire,
        weatherConditions: ""
      },
      group
    );

    if (!league.games) {
      console.error("League games array is not initialized");
      return;
    }
    league.games.$jazz.push(newGame);
    
    console.log("Game created successfully!", newGame);
    
    setNewGameData({
      homeTeamId: "",
      awayTeamId: "",
      scheduledDate: new Date().toISOString().split('T')[0],
      scheduledTime: "18:00",
      field: "",
      umpire: ""
    });
    setShowNewGameForm(false);
  };

  const startGame = (game: typeof games[0]) => {
    if (!game) return;
    game.$jazz.set("gameStatus", "in_progress");
    
    // Create 9 innings for a standard game
    const group = Group.create();
    group.addMember("everyone", "reader");
    
    for (let i = 1; i <= 9; i++) {
      const inning = Inning.create(
        {
          inningNumber: i,
          topRuns: 0,
          bottomRuns: 0,
          notes: ""
        },
        group
      );
      game.innings!.$jazz.push(inning);
    }
  };

  const completeGame = (game: typeof games[0]) => {
    if (!game) return;
    game.$jazz.set("gameStatus", "completed");
    
    // Update team records
    const homeTeam = teams.find(t => t && t.$jazz && t.$jazz.id === game.homeTeamId);
    const awayTeam = teams.find(t => t && t.$jazz && t.$jazz.id === game.awayTeamId);
    
    if (homeTeam && awayTeam) {
      if (game.homeScore > game.awayScore) {
        homeTeam.$jazz.set("wins", (homeTeam.wins || 0) + 1);
        awayTeam.$jazz.set("losses", (awayTeam.losses || 0) + 1);
      } else if (game.awayScore > game.homeScore) {
        awayTeam.$jazz.set("wins", (awayTeam.wins || 0) + 1);
        homeTeam.$jazz.set("losses", (homeTeam.losses || 0) + 1);
      } else {
        homeTeam.$jazz.set("ties", (homeTeam.ties || 0) + 1);
        awayTeam.$jazz.set("ties", (awayTeam.ties || 0) + 1);
      }
    }
  };

  const updateInningScore = (game: typeof games[0], inningIndex: number, isTop: boolean, runs: number) => {
    if (!game || !game.innings || !game.innings[inningIndex]) return;
    
    const inning = game.innings[inningIndex];
    if (isTop) {
      inning.$jazz.set("topRuns", runs);
      const totalAway = game.innings.reduce((sum, i) => sum + (i?.topRuns || 0), 0);
      game.$jazz.set("awayScore", totalAway);
    } else {
      inning.$jazz.set("bottomRuns", runs);
      const totalHome = game.innings.reduce((sum, i) => sum + (i?.bottomRuns || 0), 0);
      game.$jazz.set("homeScore", totalHome);
    }
  };

  const currentGame = games.find(g => g && g.$jazz && g.$jazz.id === selectedGame);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Game Schedule</h2>
          <button
            onClick={() => setShowNewGameForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Schedule New Game
          </button>
        </div>

        {showNewGameForm && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-4">Schedule Game</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                value={newGameData.homeTeamId}
                onChange={(e) => setNewGameData({...newGameData, homeTeamId: e.target.value})}
                className="px-3 py-2 border rounded-md"
              >
                <option key="placeholder-home" value="">Select Home Team</option>
                {teams.map((team, index) => {
                  const teamId = team?.$jazz.id || `team-${index}`;
                  console.log("Team in dropdown:", { team, teamId, hasId: team?.$jazz.id, name: team?.name });
                  return (
                    <option key={teamId} value={teamId}>
                      {team?.name || `Team ${index + 1}`}
                    </option>
                  );
                })}
              </select>
              <select
                value={newGameData.awayTeamId}
                onChange={(e) => setNewGameData({...newGameData, awayTeamId: e.target.value})}
                className="px-3 py-2 border rounded-md"
              >
                <option key="placeholder-away" value="">Select Away Team</option>
                {teams.filter(t => t && t.$jazz && t.$jazz.id && t.$jazz.id !== newGameData.homeTeamId).map((team, index) => (
                  <option key={team?.$jazz.id || `team-away-${index}`} value={team?.$jazz.id || ''}>
                    {team?.name || ''}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={newGameData.scheduledDate}
                onChange={(e) => setNewGameData({...newGameData, scheduledDate: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
              <input
                type="time"
                value={newGameData.scheduledTime}
                onChange={(e) => setNewGameData({...newGameData, scheduledTime: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
              <input
                type="text"
                placeholder="Field"
                value={newGameData.field}
                onChange={(e) => setNewGameData({...newGameData, field: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
              <input
                type="text"
                placeholder="Umpire"
                value={newGameData.umpire}
                onChange={(e) => setNewGameData({...newGameData, umpire: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={() => setShowNewGameForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={createGame}
                disabled={!newGameData.homeTeamId || !newGameData.awayTeamId || !newGameData.field}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                Schedule Game
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {[...games]
            .sort((a, b) => (a?.scheduledDate?.getTime() || 0) - (b?.scheduledDate?.getTime() || 0))
            .map((game, index) => (
            <div
              key={game?.$jazz.id || `game-${index}`}
              className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                selectedGame === game?.$jazz.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => game && setSelectedGame(game.$jazz.id)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-2 py-1 text-xs rounded ${
                      game?.gameStatus === "completed" ? "bg-gray-100 text-gray-700" :
                      game?.gameStatus === "in_progress" ? "bg-green-100 text-green-700" :
                      game?.gameStatus === "postponed" ? "bg-yellow-100 text-yellow-700" :
                      game?.gameStatus === "cancelled" ? "bg-red-100 text-red-700" :
                      "bg-blue-100 text-blue-700"
                    }`}>
                      {game?.gameStatus?.replace('_', ' ').toUpperCase() || 'SCHEDULED'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {game?.scheduledDate?.toLocaleDateString() || ''} at {game?.scheduledTime || ''}
                    </span>
                  </div>
                  <div className="text-lg font-semibold">
                    {game?.awayTeamName || ''} @ {game?.homeTeamName || ''}
                  </div>
                  {game?.gameStatus === "completed" && (
                    <div className="text-2xl font-bold mt-2">
                      {game?.awayScore || 0} - {game?.homeScore || 0}
                    </div>
                  )}
                  <div className="text-sm text-gray-500 mt-1">
                    {game?.field || ''} {game?.umpire && `• Umpire: ${game.umpire}`}
                  </div>
                </div>
                <div className="space-y-2">
                  {game?.gameStatus === "scheduled" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startGame(game);
                      }}
                      className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                    >
                      Start Game
                    </button>
                  )}
                  {game?.gameStatus === "in_progress" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        completeGame(game);
                      }}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Complete Game
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {currentGame && currentGame.gameStatus === "in_progress" && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4">
            {currentGame.awayTeamName} @ {currentGame.homeTeamName} - Live Scoring
          </h3>
          
          <div className="mb-6">
            <div className="text-3xl font-bold text-center">
              {currentGame.awayScore} - {currentGame.homeScore}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Team</th>
                  {currentGame.innings?.map((_, i) => (
                    <th key={i} className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                      {i + 1}
                    </th>
                  ))}
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">R</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-4 py-2 font-medium">{currentGame.awayTeamName}</td>
                  {currentGame.innings?.map((inning, i) => (
                    <td key={i} className="px-4 py-2 text-center">
                      <input
                        type="number"
                        min="0"
                        value={inning?.topRuns || 0}
                        onChange={(e) => updateInningScore(currentGame, i, true, parseInt(e.target.value) || 0)}
                        className="w-12 text-center border rounded"
                      />
                    </td>
                  ))}
                  <td className="px-4 py-2 text-center font-bold">{currentGame.awayScore}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">{currentGame.homeTeamName}</td>
                  {currentGame.innings?.map((inning, i) => (
                    <td key={i} className="px-4 py-2 text-center">
                      <input
                        type="number"
                        min="0"
                        value={inning?.bottomRuns || 0}
                        onChange={(e) => updateInningScore(currentGame, i, false, parseInt(e.target.value) || 0)}
                        className="w-12 text-center border rounded"
                      />
                    </td>
                  ))}
                  <td className="px-4 py-2 text-center font-bold">{currentGame.homeScore}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}