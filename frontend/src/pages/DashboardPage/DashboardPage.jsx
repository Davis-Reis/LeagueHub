import Navbar from "../../components/Navbar";
import CreateLeagueModal from "../../components/Dashboard/CreateLeagueModal";
import { useState } from "react"; 
const DashboardPage = () => {
  const [showModal, setShowModal] = useState("");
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
      <button onClick={() => setShowModal(true)}>
        Create League
      </button>
      
      {showModal && (
        <CreateLeagueModal
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default DashboardPage;
