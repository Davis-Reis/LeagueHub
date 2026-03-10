import Navbar from "../../components/Navbar";
import CreateLeagueModal from "../../components/Dashboard/CreateLeagueModal";
import { useLeagueStore } from "../../stores/league.store";
import LeaguesTable from "../../components/LeaguesPage/LeaguesTable";
import styles from "./DashboardPage.module.css";
import { useState } from "react"; 
const DashboardPage = () => {
  const [showModal, setShowModal] = useState(false);
  const leagues = useLeagueStore((state) => state.leagues);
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
      <h1>Dashboard</h1>
      <div className={styles.actions}>
        <button className={styles.createButton} 
                onClick={() => setShowModal(true)}
        >
          Create League
        </button>
      </div>
      <LeaguesTable leagues={leagues}/>
      
      {showModal && (
        <CreateLeagueModal
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default DashboardPage;
