import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/auth.store";
import { useLeagueStore } from "../../stores/league.store";
import { useEffect } from "react";
import Navbar from "../../components/Navbar";
import LeaguesTable from "../../components/LeaguesPage/LeaguesTable";

const LeaguesPage = () => {
    const navigate = useNavigate();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const { leagues, getAllLeagues } = useLeagueStore();
    
    useEffect(() => {
    getAllLeagues();
  }, []);
    return (
    <div
      style={{
        fontFamily: "sans-serif",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Navbar />
        <main style={{ padding: "2rem" }}>
            <h1>Browse Leagues</h1>

            {leagues.length === 0 ? (
                <p>No leagues found.</p>
                ) : (
                <LeaguesTable leagues={leagues} />
            )}
        </main>

    </div>
    );
  
};
export default LeaguesPage;