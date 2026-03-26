function generateRoundRobinSchedule(teamObjects) {
  let teams = [...teamObjects];

  if (teams.length % 2 !== 0) {
    teams.push({ _id: null, name: "BYE", isBye: true });
  }

  const totalTeams = teams.length;
  const totalRounds = totalTeams - 1;
  const matchesPerRound = totalTeams / 2;

  const rounds = [];
  let rotation = [...teams];

  for (let round = 0; round < totalRounds; round++) {
    const matches = [];

    for (let i = 0; i < matchesPerRound; i++) {
      const teamA = rotation[i];
      const teamB = rotation[totalTeams - 1 - i];

      const homeTeam = round % 2 === 0 ? teamA : teamB;
      const awayTeam = round % 2 === 0 ? teamB : teamA;

      matches.push({
        homeTeam,
        awayTeam,
        isByeMatch: homeTeam.isBye || awayTeam.isBye || false,
      });
    }

    rounds.push(matches);

    const fixed = rotation[0];
    const rest = rotation.slice(1);

    rest.unshift(rest.pop());
    rotation = [fixed, ...rest];
  }

  return rounds;
}

module.exports = { generateRoundRobinSchedule };
