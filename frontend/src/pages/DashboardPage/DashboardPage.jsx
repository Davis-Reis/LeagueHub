import Navbar from "../../components/Navbar";
import CreateLeagueModal from "../../components/Dashboard/CreateLeagueModal";
import LeagueForm from "../../components/Dashboard/LeagueForm";
import DashboardLeaguesTable from "../../components/Dashboard/DashboardLeaguesTable";
import { useLeagueStore } from "../../stores/league.store";
import { useAuthStore } from "../../stores/auth.store";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { useNavigate } from "react-router-dom";
import { useTeamStore } from "../../stores/team.store";
import DashboardTeamsTable from "../../components/Dashboard/DashboardTeamsTable";

const DashboardPage = () => {
  const [showModal, setShowModal] = useState(false);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const { leagues, deleteLeague, createLeague, getAdminLeagues } =
    useLeagueStore(
      useShallow((state) => ({
        leagues: state.leagues,
        deleteLeague: state.deleteLeague,
        createLeague: state.createLeague,
        getAdminLeagues: state.getAdminLeagues,
      })),
    );

  const { myTeams, getMyTeams, leaveTeam } = useTeamStore();

  useEffect(() => {
    if (!user?._id) return;

    getAdminLeagues(user._id);
    getMyTeams();
  }, [user?._id]);

  const handleDelete = async (league) => {
    if (confirm(`Are you sure you want to delete ${league.name}?`)) {
      try {
        const result = await deleteLeague(league._id);
        toast.success(result.message);
      } catch (error) {
        toast.error(error.message);
      }
    }
  };

  const handleLeagueSubmit = async (leagueData) => {
    try {
      await createLeague(leagueData);
      toast.success("League created successfully!");
      setShowModal(false);
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    }
  };

  const handleLeaveTeam = async (team) => {
    if (confirm(`Are you sure you want to leave ${team.name}?`)) {
      try {
        await leaveTeam(team._id);
        toast.success("You left the team successfully.");
      } catch (error) {
        toast.error(error.message || "Failed to leave team.");
      }
    }
  };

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
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "3rem",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "var(--white-muted)",
                marginBottom: "0.5rem",
              }}
            >
              Welcome back, {user?.firstName}
            </div>
            <h1
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "3rem",
              }}
            >
              YOUR <span style={{ color: "var(--green)" }}>LEAGUES</span>
            </h1>
          </div>

          <button
            className="primary"
            onClick={() => setShowModal(true)}
            style={{ padding: "0.875rem 1.5rem" }}
          >
            + Create League
          </button>
        </div>

        {/* Stats Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "1.5rem",
            marginBottom: "3rem",
          }}
        >
          {[
            { label: "Total Leagues", value: leagues.length },
            {
              label: "Total Teams",
              value: leagues.reduce(
                (acc, l) => acc + (l.currentTeamCount || 0),
                0,
              ),
            },
            {
              label: "Active Seasons",
              value:
                leagues.filter((l) => l.status === "active").length ||
                leagues.length,
            },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                background: "var(--charcoal)",
                border: "1px solid var(--grey)",
                padding: "1.5rem",
              }}
            >
              <div
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "var(--white-muted)",
                  marginBottom: "0.5rem",
                }}
              >
                {stat.label}
              </div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "2.5rem",
                  color: "var(--green)",
                }}
              >
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Leagues Table Section */}
        <div
          style={{
            background: "var(--charcoal)",
            border: "1px solid var(--grey)",
          }}
        >
          <div
            style={{
              padding: "1.25rem 1.5rem",
              borderBottom: "1px solid var(--grey)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.25rem",
                letterSpacing: "0.05em",
              }}
            >
              ALL LEAGUES
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
              {leagues.length} {leagues.length === 1 ? "league" : "leagues"}
            </span>
          </div>

          {leagues.length === 0 ? (
            <div
              style={{
                padding: "4rem 2rem",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "4rem",
                  color: "var(--green)",
                  opacity: 0.2,
                  marginBottom: "1rem",
                }}
              >
                00
              </div>
              <p
                style={{ color: "var(--white-muted)", marginBottom: "1.5rem" }}
              >
                You haven't created any leagues yet.
              </p>
              <button className="primary" onClick={() => setShowModal(true)}>
                Create Your First League
              </button>
            </div>
          ) : (
            <div style={{ padding: "0.5rem" }}>
              <DashboardLeaguesTable
                leagues={leagues}
                onDelete={handleDelete}
              />
            </div>
          )}
        </div>

        {showModal && (
          <CreateLeagueModal onClose={() => setShowModal(false)}>
            <LeagueForm
              onSubmit={handleLeagueSubmit}
              onClose={() => setShowModal(false)}
            />
          </CreateLeagueModal>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "3rem",
            marginTop: "3rem",
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "3rem",
              }}
            >
              YOUR <span style={{ color: "var(--green)" }}>TEAMS</span>
            </h1>
          </div>
        </div>

        {/* Teams Table Section */}
        <div
          style={{
            background: "var(--charcoal)",
            border: "1px solid var(--grey)",
          }}
        >
          <div
            style={{
              padding: "1.25rem 1.5rem",
              borderBottom: "1px solid var(--grey)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.25rem",
                letterSpacing: "0.05em",
              }}
            >
              ALL TEAMS
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
              {myTeams.length} {myTeams.length === 1 ? "team" : "teams"}
            </span>
          </div>

          {myTeams.length === 0 ? (
            <div
              style={{
                padding: "4rem 2rem",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "4rem",
                  color: "var(--green)",
                  opacity: 0.2,
                  marginBottom: "1rem",
                }}
              >
                00
              </div>
              <p
                style={{ color: "var(--white-muted)", marginBottom: "1.5rem" }}
              >
                It looks like, you aren't on any team yet.
              </p>
              <button className="primary" onClick={() => navigate("/leagues")}>
                Browse leagues
              </button>
            </div>
          ) : (
            <div style={{ padding: "0.5rem" }}>
              <DashboardTeamsTable
                teams={myTeams}
                onLeaveTeam={handleLeaveTeam}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
