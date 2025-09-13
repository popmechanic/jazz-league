import { useAccount, useIsAuthenticated } from "jazz-tools/react";
import { useState } from "react";
import { AuthButton } from "./AuthButton.tsx";
import { JazzAccount } from "./schema.ts";
import { TeamManager } from "./components/TeamManager.tsx";
import { GameSchedule } from "./components/GameSchedule.tsx";
import { PlayerStats } from "./components/PlayerStats.tsx";
import { LeagueOverview } from "./components/LeagueOverview.tsx";

function App() {
  const { me } = useAccount(JazzAccount, {
    resolve: { profile: true, root: { myLeague: true } },
  });

  const isAuthenticated = useIsAuthenticated();
  const [activeTab, setActiveTab] = useState<"overview" | "teams" | "games" | "stats">("overview");

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <span className="text-2xl">⚾</span>
                <h1 className="ml-2 text-xl font-bold text-gray-900">
                  Little League Manager
                </h1>
              </div>
              
              {isAuthenticated && (
                <div className="hidden md:flex space-x-4">
                  <button
                    onClick={() => setActiveTab("overview")}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      activeTab === "overview"
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab("teams")}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      activeTab === "teams"
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Teams
                  </button>
                  <button
                    onClick={() => setActiveTab("games")}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      activeTab === "games"
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Games
                  </button>
                  <button
                    onClick={() => setActiveTab("stats")}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      activeTab === "stats"
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Stats
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              {isAuthenticated && me?.profile && (
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{me.profile.name}</span>
                  <span className="ml-2 px-2 py-1 bg-gray-100 rounded text-xs">
                    {me.profile.role}
                  </span>
                </div>
              )}
              <AuthButton />
            </div>
          </div>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isAuthenticated ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⚾</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to Little League Manager
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Manage your team, track games, and monitor player statistics all in one place.
            </p>
            <p className="text-gray-600 mb-8">
              Please sign in to get started.
            </p>
            <div className="inline-flex items-center justify-center">
              <AuthButton />
            </div>
          </div>
        ) : (
          <div>
            {activeTab === "overview" && <LeagueOverview />}
            {activeTab === "teams" && <TeamManager />}
            {activeTab === "games" && <GameSchedule />}
            {activeTab === "stats" && <PlayerStats />}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;