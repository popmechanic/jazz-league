/**
 * Little League Baseball Season Management Schema
 * https://jazz.tools/docs/react/schemas/covalues
 */

import { Group, co, z } from "jazz-tools";

// Player statistics schema
export const PlayerStats = co.map({
  gamesPlayed: z.number(),
  atBats: z.number(),
  hits: z.number(),
  runs: z.number(),
  rbis: z.number(),
  walks: z.number(),
  strikeouts: z.number(),
  stolenBases: z.number(),
  errors: z.number(),
  pitchingInnings: z.number(),
  pitchingStrikeouts: z.number(),
  pitchingWalks: z.number(),
  earnedRuns: z.number(),
  wins: z.number(),
  losses: z.number(),
  saves: z.number(),
});

// Player schema
export const Player = co.map({
  firstName: z.string(),
  lastName: z.string(),
  jerseyNumber: z.string().optional(),
  position: z.string().optional(),
  dateOfBirth: z.date().optional(),
  parentName: z.string().optional(),
  parentEmail: z.string().email().optional(),
  parentPhone: z.string().optional(),
  emergencyContact: z.string().optional(),
  medicalNotes: z.string().optional(),
  stats: PlayerStats,
  photoUrl: z.string().url().optional(),
});

// Team schema
export const Team = co.map({
  name: z.string(),
  division: z.string(),
  coachName: z.string(),
  coachEmail: z.string().email().optional(),
  coachPhone: z.string().optional(),
  assistantCoach: z.string().optional(),
  players: co.list(Player),
  homeField: z.string().optional(),
  teamColor: z.string(),
  wins: z.number(),
  losses: z.number(),
  ties: z.number(),
});

// Inning schema for tracking game details
export const Inning = co.map({
  inningNumber: z.number(),
  topRuns: z.number(),
  bottomRuns: z.number(),
  notes: z.string().optional(),
});

// Game schema - simplified without references
export const Game = co.map({
  homeTeamId: z.string(),
  awayTeamId: z.string(),
  homeTeamName: z.string(),
  awayTeamName: z.string(),
  scheduledDate: z.date(),
  scheduledTime: z.string(),
  field: z.string(),
  gameStatus: z.enum(["scheduled", "in_progress", "completed", "postponed", "cancelled"]),
  homeScore: z.number(),
  awayScore: z.number(),
  innings: co.list(Inning),
  notes: z.string().optional(),
  umpire: z.string().optional(),
  weatherConditions: z.string().optional(),
});

// Practice schema
export const Practice = co.map({
  teamId: z.string(),
  teamName: z.string(),
  date: z.date(),
  time: z.string(),
  duration: z.number(), // in minutes
  field: z.string(),
  notes: z.string().optional(),
  attendanceIds: co.list(z.string()),
});

// League schema (top-level organization)
export const League = co.map({
  name: z.string(),
  season: z.string(),
  startDate: z.date(),
  endDate: z.date(),
  teams: co.list(Team),
  games: co.list(Game),
  practices: co.list(Practice),
  leagueRules: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
});

/** The account profile is an app-specific per-user public `CoMap`
 *  where you can store top-level objects for that user */
export const JazzProfile = co.profile({
  name: z.string(),
  role: z.enum(["admin", "coach", "parent", "viewer"]),
  associatedTeamId: z.string().optional(),
  associatedPlayerId: z.string().optional(),
});

/** The account root is an app-specific per-user private `CoMap`
 *  where you can store top-level objects for that user */
export const AccountRoot = co.map({
  myLeague: co.optional(League),
  myTeamId: z.string().optional(),
  myPlayerIds: co.list(z.string()),
  favoriteTeamIds: co.list(z.string()),
});

// Helper functions
export function calculateBattingAverage(stats: co.loaded<typeof PlayerStats>): string {
  if (!stats || stats.atBats === 0) return ".000";
  const avg = stats.hits / stats.atBats;
  return avg.toFixed(3);
}

export function calculateERA(stats: co.loaded<typeof PlayerStats>): string {
  if (!stats || stats.pitchingInnings === 0) return "0.00";
  const era = (stats.earnedRuns * 9) / stats.pitchingInnings;
  return era.toFixed(2);
}

export function getTeamRecord(team: co.loaded<typeof Team>): string {
  if (!team) return "0-0";
  return `${team.wins}-${team.losses}${team.ties > 0 ? `-${team.ties}` : ""}`;
}

export const JazzAccount = co
  .account({
    profile: JazzProfile,
    root: AccountRoot,
  })
  .withMigration(async (account) => {
    /** The account migration is run on account creation and on every log-in.
     *  You can use it to set up the account root and any other initial CoValues you need.
     */
    if (!account.$jazz.has("root")) {
      account.$jazz.set("root", {
        myLeague: undefined,
        myTeamId: undefined,
        myPlayerIds: [],
        favoriteTeamIds: [],
      });
    }

    if (!account.$jazz.has("profile")) {
      const group = Group.create();
      group.addMember("everyone", "reader"); // The profile info is visible to everyone

      account.$jazz.set(
        "profile",
        JazzProfile.create(
          {
            name: "New User",
            role: "viewer",
            associatedTeamId: undefined,
            associatedPlayerId: undefined,
          },
          group,
        ),
      );
    }
  });