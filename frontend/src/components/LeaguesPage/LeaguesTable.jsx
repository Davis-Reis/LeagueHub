// LeaguesTable component to display information of all leagues
const LeaguesTable = ({ leagues }) => {
  return (
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        marginTop: "1rem",
      }}
    >
      <thead>
        <tr>
          <th>League Name</th>
          <th>Sport</th>
          <th>Number of Teams</th>
        </tr>
      </thead>

      <tbody>
        {leagues.map((league) => (
          <tr key={league._id}>
            <td>{league.name}</td>
            <td>{league.sportType}</td>
            <td>{league.currentTeamCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default LeaguesTable;