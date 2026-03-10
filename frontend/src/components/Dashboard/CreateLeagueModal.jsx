import LeagueForm from "./LeagueForm";
import styles from "./CreateLeagueModal.module.css";

const CreateLeagueModal = ({ onClose }) => {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Create League</h2>

        <LeagueForm onClose={onClose} />
      </div>
    </div>
  );
};

export default CreateLeagueModal;