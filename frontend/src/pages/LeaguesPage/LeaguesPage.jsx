import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/auth.store";
import { useLeagueStore } from "../../stores/league.store";
import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import LeaguesTable from "../../components/LeaguesPage/LeaguesTable";
import SportFilter from "../../components/LeaguesPage/SportFilter";

const LeaguesPage = () => {
    const navigate = useNavigate();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const { leagues, getAllLeagues } = useLeagueStore();
    const [selectedSport, setSelectedSport] = useState("");

    // Gets all leagues and puts in 'leagues' variable
    useEffect(() => {
    getAllLeagues();
  }, []);

    const sports = [...new Set(leagues.map((l) => l.sportType))];
    const filteredLeagues =
    selectedSport === ""
      ? leagues
      : leagues.filter((l) => l.sportType === selectedSport);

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
            <SportFilter
                sports={sports}
                selectedSport={selectedSport}
                setSelectedSport={setSelectedSport}
            />
            {leagues.length === 0 ? (
                <p>No leagues found.</p>
                ) : (
                <LeaguesTable leagues={filteredLeagues} />
            )}
        </main>

    </div>
    );
  
};
export default LeaguesPage;