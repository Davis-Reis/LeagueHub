import { useEffect, useState, useRef, useCallback } from "react";
import Navbar from "../components/Navbar";
import { useLeagueStore } from "../stores/league.store";
import { useAnnouncementStore } from "../stores/announcements.store";
import { toast } from "sonner";
import { Megaphone, Calendar, Clock, Trophy, Bell, BellOff, Shield } from "lucide-react";

// ─── Shared announcement card renderer ─────────────────────────────────────────
function AnnouncementCard({ ann, expandedCards, toggleExpand }) {
  const homeGoals = ann.events?.filter(ev => ev.isHome) || [];
  const awayGoals = ann.events?.filter(ev => !ev.isHome) || [];
  const hasGoals = (ann.events?.length || 0) > 0;
  const isExpanded = expandedCards[ann._id];

  const GoalEntry = ({ ev, align }) => (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: align === "right" ? "flex-end" : "flex-start",
      padding: "0.4rem 0.75rem",
      background: "rgba(0,255,102,0.04)",
      border: "1px solid rgba(0,255,102,0.1)",
      gap: "0.15rem", width: "100%", boxSizing: "border-box"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexDirection: align === "right" ? "row-reverse" : "row" }}>
        <span style={{ fontSize: "0.9rem" }}>⚽</span>
        <strong style={{ color: "var(--white)", fontSize: "0.875rem" }}>{ev.scorerName || "Unknown"}</strong>
      </div>
      {ev.assistName && <span style={{ color: "var(--white-muted)", fontSize: "0.75rem" }}>Assist: {ev.assistName}</span>}
    </div>
  );

  const logContent = hasGoals && (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", width: "100%" }}>
        {homeGoals.length > 0 && (
          <div style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--white-muted)", marginBottom: "0.3rem" }}>{ann.homeName}</div>
        )}
        {homeGoals.map((ev, i) => <GoalEntry key={i} ev={ev} align="left" />)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", width: "100%" }}>
        {awayGoals.length > 0 && (
          <div style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--white-muted)", marginBottom: "0.3rem", textAlign: "right" }}>{ann.awayName}</div>
        )}
        {awayGoals.map((ev, i) => <GoalEntry key={i} ev={ev} align="right" />)}
      </div>
    </div>
  );

  return (
    <div style={{
      background: "var(--charcoal)",
      border: `1px solid ${ann.isLive ? "var(--green)" : "var(--grey)"}`,
      borderLeft: `4px solid ${ann.isLive ? "var(--green)" : ann.type === "match_update" ? "#666" : "var(--white-dim)"}`,
      padding: "2rem",
      boxShadow: ann.isLive ? "0 0 24px rgba(0,255,102,0.07)" : "none",
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          {ann.isLive && (
            <span style={{ background: "#e53e3e", color: "#fff", fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.85rem", letterSpacing: "0.1em", padding: "0.2rem 0.6rem", borderRadius: "3px", animation: "livePulse 1.5s ease-in-out infinite" }}>
              ● LIVE
            </span>
          )}
          <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.75rem", margin: 0, color: ann.isLive ? "var(--green)" : "var(--white)" }}>
            {ann.title}
          </h3>
        </div>
        <div style={{ fontSize: "0.75rem", color: "var(--white-muted)", display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
          <Clock size={13} />
          {new Date(ann.createdAt).toLocaleString()}
        </div>
      </div>

      {/* Scoreboard */}
      {ann.homeName && (ann.isLive || ann.type === "match_update") && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2rem", padding: "1.25rem", background: "var(--black)", border: "1px solid rgba(255,255,255,0.07)", marginBottom: "1.25rem" }}>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.1rem", color: "var(--white)" }}>{ann.homeName}</span>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.5rem", color: ann.isLive ? "var(--green)" : "var(--white)", letterSpacing: "0.1em" }}>
            {ann.scoreHome ?? 0} – {ann.scoreAway ?? 0}
          </span>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.1rem", color: "var(--white)" }}>{ann.awayName}</span>
        </div>
      )}

      {/* Goal log */}
      {hasGoals && (
        ann.isLive ? (
          <div style={{ marginBottom: "0.5rem" }}>
            <div style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--white-muted)", marginBottom: "0.6rem" }}>Goal Log</div>
            {logContent}
          </div>
        ) : (
          <div style={{ marginBottom: "1rem" }}>
            <button
              onClick={() => toggleExpand(ann._id)}
              style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "transparent", border: "1px solid var(--grey)", color: "var(--white-muted)", padding: "0.4rem 0.8rem", cursor: "pointer", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}
            >
              {isExpanded ? "▲ Hide Goal Log" : "▼ More Info"}
            </button>
            {isExpanded && logContent}
          </div>
        )
      )}

      {/* Plain text for upcoming / manual */}
      {!ann.homeName && (
        <p style={{ color: "var(--white-dim)", lineHeight: "1.6", margin: "0 0 1rem 0", fontSize: "1rem" }}>{ann.content}</p>
      )}
      {ann.homeName && ann.type === "general" && (
        <p style={{ color: "var(--white-dim)", lineHeight: "1.6", margin: "0 0 1rem 0", fontSize: "0.95rem" }}>{ann.content}</p>
      )}

      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.35rem 0.75rem", background: "var(--black)", border: "1px solid var(--grey)", borderRadius: "4px", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--white-muted)" }}>
        {ann.isLive ? <Trophy size={13} color="var(--green)" /> : ann.type === "match_update" ? <Trophy size={13} /> : <Calendar size={13} />}
        {ann.isLive ? "live match" : ann.type.replace("_", " ")}
      </div>
    </div>
  );
}

