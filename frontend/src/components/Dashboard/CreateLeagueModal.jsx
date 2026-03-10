import LeagueForm from "../../components/Dashboard/LeagueForm";

const CreateLeagueModal = ({ onClose }) => {
  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Create League</h2>

        <LeagueForm onClose={onClose}/>

      </div>
    </div>
  );
}

export default CreateLeagueModal;