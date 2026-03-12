const SportFilter = ({ sports, selectedSport, setSelectedSport }) => {
  const allOptions = ["", ...sports];

  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {allOptions.map((sport) => (
        <button
          key={sport || "all"}
          onClick={() => setSelectedSport(sport)}
          style={{
            padding: "0.5rem 1rem",
            fontSize: "0.8rem",
            background: selectedSport === sport ? "var(--green)" : "var(--charcoal)",
            color: selectedSport === sport ? "var(--black)" : "var(--white-dim)",
            border: selectedSport === sport ? "1px solid var(--green)" : "1px solid var(--grey)",
            cursor: "pointer",
            transition: "all 0.15s",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            fontWeight: selectedSport === sport ? 600 : 400,
          }}
          onMouseEnter={(e) => {
            if (selectedSport !== sport) {
              e.currentTarget.style.borderColor = "var(--green)";
              e.currentTarget.style.color = "var(--green)";
            }
          }}
          onMouseLeave={(e) => {
            if (selectedSport !== sport) {
              e.currentTarget.style.borderColor = "var(--grey)";
              e.currentTarget.style.color = "var(--white-dim)";
            }
          }}
        >
          {sport || "All"}
        </button>
      ))}
    </div>
  );
};

export default SportFilter;