function ClubFeed({ announcements, expandedCards, toggleExpand }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {announcements.map((ann, idx) => (
        <AnnouncementCard key={ann._id || idx} ann={ann} expandedCards={expandedCards} toggleExpand={toggleExpand} />
      ))}
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────────
const AnnouncementsPage = () => {
  const { getAllLeagues, leagues } = useLeagueStore();
  const {
    getAnnouncements, announcements,
    getClubAnnouncements, clubAnnouncements, clubTeams,
    isLoading,
  } = useAnnouncementStore();

  const [activeTab, setActiveTab] = useState("club");
  const [selectedLeagues, setSelectedLeagues] = useState([]);
  const [activeTabLeagueId, setActiveTabLeagueId] = useState(null);
  const [isViewing, setIsViewing] = useState(false);
  const [expandedCards, setExpandedCards] = useState({});
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const prevLiveIdsRef = useRef(new Set());

  const toggleExpand = (id) => setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));

  // Load leagues
  useEffect(() => { getAllLeagues(); }, [getAllLeagues]);

  // Load club announcements on mount
  useEffect(() => { getClubAnnouncements().catch(() => {}); }, [getClubAnnouncements]);

  // Notification diffing
  const checkAndNotify = useCallback((newAnnouncements) => {
    if (!notificationsEnabled || Notification.permission !== "granted") return;
    newAnnouncements.forEach(ann => {
      if (ann.isLive && !prevLiveIdsRef.current.has(ann._id)) {
        new Notification(ann.title, {
          body: ann.content?.split("\n")[0] || "Your club has a live match!",
          icon: "/favicon.ico",
        });
      }
    });
    prevLiveIdsRef.current = new Set(newAnnouncements.map(a => a._id));
  }, [notificationsEnabled]);

  // Poll club every 5s
  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const data = await getClubAnnouncements(true);
        if (data?.announcements) checkAndNotify(data.announcements);
      } catch {}
    }, 5000);
    return () => clearInterval(id);
  }, [getClubAnnouncements, checkAndNotify]);

  // Poll league when viewing
  useEffect(() => {
    let id;
    if (isViewing && selectedLeagues.length > 0) {
      id = setInterval(() => {
        getAnnouncements(selectedLeagues.join(","), true).catch(() => {});
      }, 5000);
    }
    return () => clearInterval(id);
  }, [isViewing, selectedLeagues, getAnnouncements]);

  const handleToggleNotifications = async () => {
    if (notificationsEnabled) {
      setNotificationsEnabled(false);
      toast.info("Notifications disabled.");
      return;
    }
    if (!("Notification" in window)) {
      toast.error("Your browser doesn't support notifications.");
      return;
    }
    if (Notification.permission === "granted") {
      setNotificationsEnabled(true);
      toast.success("Notifications enabled!");
    } else if (Notification.permission !== "denied") {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        setNotificationsEnabled(true);
        toast.success("Notifications enabled! You'll be alerted of live match updates.");
      } else {
        toast.error("Notification permission denied.");
      }
    } else {
      toast.error("Notifications are blocked. Please update your browser site settings.");
    }
  };

  const toggleLeague = (id) => {
    setSelectedLeagues(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleViewAnnouncements = async () => {
    if (selectedLeagues.length === 0) {
      toast.error("Please select at least one league.");
      return;
    }
    setActiveTabLeagueId(selectedLeagues[0]);
    setIsViewing(true);
    try {
      await getAnnouncements(selectedLeagues.join(","));
    } catch {
      toast.error("Failed to fetch announcements.");
    }
  };

  const activeAnnouncements = announcements.filter(a =>
    typeof a.league === "object" ? a.league?._id === activeTabLeagueId : a.league === activeTabLeagueId
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--black)", color: "var(--white)" }}>
      <Navbar />

      <div style={{ maxWidth: "1200px", margin: "2rem auto", padding: "0 2rem" }}>

        {/* Header + tab switcher */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "4rem", margin: 0 }}>
            LIVE <span style={{ color: "var(--green)" }}>ANNOUNCEMENTS</span>
          </h1>
          <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--grey)" }}>
            {["club", "leagues"].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                padding: "0.75rem 1.5rem",
                background: activeTab === tab ? "rgba(0,255,102,0.08)" : "transparent",
                border: "none",
                borderBottom: activeTab === tab ? "2px solid var(--green)" : "2px solid transparent",
                color: activeTab === tab ? "var(--green)" : "var(--white-muted)",
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.1rem",
                cursor: "pointer",
                transition: "all 0.15s",
                letterSpacing: "0.05em",
              }}>
                {tab === "club" ? "My Club" : "By League"}
              </button>
            ))}
          </div>
        </div>

        {/* ── MY CLUB TAB ─────────────────────────────────────────────── */}
        {activeTab === "club" && (
          <div>
            {/* Banner */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "1.25rem 1.5rem", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                {clubTeams.length > 0 ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
                    {clubTeams.map(t => (
                      <div key={t._id} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <Shield size={16} color="var(--green)" />
                        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.2rem" }}>{t.name}</span>
                        {t.league && (
                          <span style={{ fontSize: "0.75rem", color: "var(--white-muted)", padding: "0.15rem 0.5rem", border: "1px solid var(--grey)" }}>
                            {t.league.name}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <span style={{ color: "var(--white-muted)", fontSize: "0.9rem" }}>You are not currently registered in any team.</span>
                )}
              </div>
              <button
                onClick={handleToggleNotifications}
                style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  padding: "0.6rem 1.25rem",
                  background: notificationsEnabled ? "rgba(0,255,102,0.12)" : "transparent",
                  border: `1px solid ${notificationsEnabled ? "var(--green)" : "var(--grey)"}`,
                  color: notificationsEnabled ? "var(--green)" : "var(--white-muted)",
                  cursor: "pointer", fontSize: "0.85rem",
                  fontFamily: "'Bebas Neue', sans-serif",
                  letterSpacing: "0.05em", transition: "all 0.2s",
                }}
              >
                {notificationsEnabled ? <Bell size={16} /> : <BellOff size={16} />}
                {notificationsEnabled ? "Notifications On" : "Notify Me for Updates"}
              </button>
            </div>

            {/* Feed */}
            {isLoading && clubAnnouncements.length === 0 ? (
              <div style={{ textAlign: "center", padding: "4rem", color: "var(--white-muted)" }}>Loading your club updates...</div>
            ) : clubTeams.length === 0 ? (
              <div style={{ padding: "3rem", textAlign: "center", background: "var(--charcoal)", border: "1px dashed var(--grey)", color: "var(--white-muted)" }}>
                You are not part of any team yet. Join a team to see your club&apos;s match updates here.
              </div>
            ) : clubAnnouncements.length === 0 ? (
              <div style={{ padding: "3rem", textAlign: "center", background: "var(--charcoal)", border: "1px solid var(--grey)", color: "var(--white-muted)" }}>
                No match updates for your club yet. Check back when games are scheduled or live!
              </div>
            ) : (
              <ClubFeed announcements={clubAnnouncements} expandedCards={expandedCards} toggleExpand={toggleExpand} />
            )}
          </div>
        )}

        {/* ── BY LEAGUE TAB ────────────────────────────────────────────── */}
        {activeTab === "leagues" && (
          <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "2rem" }}>
            {/* Sidebar */}
            <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2rem", height: "max-content" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
                <Megaphone size={24} color="var(--green)" />
                <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", margin: 0, color: "var(--green)" }}>FILTERS</h2>
              </div>
              <div style={{ fontSize: "0.85rem", color: "var(--white-muted)", marginBottom: "1rem", lineHeight: "1.5" }}>
                Select one or multiple leagues to subscribe to match score updates and general match information.
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "2rem", maxHeight: "400px", overflowY: "auto" }}>
                {leagues.map(league => (
                  <label key={league._id} style={{ display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", padding: "0.5rem", background: selectedLeagues.includes(league._id) ? "rgba(0,255,102,0.1)" : "var(--black)", border: "1px solid", borderColor: selectedLeagues.includes(league._id) ? "var(--green)" : "var(--grey)", transition: "all 0.2s" }}>
                    <input
                      type="checkbox"
                      checked={selectedLeagues.includes(league._id)}
                      onChange={() => toggleLeague(league._id)}
                      style={{ accentColor: "var(--green)", width: "16px", height: "16px", cursor: "pointer" }}
                    />
                    <span style={{ fontSize: "0.9rem" }}>{league.name}</span>
                  </label>
                ))}
              </div>
              <button
                className="primary"
                onClick={handleViewAnnouncements}
                disabled={isLoading}
                style={{ width: "100%", padding: "1rem", fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.2rem", letterSpacing: "0.05em" }}
              >
                {isLoading ? "Fetching..." : "View Announcements"}
              </button>
            </div>

            {/* Feed */}
            <div>
              {!isViewing ? (
                <div style={{ padding: "4rem 2rem", textAlign: "center", border: "1px dashed var(--grey)", background: "rgba(0,0,0,0.2)" }}>
                  <Megaphone size={64} color="var(--white-muted)" style={{ opacity: 0.2, marginBottom: "1rem" }} />
                  <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", color: "var(--white-dim)", margin: "0 0 0.5rem 0" }}>NO LEAGUES SELECTED</h3>
                  <p style={{ color: "var(--white-muted)", margin: 0 }}>Select leagues from the sidebar and click View Announcements to populate your feed.</p>
                </div>
              ) : (
                <div>
                  {/* League sub-tabs */}
                  {selectedLeagues.length > 1 && (
                    <div style={{ display: "flex", gap: "0.5rem", borderBottom: "1px solid var(--grey)", marginBottom: "2rem", overflowX: "auto", paddingBottom: "1px" }}>
                      {selectedLeagues.map(id => {
                        const lName = leagues.find(l => l._id === id)?.name || "League";
                        return (
                          <button key={id} onClick={() => setActiveTabLeagueId(id)} style={{ padding: "1rem 1.5rem", background: activeTabLeagueId === id ? "rgba(0,255,102,0.1)" : "transparent", border: "none", borderBottom: activeTabLeagueId === id ? "2px solid var(--green)" : "2px solid transparent", color: activeTabLeagueId === id ? "var(--green)" : "var(--white-muted)", fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.25rem", cursor: "pointer", transition: "color 0.2s", whiteSpace: "nowrap" }}>
                            {lName}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {isLoading ? (
                    <div style={{ textAlign: "center", padding: "4rem", color: "var(--white-muted)" }}>Loading latest events...</div>
                  ) : activeAnnouncements.length === 0 ? (
                    <div style={{ padding: "3rem", textAlign: "center", background: "var(--charcoal)", border: "1px solid var(--grey)", color: "var(--white-muted)" }}>
                      No announcements or match updates available for this league currently.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                      {activeAnnouncements.map((ann, idx) => (
                        <AnnouncementCard key={ann._id || idx} ann={ann} expandedCards={expandedCards} toggleExpand={toggleExpand} />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes livePulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.55; }
        }
      `}</style>
    </div>
  );
};

export default AnnouncementsPage;
