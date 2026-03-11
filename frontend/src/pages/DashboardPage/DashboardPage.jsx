import Navbar from "../../components/Navbar";
import CreateLeagueModal from "../../components/Dashboard/CreateLeagueModal";
import LeagueForm from "../../components/Dashboard/LeagueForm";
import DashboardLeaguesTable from "../../components/Dashboard/DashboardLeaguesTable";
import { useLeagueStore } from "../../stores/league.store";
import { useAuthStore } from "../../stores/auth.store";
import { toast } from "sonner";
import styles from "./DashboardPage.module.css";
import { useEffect, useState } from "react"; 
// zustand: select multiple states without infinite re-renders
import { useShallow } from 'zustand/react/shallow';

const DashboardPage = () => {
  const [showModal, setShowModal] = useState(false);
  const user = useAuthStore((s) => s.user);
  const { leagues, deleteLeague, updateLeague, createLeague, getAdminLeagues }
   = useLeagueStore( useShallow((state) => ({
      leagues: state.leagues,
      deleteLeague: state.deleteLeague,
      updateLeague: state.updateLeague,
      createLeague: state.createLeague,
      getAdminLeagues: state.getAdminLeagues
    }))
  );

  useEffect(() => {
  getAdminLeagues(user?._id);
}, []);
  const [editingLeague, setEditingLeague] = useState(null);

  const handleDelete = async (league) => {
    if (confirm(`Are you sure you want to delete ${league.name}?`)) {
      try {
        const result = await deleteLeague(league._id); // calling store function
        toast.success(result.message);
      } catch (error) {
        toast.error(error.message);
        console.error("Failed to create league", error);
        }
    }
  };
  
  // Handles form submission for both creation and edit of league data.
  const handleLeagueSubmit = async (leagueData) => {
    try {
      if (editingLeague) {
        await updateLeague(editingLeague._id, leagueData);
        toast.success("League updated successfully!");
        setEditingLeague(null);
      } else {
        await createLeague(leagueData);
        toast.success("League created successfully!");
      }

      setShowModal(false);
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    }
  };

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
        <DashboardLeaguesTable
          leagues={leagues}
          onEdit={(league) => {
            setEditingLeague(league);
            setTimeout(() => setShowModal(true), 0);
          }}
          onDelete={handleDelete}
        />
        
        
        {showModal && ( // modal pops up either for league creation or editing.
          <CreateLeagueModal onClose={() => setShowModal(false)}>
            <LeagueForm
              league={editingLeague}
              onSubmit={handleLeagueSubmit}
              onClose={() => {setShowModal(false);
                              setEditingLeague(null);
              }}
            />
          </CreateLeagueModal>
        )}
    </div>
  );
};

export default DashboardPage;
