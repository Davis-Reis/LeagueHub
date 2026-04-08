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

  // Compare mode state
  const [player1, setPlayer1] = useState(null);
  const [player2, setPlayer2] = useState(null);
  const [showDiff, setShowDiff] = useState(false);

  useEffect(() => {
    getAllLeagues();
  }, [getAllLeagues]);

  useEffect(() => {
    if (selectedLeague) {
      getLeagueTeams(selectedLeague);
    } else {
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

  const startComparison = () => {
    setPlayer1(selectedPlayerModal);
    setSelectedPlayerModal(null);
    setPlayer2(null);
    setShowDiff(false);
  };

  const cancelComparison = () => {
    setPlayer1(null);
    setPlayer2(null);
    setShowDiff(false);
  };

  // Sub-component for Player Card
  const PlayerDetailsCard = ({ player, title }) => {
    const goalContributions = (player.goals || 0) + (player.assists || 0);

    return (
      <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", color: "var(--green)", margin: 0 }}>{title || "Player Profile"}</h2>
            {title === "Player 2" && <button className="outline" onClick={() => { setPlayer2(null); setShowDiff(false); }} style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", background: "transparent", border: "1px solid var(--grey)", color: "var(--white-muted)" }}>Change</button>}
        </div>
        <div style={{ color: "var(--white)" }}>
          <div style={{ marginBottom: "0.5rem" }}><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Name:</strong> <br /> {player.name}</div>
          <div style={{ marginBottom: "0.5rem" }}><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Current Club:</strong> <br /> {player.club?.name}</div>
          <div style={{ marginBottom: "0.5rem" }}><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>League:</strong> <br /> {player.league?.name}</div>
          <div style={{ marginBottom: "0.5rem" }}><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Position:</strong> <br /> {player.position}</div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem", marginTop: "1rem", padding: "1rem", background: "var(--black)", border: "1px solid var(--grey)" }}>
            <div style={{ textAlign: "center" }}><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.75rem" }}>Goals</strong> <br /> <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "var(--green)" }}>{player.goals || 0}</span></div>
            <div style={{ textAlign: "center" }}><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.75rem" }}>Assists</strong> <br /> <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "var(--green)" }}>{player.assists || 0}</span></div>
            <div style={{ textAlign: "center" }}><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.75rem" }}>Contributions</strong> <br /> <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "var(--green)" }}>{goalContributions}</span></div>
          </div>
        </div>
      </div>
    );
  };

  const SearchForm = ({ isVertical }) => (
    <div style={{ flex: 1, width: "100%" }}>
        <form 
            onSubmit={handleSearch} 
            style={{ 
                background: "var(--charcoal)", 
                padding: "2rem", 
                border: "1px solid var(--grey)", 
                display: "grid", 
                gridTemplateColumns: isVertical ? "1fr" : "1fr 1fr 1fr auto", 
                gap: "1.5rem", 
                alignItems: "end",
                marginBottom: "2rem" 
            }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--white-muted)" }}>League</label>
            <select value={selectedLeague} onChange={(e) => setSelectedLeague(e.target.value)} style={{ padding: "0.75rem", background: "var(--black)", color: "var(--white)", border: "1px solid var(--grey)", width: "100%" }}>
              <option value="">Any League</option>
              {leagues.map((l) => (<option key={l._id} value={l._id}>{l.name}</option>))}
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--white-muted)" }}>Club</label>
            <select value={selectedClub} onChange={(e) => setSelectedClub(e.target.value)} disabled={!selectedLeague} style={{ padding: "0.75rem", background: "var(--black)", color: "var(--white)", border: "1px solid var(--grey)", width: "100%", opacity: !selectedLeague ? 0.5 : 1 }}>
              <option value="">Any Club</option>
              {selectedLeague && teams.map((t) => (<option key={t._id} value={t._id}>{t.name}</option>))}
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--white-muted)" }}>Position</label>
            <input type="text" placeholder="e.g. Forward or Midfielder" value={selectedPosition} onChange={(e) => setSelectedPosition(e.target.value)} style={{ padding: "0.75rem", background: "var(--black)", color: "var(--white)", border: "1px solid var(--grey)", width: "100%" }} />
          </div>
          <button type="submit" className="primary" disabled={isLoading} style={{ padding: "0.8rem 2rem", height: "max-content", alignSelf: "end" }}>
            {isLoading ? "Searching..." : "Search"}
          </button>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: isVertical ? "1fr" : "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem" }}>
          {searchedPlayers.map(player => {
            // Prevent selecting the same player for player 2
            if (player1 && player._id === player1._id) return null;
            
            return (
              <div 
                key={player._id}
                onClick={() => player1 ? setPlayer2(player) : setSelectedPlayerModal(player)}
                style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "1.5rem", cursor: "pointer", transition: "border-color 0.2s" }}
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
            )
          })}
        </div>
        
        {searchedPlayers.length === 0 && !isLoading && (
          <div style={{ color: "var(--white-muted)", textAlign: "center", marginTop: "2rem" }}>
            No players found matching your criteria.
          </div>
        )}
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--black)" }}>
      <Navbar />
      
      <div style={{ maxWidth: "1200px", margin: "2rem auto", padding: "0 2rem" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", color: "var(--white)", margin: 0 }}>
            {player1 ? (
              <>PLAYER <span style={{ color: "var(--green)" }}>COMPARISON</span></>
            ) : "SEARCH FOR PLAYER"}
            </h1>
            {player1 && <button className="outline" onClick={cancelComparison}>End Comparison</button>}
        </div>

        {player1 ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}>
                <PlayerDetailsCard player={player1} title="Player 1" />
                
                {!player2 ? (
                    <div>
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "var(--white-muted)", marginBottom: "1rem" }}>Select Opponent to Compare</h2>
                        <SearchForm isVertical={true} />
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        <PlayerDetailsCard player={player2} title="Player 2" />
                        
                        <button className="primary" onClick={() => setShowDiff(!showDiff)} style={{ padding: "1rem", fontSize: "1.1rem", fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em" }}>
                            {showDiff ? "Hide Contributions Difference" : "Contributions Difference"}
                        </button>

                        {showDiff && (() => {
                            const p1Cont = (player1.goals || 0) + (player1.assists || 0);
                            const p2Cont = (player2.goals || 0) + (player2.assists || 0);
                            const diff = Math.abs(p1Cont - p2Cont);
                            const winner = p1Cont > p2Cont ? player1.name : (p2Cont > p1Cont ? player2.name : "Tie");
                            const loser = p1Cont > p2Cont ? player2.name : (p2Cont > p1Cont ? player1.name : "Tie");
                            
                            return (
                                <div style={{ background: "var(--charcoal)", border: "1px solid var(--green)", padding: "1.5rem" }}>
                                    <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.5rem", marginBottom: "0.5rem", margin: 0, color: "var(--green)" }}>DIFFERENCE: {diff}</h3>
                                    {diff === 0 ? (
                                        <div style={{ color: "var(--white-dim)", fontSize: "0.95rem" }}>Both players have exactly <strong>{p1Cont}</strong> goal contributions! An epic tie.</div>
                                    ) : (
                                        <div style={{ color: "var(--white-dim)", fontSize: "0.95rem", lineHeight: "1.5" }}>
                                            <strong>{winner}</strong> leads with <strong>{Math.max(p1Cont, p2Cont)}</strong> contributions, beating <strong>{loser}</strong> by a margin of <strong style={{ color: "var(--white)" }}>{diff} contribution{diff > 1 ? 's' : ''}</strong>!
                                        </div>
                                    )}
                                </div>
                            );
                        })()}
                    </div>
                )}
            </div>
        ) : (
            <SearchForm isVertical={false} />
        )}

      </div>

      {selectedPlayerModal && !player1 && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2rem", width: "400px", maxWidth: "90%", position: "relative" }}>
            <button onClick={() => setSelectedPlayerModal(null)} style={{ position: "absolute", top: "1rem", right: "1rem", background: "transparent", border: "none", color: "var(--white-muted)", cursor: "pointer", fontSize: "1.5rem" }}>&times;</button>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", color: "var(--green)", marginBottom: "1rem" }}>Player Profile</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", color: "var(--white)", marginBottom: "1.5rem" }}>
              <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Name:</strong> <br /> {selectedPlayerModal.name}</div>
              <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Current Club:</strong> <br /> {selectedPlayerModal.club?.name}</div>
              <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>League:</strong> <br /> {selectedPlayerModal.league?.name}</div>
              <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Position:</strong> <br /> {selectedPlayerModal.position}</div>
              <div style={{ display: "flex", gap: "2rem", marginTop: "0.5rem" }}>
                <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Goals</strong> <br /> <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "var(--green)" }}>{selectedPlayerModal.goals || 0}</span></div>
                <div><strong style={{ color: "var(--white-muted)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em" }}>Assists</strong> <br /> <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "var(--green)" }}>{selectedPlayerModal.assists || 0}</span></div>
              </div>
            </div>
            
            <button className="primary" onClick={startComparison} style={{ width: "100%", padding: "1rem", fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
              Compare Player
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerSearch;
