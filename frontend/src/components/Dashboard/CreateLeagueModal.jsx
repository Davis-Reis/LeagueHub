import styles from "./CreateLeagueModal.module.css";

const CreateLeagueModal = ({ children, onClose }) => {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

export default CreateLeagueModal;