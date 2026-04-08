import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { useLeagueStore } from "../stores/league.store";
import { useTeamStore } from "../stores/team.store";
import { toast } from "sonner";

const PlayerSearch = () => {
  const { getAllLeagues, leagues } = useLeagueStore();
  const { getLeagueTeams, teams, searchPlayers, searchedPlayers, isLoading } = useTeamStore();

  const [selectedLeague, setSelectedLeague] = useState("");
  const [selectedClub, setSelectedClub] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("");
  
  const [selectedPlayerModal, setSelectedPlayerModal] = useState(null);

  useEffect(() => {
    getAllLeagues();
  }, [getAllLeagues]);

  useEffect(() => {
    if (selectedLeague) {
      getLeagueTeams(selectedLeague);
    } else {
      // If no league is selected, clear club selection
      setSelectedClub("");
    }
  }, [selectedLeague, getLeagueTeams]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!selectedLeague && !selectedClub && !selectedPosition) {
      toast.error("Please enter at least one search criteria.");
      return;
    }
    await searchPlayers({ league: selectedLeague, club: selectedClub, position: selectedPosition });
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--black)" }}>
      <Navbar />
      
      <div style={{ maxWidth: "1000px", margin: "2rem auto", padding: "0 2rem" }}>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", color: "var(--white)", marginBottom: "1.5rem" }}>
          SEARCH FOR PLAYER
        </h1>

        <form 
          onSubmit={handleSearch}
          style={{ 
            background: "var(--charcoal)", 
            padding: "2rem", 
            border: "1px solid var(--grey)", 
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr auto",
            gap: "1.5rem",
            alignItems: "end",
            marginBottom: "2rem"
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--white-muted)" }}>League</label>
            <select 
              value={selectedLeague} 
              onChange={(e) => setSelectedLeague(e.target.value)}
              style={{ padding: "0.75rem", background: "var(--black)", color: "var(--white)", border: "1px solid var(--grey)", width: "100%" }}
            >
              <option value="">Any League</option>
              {leagues.map((l) => (
                <option key={l._id} value={l._id}>{l.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--white-muted)" }}>Club (Team)</label>
            <select 
              value={selectedClub} 
              onChange={(e) => setSelectedClub(e.target.value)}
              disabled={!selectedLeague}
              style={{ padding: "0.75rem", background: "var(--black)", color: "var(--white)", border: "1px solid var(--grey)", width: "100%", opacity: !selectedLeague ? 0.5 : 1 }}
            >
              <option value="">Any Club</option>
              {selectedLeague && teams.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--white-muted)" }}>Position</label>
            <input 
              type="text" 
              placeholder="e.g. Forward or Midfielder"
              value={selectedPosition} 
              onChange={(e) => setSelectedPosition(e.target.value)}
              style={{ padding: "0.75rem", background: "var(--black)", color: "var(--white)", border: "1px solid var(--grey)", width: "100%" }}
            />
          </div>

          <button 
            type="submit" 
            className="primary" 
            style={{ padding: "0.8rem 2rem", height: "max-content", alignSelf: "end" }}
            disabled={isLoading}
          >
            {isLoading ? "Searching..." : "Search"}
          </button>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
          {searchedPlayers.map(player => (
            <div 
              key={player._id}
              onClick={() => setSelectedPlayerModal(player)}
              style={{
                background: "var(--charcoal)",
                border: "1px solid var(--grey)",
                padding: "1.5rem",
                cursor: "pointer",
                transition: "border-color 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--green)"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--grey)"}
            >
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", marginBottom: "0.5rem", color: "var(--green)" }}>
                #{player.jerseyNumber} - {player.name}
              </h3>
              <div style={{ fontSize: "0.9rem", color: "var(--white-muted)", marginBottom: "0.25rem" }}>
                <strong>Club:</strong> {player.club?.name || "Unknown"}
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--white-muted)" }}>
                <strong>League:</strong> {player.league?.name || "Unknown"}
              </div>
            </div>
          ))}
        </div>
        
        {searchedPlayers.length === 0 && !isLoading && (
          <div style={{ color: "var(--white-muted)", textAlign: "center", marginTop: "2rem" }}>
            No players found matching your criteria.
          </div>
        )}
      </div>

      {selectedPlayerModal && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          background: "rgba(0,0,0,0.8)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000
        }}>
          <div style={{
            background: "var(--charcoal)",
            border: "1px solid var(--grey)",
            padding: "2rem",
            width: "400px",
            maxWidth: "90%",
            position: "relative"
          }}>
            <button 
              onClick={() => setSelectedPlayerModal(null)}
              style={{
                position: "absolute", top: "1rem", right: "1rem",
                background: "transparent", border: "none", color: "var(--white-muted)", cursor: "pointer", fontSize: "1.5rem"
              }}
            >
              &times;
            </button>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", color: "var(--green)", marginBottom: "1rem" }}>
              Player Profile
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", color: "var(--white)" }}>
              <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Name:</strong> <br /> {selectedPlayerModal.name}</div>
              <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Current Club:</strong> <br /> {selectedPlayerModal.club?.name}</div>
              <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>League:</strong> <br /> {selectedPlayerModal.league?.name}</div>
              <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Position:</strong> <br /> {selectedPlayerModal.position}</div>
              <div style={{ display: "flex", gap: "2rem", marginTop: "0.5rem" }}>
                <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Goals</strong> <br /> <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "var(--green)" }}>{selectedPlayerModal.goals || 0}</span></div>
                <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Assists</strong> <br /> <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "var(--green)" }}>{selectedPlayerModal.assists || 0}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerSearch;
