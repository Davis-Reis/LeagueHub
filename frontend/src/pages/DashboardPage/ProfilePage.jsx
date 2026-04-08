import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import { useAuthStore } from "../../stores/auth.store";
import { toast } from "sonner";
import { Activity, Target, TrendingUp, Trophy } from "lucide-react";

const ProfilePage = () => {
  const { user, getProfileStats, setSeasonTarget, isLoading } = useAuthStore();
  const [stats, setStats] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState("");
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [targetInput, setTargetInput] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getProfileStats();
        setStats(data);
        if (data && data.length > 0) {
          setSelectedSeason(data[0].season);
        }
      } catch (error) {
        toast.error(error.message || "Failed to load stats");
      }
    };
    fetchStats();
  }, [getProfileStats]);

  const handleSetTarget = async (e) => {
    e.preventDefault();
    try {
      await setSeasonTarget({ season: selectedSeason, target: Number(targetInput) });
      toast.success("Season target updated!");
      setShowTargetModal(false);
      // Update local stats state
      setStats((prev) =>
        prev.map((s) => (s.season === selectedSeason ? { ...s, target: Number(targetInput) } : s))
      );
    } catch (error) {
      toast.error(error.message || "Failed to set target");
    }
  };

  const currentStat = stats.find((s) => s.season === selectedSeason);
  const mostRecentStat = stats.length > 0 ? stats[0] : null;

  const avgGoals = currentStat && currentStat.gamesPlayed > 0 
    ? (currentStat.goals / currentStat.gamesPlayed).toFixed(2) 
    : "0.00";

  let improvement = null;
  if (currentStat && mostRecentStat && currentStat.season !== mostRecentStat.season) {
    const pastContributions = currentStat.goalContributions;
    const currentContributions = mostRecentStat.goalContributions;
    if (pastContributions > 0) {
      improvement = (((currentContributions - pastContributions) / pastContributions) * 100).toFixed(1);
    } else if (currentContributions > 0) {
      improvement = "100.0"; // Infinite improvement, bounded to visual 100% or just positive indicator
    } else {
      improvement = "0.0";
    }
  }

  const progressPercentage = currentStat?.target > 0 
    ? Math.min(100, Math.round((currentStat.goalContributions / currentStat.target) * 100))
    : 0;

  return (
    <div style={{ minHeight: "100vh", background: "var(--black)", color: "var(--white)" }}>
      <Navbar />

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "3rem 4rem" }}>
        
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "3rem" }}>
          <div>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--white-muted)", marginBottom: "0.5rem" }}>
              Player Analytics
            </div>
            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", margin: 0 }}>
              MY <span style={{ color: "var(--green)" }}>PROFILE</span>
            </h1>
          </div>

          {stats.length > 0 && (
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              style={{
                background: "var(--charcoal)",
                color: "var(--white)",
                border: "1px solid var(--grey)",
                padding: "0.75rem 1.5rem",
                fontSize: "1rem",
                outline: "none",
                cursor: "pointer",
                fontFamily: "'Inter', sans-serif"
              }}
            >
              {stats.map((s) => (
                <option key={s.season} value={s.season}>Season {s.season}</option>
              ))}
            </select>
          )}
        </div>

        {!currentStat ? (
          <div style={{ textAlign: "center", marginTop: "10vh", color: "var(--white-muted)" }}>
            Loading statistics...
          </div>
        ) : (
          <>
            {/* Primary Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
              <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem", position: "relative", overflow: "hidden" }}>
                <Trophy size={48} style={{ color: "var(--green)", opacity: 0.1, position: "absolute", right: "-10px", bottom: "-10px" }} />
                <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--white-muted)" }}>Goal Contributions</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", color: "var(--green)" }}>
                  {currentStat.goalContributions}
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--white-dim)" }}>
                  {currentStat.goals} Goals • {currentStat.assists} Assists
                </div>
              </div>

              <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem", position: "relative", overflow: "hidden" }}>
                <Activity size={48} style={{ color: "var(--green)", opacity: 0.1, position: "absolute", right: "-10px", bottom: "-10px" }} />
                <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--white-muted)" }}>Average Goals / Game</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", color: "var(--white)" }}>
                  {avgGoals}
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--white-dim)" }}>
                  Over {currentStat.gamesPlayed} known games
                </div>
              </div>

              {improvement !== null && (
                <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem", position: "relative", overflow: "hidden" }}>
                  <TrendingUp size={48} style={{ color: "var(--green)", opacity: 0.1, position: "absolute", right: "-10px", bottom: "-10px" }} />
                  <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--white-muted)" }}>Rate of Improvement</div>
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", color: Number(improvement) >= 0 ? "var(--green)" : "var(--red)" }}>
                    {Number(improvement) >= 0 ? "+" : ""}{improvement}%
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "var(--white-dim)" }}>
                    From Season {currentStat.season} to Current
                  </div>
                </div>
              )}
            </div>

            {/* Target Progress Section */}
            <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "3rem", position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
                <div>
                  <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", margin: "0 0 0.5rem 0" }}>SEASON TARGET</h2>
                  <p style={{ color: "var(--white-muted)", fontSize: "0.9rem", margin: 0 }}>Track your goal contributions benchmark.</p>
                </div>
                <button className="primary" onClick={() => setShowTargetModal(true)}>
                  Set Season Target
                </button>
              </div>

              {currentStat.target > 0 ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", fontSize: "0.875rem" }}>
                    <span style={{ color: "var(--green)", fontWeight: 600 }}>{progressPercentage}% Completed</span>
                    <span style={{ color: "var(--white-muted)" }}>{currentStat.goalContributions} / {currentStat.target} Contributions</span>
                  </div>
                  <div style={{ width: "100%", height: "12px", background: "rgba(255,255,255,0.1)", borderRadius: "6px", overflow: "hidden" }}>
                    <div style={{ width: `${progressPercentage}%`, height: "100%", background: "var(--green)", transition: "width 0.5s ease" }} />
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "2rem", background: "rgba(0,0,0,0.2)", border: "1px dashed var(--grey)", color: "var(--white-muted)" }}>
                  You haven't set a target for this season yet.
                </div>
              )}
            </div>
          </>
        )}

        {/* Set Target Modal */}
        {showTargetModal && (
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0, 0, 0, 0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
            <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2.5rem", maxWidth: "400px", width: "100%" }}>
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", marginBottom: "0.5rem" }}>SET <span style={{ color: "var(--green)" }}>TARGET</span></h3>
              <p style={{ color: "var(--white-muted)", fontSize: "0.875rem", marginBottom: "2rem" }}>Target for Season {selectedSeason}</p>
              
              <form onSubmit={handleSetTarget}>
                <div style={{ marginBottom: "2rem" }}>
                  <label style={{ display: "block", fontSize: "0.75rem", color: "var(--white-muted)", textTransform: "uppercase", marginBottom: "0.5rem" }}>Goal Contributions</label>
                  <input 
                    type="number" 
                    min="1" 
                    required 
                    value={targetInput} 
                    onChange={(e) => setTargetInput(e.target.value)} 
                    style={{ width: "100%", padding: "1rem", background: "var(--black)", border: "1px solid var(--grey)", color: "var(--white)", fontSize: "1.25rem", fontFamily: "'Bebas Neue', sans-serif" }} 
                  />
                </div>
                <div style={{ display: "flex", gap: "1rem" }}>
                  <button type="button" className="outline" onClick={() => setShowTargetModal(false)} style={{ flex: 1, padding: "0.75rem" }}>Cancel</button>
                  <button type="submit" className="primary" style={{ flex: 1, padding: "0.75rem" }} disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Target"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ProfilePage;
