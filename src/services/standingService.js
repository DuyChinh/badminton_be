const Match = require('../models/Match');
const Team = require('../models/Team');

/**
 * Calculate standings for a specific group
 * Ranking criteria:
 * 1. Wins (desc)
 * 2. Point difference (desc)
 * 3. Head-to-head result
 */
async function calculateStandings(group) {
  const teams = await Team.find({ group }).lean();
  const matches = await Match.find({
    round: 'group',
    isCompleted: true,
    $or: [
      { team1: { $in: teams.map(t => t._id) } },
      { team2: { $in: teams.map(t => t._id) } },
    ],
  }).lean();

  const statsMap = {};

  // Initialize stats for each team
  for (const team of teams) {
    statsMap[team._id.toString()] = {
      team: team,
      played: 0,
      won: 0,
      lost: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      pointsDiff: 0,
    };
  }

  // Calculate stats from completed matches
  for (const match of matches) {
    const t1Id = match.team1.toString();
    const t2Id = match.team2.toString();

    if (!statsMap[t1Id] || !statsMap[t2Id]) continue;

    statsMap[t1Id].played++;
    statsMap[t2Id].played++;

    statsMap[t1Id].pointsFor += match.score1;
    statsMap[t1Id].pointsAgainst += match.score2;
    statsMap[t2Id].pointsFor += match.score2;
    statsMap[t2Id].pointsAgainst += match.score1;

    if (match.winner) {
      const winnerId = match.winner.toString();
      if (winnerId === t1Id) {
        statsMap[t1Id].won++;
        statsMap[t2Id].lost++;
      } else {
        statsMap[t2Id].won++;
        statsMap[t1Id].lost++;
      }
    }
  }

  // Calculate point diff
  for (const id in statsMap) {
    statsMap[id].pointsDiff = statsMap[id].pointsFor - statsMap[id].pointsAgainst;
  }

  // Sort: wins DESC → pointsDiff DESC → head-to-head
  const standings = Object.values(statsMap).sort((a, b) => {
    // 1. Wins
    if (b.won !== a.won) return b.won - a.won;
    // 2. Point difference
    if (b.pointsDiff !== a.pointsDiff) return b.pointsDiff - a.pointsDiff;
    // 3. Head-to-head
    const h2h = getHeadToHead(matches, a.team._id, b.team._id);
    if (h2h !== 0) return h2h;
    // 4. Points for
    return b.pointsFor - a.pointsFor;
  });

  return standings.map((s, idx) => ({
    rank: idx + 1,
    ...s,
  }));
}

/**
 * Head-to-head comparison
 * Returns positive if teamA won, negative if teamB won, 0 if draw/no match
 */
function getHeadToHead(matches, teamAId, teamBId) {
  const aStr = teamAId.toString();
  const bStr = teamBId.toString();

  const h2hMatch = matches.find(m => {
    const t1 = m.team1.toString();
    const t2 = m.team2.toString();
    return (t1 === aStr && t2 === bStr) || (t1 === bStr && t2 === aStr);
  });

  if (!h2hMatch || !h2hMatch.winner) return 0;

  const winnerId = h2hMatch.winner.toString();
  if (winnerId === aStr) return -1; // A wins, A should be ranked higher (earlier in sort)
  if (winnerId === bStr) return 1;  // B wins
  return 0;
}

/**
 * Get all standings for all groups
 */
async function getAllStandings() {
  const groups = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const result = {};

  for (const group of groups) {
    result[group] = await calculateStandings(group);
  }

  return result;
}

/**
 * Generate knockout matches based on current standings
 * For each category: 1st of group 1 vs 2nd of group 2 and vice versa
 */
async function generateKnockout(category) {
  const group1 = category + '1';
  const group2 = category + '2';

  const standings1 = await calculateStandings(group1);
  const standings2 = await calculateStandings(group2);

  if (standings1.length < 2 || standings2.length < 2) {
    return { message: 'Chưa đủ dữ liệu xếp hạng' };
  }

  const semi1 = {
    label: `BK1: Nhất ${group1} vs Nhì ${group2}`,
    team1: standings1[0].team,
    team2: standings2[1].team,
  };

  const semi2 = {
    label: `BK2: Nhất ${group2} vs Nhì ${group1}`,
    team1: standings2[0].team,
    team2: standings1[1].team,
  };

  return { semi1, semi2 };
}

module.exports = { calculateStandings, getAllStandings, generateKnockout };
