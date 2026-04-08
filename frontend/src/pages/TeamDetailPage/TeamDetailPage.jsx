import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";

import Navbar from "../../components/Navbar";
import TeamHeader from "../../components/TeamDetail/TeamHeader";
import TeamStats from "../../components/TeamDetail/TeamStats";
import RosterSection from "../../components/TeamDetail/RosterSection";
import AddPlayerModal from "../../components/TeamDetail/AddPlayerModal";
import EditPlayerModal from "../../components/TeamDetail/EditPlayerModal";
import AssignCoachModal from "../../components/TeamDetail/AssignCoachModal";
import TeamSettingsModal from "../../components/TeamDetail/TeamSettingsModal";
import EditTeamModal from "../../components/TeamDetail/EditTeamModal";

import { useLeagueStore } from "../../stores/league.store";
import { useTeamStore } from "../../stores/team.store";
import { useLeagueInviteStore } from "../../stores/leagueInvite.store";
import { useLeagueRoleStore } from "../../stores/leagueRole.store";
import { useAuthStore } from "../../stores/auth.store";
import { useAnnouncementStore } from "../../stores/announcement.store";
import { useAttendanceStore } from "../../stores/attendance.store";
import { useGameStore } from "../../stores/game.store";

const TeamDetailPage = () => {
  const { leagueId, teamId } = useParams();
  const navigate = useNavigate();

  const fetchMembership = useLeagueRoleStore((s) => s.fetchMembership);
  const getRole = useLeagueRoleStore((s) => s.getRole);
  const currentUser = useAuthStore((s) => s.user);

  const role = getRole(leagueId);
  const isAdmin = role === "admin";
  const isCoach = role === "coach";

  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [showEditTeam, setShowEditTeam] = useState(false);
  const [showEditPlayer, setShowEditPlayer] = useState(null);
  const [showAssignCoach, setShowAssignCoach] = useState(false);

  const [playerForm, setPlayerForm] = useState({
    name: "",
    jerseyNumber: "",
    email: "",
    phone: "",
    sendInviteNow: false,
  });

  const [editPlayerForm, setEditPlayerForm] = useState({
    name: "",
    jerseyNumber: "",
    email: "",
    phone: "",
  });

  const [teamNameEdit, setTeamNameEdit] = useState("");
  const [league, setLeague] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  // Announcement state
  const [announcementBody, setAnnouncementBody] = useState("");
  const [announcementTitle, setAnnouncementTitle] = useState("");

  // Attendance state
  const [showAttendance, setShowAttendance] = useState(null); // gameId
  const [attendanceForm, setAttendanceForm] = useState({});
  const [selectedPlayerHistory, setSelectedPlayerHistory] = useState(null);
  const [historyDateFrom, setHistoryDateFrom] = useState("");
  const [historyDateTo, setHistoryDateTo] = useState("");
  const [teamGames, setTeamGames] = useState([]);

  const { getLeagueById } = useLeagueStore();
  const { createLeagueInvite } = useLeagueInviteStore();

  const {
    announcements,
    getTeamAnnouncements,
    createAnnouncement,
    deleteAnnouncement,
  } = useAnnouncementStore();

  const {
    attendance,
    counts: attendanceCounts,
    playerHistory,
    getGameAttendance,
    saveAttendance: saveAttendanceAction,
    getPlayerAttendance,
  } = useAttendanceStore();

  const { getGamesByLeagueId } = useGameStore();

  const {
    getTeamById,
    addPlayerToTeam,
    updateTeam,
    removePlayerFromTeam,
    updatePlayer,
    deleteTeam,
  } = useTeamStore(
    useShallow((state) => ({
      getTeamById: state.getTeamById,
      addPlayerToTeam: state.addPlayerToTeam,
      updateTeam: state.updateTeam,
      removePlayerFromTeam: state.removePlayerFromTeam,
      updatePlayer: state.updatePlayer,
      deleteTeam: state.deleteTeam,
    })),
  );

  const fetchData = async () => {
    try {
      setLoading(true);

      const [leagueData, teamData] = await Promise.all([
        getLeagueById(leagueId),
        getTeamById(teamId),
      ]);

      setLeague(leagueData);
      setTeam(teamData);
      setTeamNameEdit(teamData.name);

      getTeamAnnouncements(teamId).catch(() => {});

      getGamesByLeagueId(leagueId).then((allGames) => {
        const myGames = (allGames || []).filter(
          (g) =>
            !g.isByeMatch &&
            (g.homeTeam?._id === teamId || g.awayTeam?._id === teamId),
        );
        setTeamGames(myGames);
      }).catch(() => {});
    } catch (error) {
      toast.error("Failed to load team");
      navigate(`/dashboard/league/${leagueId}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (leagueId) {
      fetchMembership(leagueId);
    }
  }, [leagueId, fetchMembership]);

  useEffect(() => {
    fetchData();
  }, [leagueId, teamId]);

  const resetAddPlayerForm = () => {
    setPlayerForm({
      name: "",
      jerseyNumber: "",
      email: "",
      phone: "",
      sendInviteNow: false,
    });
  };

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    if (!canManageRoster) return toast.error("You don't have permission to add players.");

    if (!playerForm.name || !playerForm.jerseyNumber) {
      toast.error("Player name and jersey number are required.");
      return;
    }

    if (playerForm.sendInviteNow && !playerForm.email.trim()) {
      toast.error("Email is required to send an invite.");
      return;
    }

    try {
      const result = await addPlayerToTeam(teamId, {
        name: playerForm.name,
        jerseyNumber: Number(playerForm.jerseyNumber),
        email: playerForm.email || "",
        phone: playerForm.phone.replace(/\D/g, ""),
      });

      const createdTeam = result.team;
      const createdPlayer = createdTeam.players[createdTeam.players.length - 1];

      if (playerForm.sendInviteNow && playerForm.email) {
        const inviteResult = await createLeagueInvite(leagueId, {
          email: playerForm.email,
          role: "player",
          teamId,
          playerId: createdPlayer._id,
        });

        if (inviteResult.inviteLink) {
          toast.success(`Invite link: ${inviteResult.inviteLink}`, { duration: 30000 });
          console.log("Invite link:", inviteResult.inviteLink);
        } else {
          toast.success("Player added and invite sent.");
        }
      } else {
        toast.success(result.message);
      }

      resetAddPlayerForm();
      setShowAddPlayer(false);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleRemovePlayer = async (playerId, playerName) => {
    if (!canManageRoster) return toast.error("You don't have permission to remove players.");
    if (!confirm(`Remove ${playerName} from the team?`)) return;

    try {
      if (removePlayerFromTeam) {
        await removePlayerFromTeam(teamId, playerId);
        toast.success("Player removed");
        fetchData();
      } else {
        toast.info("Remove player feature coming soon");
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const openEditPlayer = (player) => {
    setEditPlayerForm({
      name: player.name,
      jerseyNumber: player.jerseyNumber,
      email: player.email || "",
      phone: player.phone || "",
    });
    setShowEditPlayer(player);
  };

  const handleEditPlayer = async (e) => {
    e.preventDefault();
    if (!canManageRoster) return toast.error("You don't have permission to edit players.");

    try {
      await updatePlayer(teamId, showEditPlayer._id, {
        name: editPlayerForm.name,
        jerseyNumber: Number(editPlayerForm.jerseyNumber),
        email:
          showEditPlayer?.inviteStatus === "accepted"
            ? showEditPlayer.email || ""
            : editPlayerForm.email || "",
        phone: editPlayerForm.phone.replace(/\D/g, ""),
      });

      toast.success("Player updated");
      setShowEditPlayer(null);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleUpdateTeam = async (e) => {
    e.preventDefault();

    try {
      if (updateTeam) {
        await updateTeam(teamId, { name: teamNameEdit });
        toast.success("Team updated");
        setShowEditTeam(false);
        fetchData();
      } else {
        toast.info("Update team feature coming soon");
        setShowEditTeam(false);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleAssignCoach = async ({ coachUserId, coach }) => {
    try {
      if (updateTeam) {
        await updateTeam(teamId, { coach, coachUserId });
        toast.success(coach ? "Coach assigned" : "Coach removed");
        setShowAssignCoach(false);
        fetchData();
      } else {
        toast.info("Assign coach feature coming soon");
        setShowAssignCoach(false);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteTeam = async () => {
    if (
      !confirm(
        `Archive "${team.name}"? It will be removed from active views.`,
      )
    ) {
      return;
    }

    try {
      if (deleteTeam) {
        await deleteTeam(teamId);
        toast.success("Team archived");
        navigate(`/dashboard/league/${leagueId}`);
      } else {
        toast.info("Delete team feature coming soon");
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSendInvite = async (player) => {
    if (!player.email) {
      toast.error("Player must have an email before sending an invite.");
      return;
    }

    try {
      const result = await createLeagueInvite(leagueId, {
        email: player.email,
        role: "player",
        teamId,
        playerId: player._id,
      });

      if (result.inviteLink) {
        toast.success(`Invite link: ${result.inviteLink}`, { duration: 30000 });
        console.log("Invite link:", result.inviteLink);
      } else {
        toast.success(`Invite sent to ${player.name}`);
      }
      fetchData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Announcement handlers
  const handlePostAnnouncement = async () => {
    if (!announcementBody.trim()) return toast.error("Announcement body is required.");
    try {
      await createAnnouncement(teamId, { title: announcementTitle.trim(), body: announcementBody.trim() });
      toast.success("Announcement posted!");
      setAnnouncementBody("");
      setAnnouncementTitle("");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!confirm("Delete this announcement?")) return;
    try {
      await deleteAnnouncement(id);
      toast.success("Announcement deleted.");
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Attendance handlers
  const openAttendance = async (gameId) => {
    if (showAttendance === gameId) {
      setShowAttendance(null);
      return;
    }
    setShowAttendance(gameId);
    try {
      const data = await getGameAttendance(gameId, teamId);
      const form = {};
      (data.attendance || []).forEach((a) => {
        form[a.player] = a.status;
      });
      if (team?.players) {
        team.players.forEach((p) => {
          if (!form[p._id]) form[p._id] = "unknown";
        });
      }
      setAttendanceForm(form);
    } catch {
      if (team?.players) {
        const form = {};
        team.players.forEach((p) => { form[p._id] = "unknown"; });
        setAttendanceForm(form);
      }
    }
  };

  const handleSaveAttendance = async () => {
    if (!showAttendance) return;
    const records = Object.entries(attendanceForm).map(([playerId, status]) => {
      const player = team.players.find((p) => p._id === playerId);
      return {
        playerId,
        playerName: player?.name || "Unknown",
        jerseyNumber: player?.jerseyNumber ?? null,
        status,
      };
    });
    try {
      await saveAttendanceAction(showAttendance, teamId, records);
      toast.success("Attendance saved!");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const openPlayerHistory = async (player) => {
    setSelectedPlayerHistory(player);
    setHistoryDateFrom("");
    setHistoryDateTo("");
    try {
      await getPlayerAttendance(teamId, player._id);
    } catch { /* ignore */ }
  };

  const handleFilterHistory = async () => {
    if (!selectedPlayerHistory) return;
    try {
      await getPlayerAttendance(teamId, selectedPlayerHistory._id, historyDateFrom || undefined, historyDateTo || undefined);
    } catch { /* ignore */ }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "TBD";
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric",
    });
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--black)" }}>
        <Navbar />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "50vh",
            color: "var(--white-muted)",
          }}
        >
          Loading...
        </div>
      </div>
    );
  }

  if (!team || !league) return null;

  const isAssignedCoach =
    isCoach && team.coachUserId && currentUser?._id === team.coachUserId;
  const canManageRoster = isAdmin || isAssignedCoach;

  return (
    <div style={{ minHeight: "100vh", background: "var(--black)" }}>
      <Navbar />

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "3rem 4rem",
        }}
      >
        <TeamHeader
          league={league}
          team={team}
          leagueId={leagueId}
          navigate={navigate}
          onOpenSettings={isAdmin ? () => setShowConfig(true) : null}
          onOpenAddPlayer={canManageRoster ? () => setShowAddPlayer(true) : null}
        />

        {isCoach && !isAssignedCoach && (
          <div
            style={{
              background: "rgba(59,130,246,0.12)",
              border: "1px solid rgba(59,130,246,0.35)",
              color: "#93c5fd",
              padding: "0.9rem 1rem",
              marginBottom: "1.5rem",
              fontSize: "0.85rem",
            }}
          >
            View-only mode: you can view this team, but only the assigned coach can
            edit roster, attendance, and announcements.
          </div>
        )}

        <TeamStats
          team={team}
          onOpenAssignCoach={
            isAdmin ? () => setShowAssignCoach(true) : undefined
          }
        />

        <RosterSection
          players={team.players}
          onAddPlayer={canManageRoster ? () => setShowAddPlayer(true) : undefined}
          onEditPlayer={canManageRoster ? openEditPlayer : undefined}
          onRemovePlayer={canManageRoster ? handleRemovePlayer : undefined}
          onSendInvite={canManageRoster ? handleSendInvite : undefined}
        />

        {/* ─── Announcements Section ─── */}
        <div style={{ marginTop: "3rem" }}>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.75rem", marginBottom: "1.5rem" }}>
            TEAM <span style={{ color: "var(--green)" }}>ANNOUNCEMENTS</span>
          </h2>

          {canManageRoster && (
            <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "1.5rem", marginBottom: "1.5rem" }}>
              <input
                type="text"
                placeholder="Title (optional)"
                value={announcementTitle}
                onChange={(e) => setAnnouncementTitle(e.target.value)}
                style={{ width: "100%", padding: "0.75rem 1rem", marginBottom: "0.75rem" }}
              />
              <textarea
                placeholder="Write an announcement for your team..."
                value={announcementBody}
                onChange={(e) => setAnnouncementBody(e.target.value)}
                rows={3}
                style={{ width: "100%", padding: "0.75rem 1rem", resize: "vertical", background: "var(--slate)", border: "1px solid var(--grey)", color: "var(--white)", fontFamily: "inherit", fontSize: "0.9rem" }}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.75rem" }}>
                <button className="primary" onClick={handlePostAnnouncement} style={{ padding: "0.6rem 1.5rem" }}>
                  Post Announcement
                </button>
              </div>
            </div>
          )}

          {announcements.length === 0 ? (
            <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2.5rem", textAlign: "center" }}>
              <p style={{ color: "var(--white-muted)" }}>No announcements yet.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {announcements.map((a) => (
                <div key={a._id} style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                    <div>
                      {a.title && <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "0.25rem" }}>{a.title}</div>}
                      <div style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
                        {a.author?.name || "Unknown"} &middot; {new Date(a.createdAt).toLocaleString()}
                      </div>
                    </div>
                    {canManageRoster && (
                      <button
                        onClick={() => handleDeleteAnnouncement(a._id)}
                        style={{ background: "transparent", border: "none", color: "var(--white-muted)", cursor: "pointer", fontSize: "0.8rem" }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <p style={{ color: "var(--white-dim)", fontSize: "0.9rem", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{a.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ─── Team Schedule & Attendance Section ─── */}
        <div style={{ marginTop: "3rem" }}>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.75rem", marginBottom: "1.5rem" }}>
            GAMES & <span style={{ color: "var(--green)" }}>ATTENDANCE</span>
          </h2>

          {teamGames.length === 0 ? (
            <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "2.5rem", textAlign: "center" }}>
              <p style={{ color: "var(--white-muted)" }}>No games scheduled for this team yet.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {teamGames.map((game) => (
                <div key={game._id} style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {game.homeTeam?.name || "Home"} vs {game.awayTeam?.name || "Away"}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--white-muted)", marginTop: "0.25rem" }}>
                        Week {game.week} &middot; {formatDate(game.gameDate)} &middot; {game.location || "TBD"}
                      </div>
                      <div style={{
                        display: "inline-block", marginTop: "0.4rem", padding: "0.15rem 0.5rem",
                        fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.05em",
                        background: game.status === "completed" ? "rgba(0,255,135,0.15)" : game.status === "live" ? "rgba(255,107,107,0.15)" : "rgba(255,255,255,0.08)",
                        color: game.status === "completed" ? "var(--green)" : game.status === "live" ? "#ff6b6b" : "var(--white-muted)",
                        border: `1px solid ${game.status === "completed" ? "rgba(0,255,135,0.3)" : game.status === "live" ? "rgba(255,107,107,0.3)" : "var(--grey)"}`,
                      }}>
                        {game.status === "completed" ? `Final ${game.scoreHome} - ${game.scoreAway}` : game.status === "live" ? `Live ${game.scoreHome} - ${game.scoreAway}` : "Scheduled"}
                      </div>
                    </div>
                    {canManageRoster && (
                      <button
                        onClick={() => openAttendance(game._id)}
                        style={{
                          padding: "0.5rem 1rem", background: showAttendance === game._id ? "var(--green)" : "transparent",
                          border: `1px solid ${showAttendance === game._id ? "var(--green)" : "var(--grey)"}`,
                          color: showAttendance === game._id ? "var(--black)" : "var(--white-dim)",
                          cursor: "pointer", fontSize: "0.8rem", fontWeight: 600, transition: "all 0.15s",
                        }}
                      >
                        {showAttendance === game._id ? "▾ Attendance" : "▸ Attendance"}
                      </button>
                    )}
                  </div>

                  {showAttendance === game._id && (
                    <div style={{ marginTop: "1rem", borderTop: "1px solid var(--grey)", paddingTop: "1rem" }}>
                      {/* Attendance counts */}
                      <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1rem" }}>
                        {[
                          { label: "Present", count: attendanceCounts.present, color: "var(--green)" },
                          { label: "Absent", count: attendanceCounts.absent, color: "#ff6b6b" },
                          { label: "Unknown", count: attendanceCounts.unknown, color: "var(--white-muted)" },
                        ].map((s) => (
                          <div key={s.label} style={{ textAlign: "center" }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: s.color }}>{s.count}</div>
                            <div style={{ fontSize: "0.7rem", color: "var(--white-muted)", textTransform: "uppercase" }}>{s.label}</div>
                          </div>
                        ))}
                      </div>

                      {(!team?.players || team.players.length === 0) ? (
                        <p style={{ color: "var(--white-muted)", fontSize: "0.85rem" }}>No players on roster.</p>
                      ) : (
                        <>
                          {attendance.length === 0 && Object.keys(attendanceForm).length === 0 && (
                            <p style={{ color: "var(--white-muted)", fontSize: "0.85rem", marginBottom: "1rem" }}>No attendance recorded yet.</p>
                          )}
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                            {team.players.map((player) => (
                              <div key={player._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.6rem 0.75rem", background: "var(--slate)", border: "1px solid var(--grey)" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", color: "var(--green)", width: "28px", textAlign: "center" }}>
                                    {player.jerseyNumber}
                                  </span>
                                  <span style={{ fontWeight: 500 }}>{player.name}</span>
                                </div>
                                <div style={{ display: "flex", gap: "0.4rem" }}>
                                  {["present", "absent", "unknown"].map((s) => (
                                    <button
                                      key={s}
                                      onClick={() => setAttendanceForm((prev) => ({ ...prev, [player._id]: s }))}
                                      style={{
                                        padding: "0.3rem 0.7rem", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer",
                                        textTransform: "capitalize", transition: "all 0.15s",
                                        background: attendanceForm[player._id] === s
                                          ? (s === "present" ? "var(--green)" : s === "absent" ? "#ff6b6b" : "var(--grey)")
                                          : "transparent",
                                        color: attendanceForm[player._id] === s
                                          ? (s === "present" || s === "absent" ? "#000" : "var(--white)")
                                          : "var(--white-muted)",
                                        border: `1px solid ${attendanceForm[player._id] === s
                                          ? (s === "present" ? "var(--green)" : s === "absent" ? "#ff6b6b" : "var(--grey)")
                                          : "var(--grey)"}`,
                                      }}
                                    >
                                      {s}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
                            <button className="primary" onClick={handleSaveAttendance} style={{ padding: "0.6rem 1.5rem" }}>
                              Save Attendance
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ─── Player Attendance History Section ─── */}
        {team?.players?.length > 0 && (
          <div style={{ marginTop: "3rem" }}>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.75rem", marginBottom: "1.5rem" }}>
              ATTENDANCE <span style={{ color: "var(--green)" }}>HISTORY</span>
            </h2>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.5rem" }}>
              {team.players.map((player) => (
                <button
                  key={player._id}
                  onClick={() => openPlayerHistory(player)}
                  style={{
                    padding: "0.5rem 1rem", cursor: "pointer", fontSize: "0.85rem", fontWeight: 500, transition: "all 0.15s",
                    background: selectedPlayerHistory?._id === player._id ? "var(--green)" : "transparent",
                    border: `1px solid ${selectedPlayerHistory?._id === player._id ? "var(--green)" : "var(--grey)"}`,
                    color: selectedPlayerHistory?._id === player._id ? "var(--black)" : "var(--white-dim)",
                  }}
                >
                  #{player.jerseyNumber} {player.name}
                </button>
              ))}
            </div>

            {selectedPlayerHistory && playerHistory && (
              <div style={{ background: "var(--charcoal)", border: "1px solid var(--grey)", padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.25rem" }}>
                      #{selectedPlayerHistory.jerseyNumber}{" "}
                      <span style={{ color: "var(--green)" }}>{selectedPlayerHistory.name}</span>
                    </h3>
                    <div style={{ fontSize: "0.85rem", color: "var(--white-muted)", marginTop: "0.25rem" }}>
                      Attended {playerHistory.summary?.attended ?? 0} out of {playerHistory.summary?.total ?? 0} events
                      {playerHistory.summary?.total > 0 && ` (${playerHistory.summary.rate}%)`}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <input type="date" value={historyDateFrom} onChange={(e) => setHistoryDateFrom(e.target.value)} style={{ padding: "0.5rem 0.75rem", fontSize: "0.8rem" }} />
                    <span style={{ color: "var(--white-muted)" }}>to</span>
                    <input type="date" value={historyDateTo} onChange={(e) => setHistoryDateTo(e.target.value)} style={{ padding: "0.5rem 0.75rem", fontSize: "0.8rem" }} />
                    <button onClick={handleFilterHistory} style={{ padding: "0.5rem 1rem", background: "var(--green)", border: "1px solid var(--green)", color: "var(--black)", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600 }}>
                      Filter
                    </button>
                  </div>
                </div>

                {/* Attendance rate bar */}
                {playerHistory.summary?.total > 0 && (
                  <div style={{ background: "var(--slate)", height: "8px", marginBottom: "1.5rem", overflow: "hidden" }}>
                    <div style={{ background: "var(--green)", height: "100%", width: `${playerHistory.summary.rate}%`, transition: "width 0.3s" }} />
                  </div>
                )}

                {(!playerHistory.records || playerHistory.records.length === 0) ? (
                  <p style={{ color: "var(--white-muted)", textAlign: "center", padding: "1rem" }}>No attendance history found for this period.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {playerHistory.records.map((r) => (
                      <div key={r._id} style={{
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        padding: "0.6rem 0.75rem", background: "var(--slate)", border: "1px solid var(--grey)",
                      }}>
                        <div style={{ fontSize: "0.85rem" }}>
                          Week {r.game?.week || "?"} &middot; {formatDate(r.game?.gameDate)}
                        </div>
                        <span style={{
                          padding: "0.2rem 0.6rem", fontSize: "0.75rem", fontWeight: 600, textTransform: "capitalize",
                          background: r.status === "present" ? "rgba(0,255,135,0.15)" : r.status === "absent" ? "rgba(255,107,107,0.15)" : "rgba(255,255,255,0.08)",
                          color: r.status === "present" ? "var(--green)" : r.status === "absent" ? "#ff6b6b" : "var(--white-muted)",
                          border: `1px solid ${r.status === "present" ? "rgba(0,255,135,0.3)" : r.status === "absent" ? "rgba(255,107,107,0.3)" : "var(--grey)"}`,
                        }}>
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {canManageRoster && (
        <>
          <AddPlayerModal
            open={showAddPlayer}
            onClose={() => setShowAddPlayer(false)}
            onSubmit={handleAddPlayer}
            playerForm={playerForm}
            setPlayerForm={setPlayerForm}
          />

          <EditPlayerModal
            player={showEditPlayer}
            editPlayerForm={editPlayerForm}
            setEditPlayerForm={setEditPlayerForm}
            onClose={() => setShowEditPlayer(null)}
            onSubmit={handleEditPlayer}
          />
        </>
      )}

      {isAdmin && (
        <>
          <AssignCoachModal
            open={showAssignCoach}
            onClose={() => setShowAssignCoach(false)}
            leagueId={leagueId}
            currentCoachUserId={team?.coachUserId || null}
            onSubmit={handleAssignCoach}
            onSendCoachInvite={async (email) => {
              const result = await createLeagueInvite(leagueId, {
                email,
                role: "coach",
              });
              if (result?.inviteLink) {
                toast.success(`Coach invite sent! Link: ${result.inviteLink}`, {
                  duration: 15000,
                });
              } else {
                toast.success("Coach invite sent!");
              }
            }}
          />

          <TeamSettingsModal
            open={showConfig}
            onClose={() => setShowConfig(false)}
            onOpenEditTeam={() => {
              setShowConfig(false);
              setShowEditTeam(true);
            }}
            onOpenAddPlayer={() => {
              setShowConfig(false);
              setShowAddPlayer(true);
            }}
            onOpenAssignCoach={() => {
              setShowConfig(false);
              setShowAssignCoach(true);
            }}
            onDeleteTeam={() => {
              setShowConfig(false);
              handleDeleteTeam();
            }}
          />

          <EditTeamModal
            open={showEditTeam}
            onClose={() => setShowEditTeam(false)}
            teamNameEdit={teamNameEdit}
            setTeamNameEdit={setTeamNameEdit}
            onSubmit={handleUpdateTeam}
          />
        </>
      )}
    </div>
  );
};

export default TeamDetailPage;
