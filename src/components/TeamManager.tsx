import { useState } from "react";
import { useAccount } from "jazz-tools/react";
import { JazzAccount, Team, Player } from "../schema";
import { Group } from "jazz-tools";

export function TeamManager() {
  const { me } = useAccount(JazzAccount, {
    resolve: {
      root: {
        myLeague: {
          teams: true
        }
      }
    }
  });

  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [showNewTeamForm, setShowNewTeamForm] = useState(false);
  const [showNewPlayerForm, setShowNewPlayerForm] = useState(false);
  const [newTeamData, setNewTeamData] = useState({
    name: "",
    division: "",
    coachName: "",
    coachEmail: "",
    coachPhone: "",
    homeField: "",
    teamColor: "#0066CC"
  });
  const [newPlayerData, setNewPlayerData] = useState({
    firstName: "",
    lastName: "",
    jerseyNumber: "",
    position: "",
    parentName: "",
    parentEmail: "",
    parentPhone: ""
  });

  const league = me?.root?.myLeague;
  const teams = league?.teams || [];
  const currentTeam = teams.find(t => t && t.$jazz.id === selectedTeam);

  const createTeam = () => {
    if (!me || !league) return;
    
    const group = Group.create();
    group.addMember("everyone", "reader");
    
    const newTeam = Team.create(
      {
        ...newTeamData,
        teamColor: newTeamData.teamColor || "#0066CC",
        players: [],
        wins: 0,
        losses: 0,
        ties: 0,
        assistantCoach: ""
      },
      group
    );

    league.teams!.$jazz.push(newTeam);
    
    setNewTeamData({
      name: "",
      division: "",
      coachName: "",
      coachEmail: "",
      coachPhone: "",
      homeField: "",
      teamColor: "#0066CC"
    });
    setShowNewTeamForm(false);
    setSelectedTeam(newTeam.$jazz.id);
  };

  const addPlayer = () => {
    if (!currentTeam) return;
    
    const group = Group.create();
    group.addMember("everyone", "reader");
    
    const playerStats = {
        gamesPlayed: 0,
        atBats: 0,
        hits: 0,
        runs: 0,
        rbis: 0,
        walks: 0,
        strikeouts: 0,
        stolenBases: 0,
        errors: 0,
        pitchingInnings: 0,
        pitchingStrikeouts: 0,
        pitchingWalks: 0,
        earnedRuns: 0,
        wins: 0,
        losses: 0,
        saves: 0
      };

    const newPlayer = Player.create(
      {
        ...newPlayerData,
        stats: playerStats,
        dateOfBirth: undefined,
        emergencyContact: "",
        medicalNotes: "",
        photoUrl: undefined
      },
      group
    );

    currentTeam.players!.$jazz.push(newPlayer);
    
    setNewPlayerData({
      firstName: "",
      lastName: "",
      jerseyNumber: "",
      position: "",
      parentName: "",
      parentEmail: "",
      parentPhone: ""
    });
    setShowNewPlayerForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Team Management</h2>
          <button
            onClick={() => setShowNewTeamForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Create New Team
          </button>
        </div>

        {showNewTeamForm && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-4">New Team</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Team Name"
                value={newTeamData.name}
                onChange={(e) => setNewTeamData({...newTeamData, name: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
              <input
                type="text"
                placeholder="Division"
                value={newTeamData.division}
                onChange={(e) => setNewTeamData({...newTeamData, division: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
              <input
                type="text"
                placeholder="Coach Name"
                value={newTeamData.coachName}
                onChange={(e) => setNewTeamData({...newTeamData, coachName: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
              <input
                type="email"
                placeholder="Coach Email"
                value={newTeamData.coachEmail}
                onChange={(e) => setNewTeamData({...newTeamData, coachEmail: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
              <input
                type="text"
                placeholder="Home Field"
                value={newTeamData.homeField}
                onChange={(e) => setNewTeamData({...newTeamData, homeField: e.target.value})}
                className="px-3 py-2 border rounded-md"
              />
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Team Color:</label>
                <input
                  type="color"
                  value={newTeamData.teamColor}
                  onChange={(e) => setNewTeamData({...newTeamData, teamColor: e.target.value})}
                  className="h-10 w-20"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={() => setShowNewTeamForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={createTeam}
                disabled={!newTeamData.name || !newTeamData.division || !newTeamData.coachName}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                Create Team
              </button>
            </div>
          </div>
        )}

        {teams.length > 0 && (
          <div className="flex space-x-2 mb-6 overflow-x-auto">
            {teams.map((team, index) => (
              <button
                key={team?.$jazz.id || `team-${index}`}
                onClick={() => team && setSelectedTeam(team.$jazz.id)}
                className={`px-4 py-2 rounded-md whitespace-nowrap ${
                  (selectedTeam === team?.$jazz.id || (!selectedTeam && currentTeam?.$jazz.id === team?.$jazz.id))
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: team?.teamColor || '#0066CC' }}
                  />
                  <span>{team?.name || ''}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {currentTeam && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {currentTeam.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {currentTeam.division} Division • Coach: {currentTeam.coachName}
                </p>
              </div>
              <button
                onClick={() => setShowNewPlayerForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
              >
                Add Player
              </button>
            </div>
          </div>

          {showNewPlayerForm && (
            <div className="px-6 py-4 bg-gray-50 border-b">
              <h4 className="text-md font-semibold mb-3">New Player</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="First Name"
                  value={newPlayerData.firstName}
                  onChange={(e) => setNewPlayerData({...newPlayerData, firstName: e.target.value})}
                  className="px-3 py-2 border rounded-md"
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={newPlayerData.lastName}
                  onChange={(e) => setNewPlayerData({...newPlayerData, lastName: e.target.value})}
                  className="px-3 py-2 border rounded-md"
                />
                <input
                  type="text"
                  placeholder="Jersey #"
                  value={newPlayerData.jerseyNumber}
                  onChange={(e) => setNewPlayerData({...newPlayerData, jerseyNumber: e.target.value})}
                  className="px-3 py-2 border rounded-md"
                />
                <input
                  type="text"
                  placeholder="Position"
                  value={newPlayerData.position}
                  onChange={(e) => setNewPlayerData({...newPlayerData, position: e.target.value})}
                  className="px-3 py-2 border rounded-md"
                />
                <input
                  type="text"
                  placeholder="Parent Name"
                  value={newPlayerData.parentName}
                  onChange={(e) => setNewPlayerData({...newPlayerData, parentName: e.target.value})}
                  className="px-3 py-2 border rounded-md"
                />
                <input
                  type="email"
                  placeholder="Parent Email"
                  value={newPlayerData.parentEmail}
                  onChange={(e) => setNewPlayerData({...newPlayerData, parentEmail: e.target.value})}
                  className="px-3 py-2 border rounded-md"
                />
              </div>
              <div className="flex justify-end space-x-2 mt-3">
                <button
                  onClick={() => setShowNewPlayerForm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={addPlayer}
                  disabled={!newPlayerData.firstName || !newPlayerData.lastName}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400"
                >
                  Add Player
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Player
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Position
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Games
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    AVG
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Parent Contact
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentTeam.players?.filter(player => player != null).map((player, index) => {
                  const avg = player?.stats?.atBats && player.stats.atBats > 0
                    ? (player.stats.hits / player.stats.atBats).toFixed(3)
                    : ".000";
                  
                  return (
                    <tr key={player?.$jazz.id || `player-${index}`}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {player.jerseyNumber || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {player.firstName} {player.lastName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {player.position || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {player.stats?.gamesPlayed || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {avg}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>{player.parentName || "-"}</div>
                        {player.parentEmail && (
                          <div className="text-xs">{player.parentEmail}</div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {(!currentTeam.players || currentTeam.players.length === 0) && (
              <div className="text-center py-8 text-gray-500">
                No players added yet. Click "Add Player" to get started.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}