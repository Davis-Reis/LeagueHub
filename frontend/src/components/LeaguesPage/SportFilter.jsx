// Component for sport filtering in league display
const SportFilter = ({ sports, selectedSport, setSelectedSport }) => {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <label style={{ marginRight: "0.5rem" }}>Sport:</label>

      <select
        value={selectedSport}
        onChange={(e) => setSelectedSport(e.target.value)}
      >
        <option value="">All Sports</option>

        {sports.map((sport) => (
          <option key={sport} value={sport}>
            {sport}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SportFilter;