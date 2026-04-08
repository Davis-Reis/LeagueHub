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

const TeamDetailPage = () => {
  const { leagueId, teamId } = useParams();
  const navigate = useNavigate();

  const fetchMembership = useLeagueRoleStore((s) => s.fetchMembership);
  const getRole = useLeagueRoleStore((s) => s.getRole);

  const role = getRole(leagueId);
  const isAdmin = role === "admin";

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
  const [coachName, setCoachName] = useState("");
  const [league, setLeague] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  const { getLeagueById } = useLeagueStore();
  const { createLeagueInvite } = useLeagueInviteStore();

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
      setCoachName(teamData.coach || "");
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
    if (!isAdmin) return toast.error("Only admins can add players.");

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
        await createLeagueInvite(leagueId, {
          email: playerForm.email,
          role: "player",
          teamId,
          playerId: createdPlayer._id,
        });

        toast.success("Player added and invite sent.");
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
    if (!isAdmin) return toast.error("Only admins can remove players.");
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
    if (!isAdmin) return toast.error("Only admins can edit players.");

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

  const handleAssignCoach = async (e) => {
    e.preventDefault();

    try {
      if (updateTeam) {
        await updateTeam(teamId, { coach: coachName.trim() });
        toast.success(coachName.trim() ? "Coach assigned" : "Coach removed");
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
        `Delete "${team.name}"? This will remove all players and cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      if (deleteTeam) {
        await deleteTeam(teamId);
        toast.success("Team deleted");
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
      await createLeagueInvite(leagueId, {
        email: player.email,
        role: "player",
        teamId,
        playerId: player._id,
      });

      toast.success(`Invite sent to ${player.name}`);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    }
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
          onOpenAddPlayer={isAdmin ? () => setShowAddPlayer(true) : null}
        />

        <TeamStats
          team={team}
          onOpenAssignCoach={
            isAdmin ? () => setShowAssignCoach(true) : undefined
          }
        />

        <RosterSection
          players={team.players}
          onAddPlayer={isAdmin ? () => setShowAddPlayer(true) : undefined}
          onEditPlayer={isAdmin ? openEditPlayer : undefined}
          onRemovePlayer={isAdmin ? handleRemovePlayer : undefined}
          onSendInvite={isAdmin ? handleSendInvite : undefined}
        />
      </div>

      {isAdmin && (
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

          <AssignCoachModal
            open={showAssignCoach}
            onClose={() => setShowAssignCoach(false)}
            coachName={coachName}
            setCoachName={setCoachName}
            onSubmit={handleAssignCoach}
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
