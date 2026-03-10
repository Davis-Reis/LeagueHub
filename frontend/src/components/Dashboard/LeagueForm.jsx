import { useState } from "react";
import { toast } from "sonner";
import { useLeagueStore } from "../../stores/league.store";
import styles from "./LeagueForm.module.css";

// Displays the form for league creation. Will be rendered in a pop-up modal.
const LeagueForm = ({ onClose }) => {
  const [name, setName] = useState("");
  const [sportType, setSportType] = useState("");
  const [maxTeamCount, setMaxTeamCount] = useState("");
  const [seasonStart, setSeasonStart] = useState("");
  const [seasonEnd, setSeasonEnd] = useState("");
  const createLeague = useLeagueStore((state) => state.createLeague);


  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
    const result = await createLeague({
        name,
        sportType,
        seasonStart,
        seasonEnd,
        maxTeamCount, 
    });

    toast.success(result.message);
    onClose();

    } catch (error) {
    toast.error(error.message);
    console.error("Failed to create league", error);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <input
        placeholder="League Name"
        value={name}
        required
        onChange={(e) => setName(e.target.value)}
      />

      <select
        value={sportType}
        required
        onChange={(e) => setSportType(e.target.value)}
      >
        <option value="">Select sport</option>
        <option value="Soccer">Soccer</option>
        <option value="Volleyball">Volleyball</option>
        <option value="Football">Football</option>
        <option value="Basketball">Basketball</option>
      </select>

      <input
        type="number"
        placeholder="Number of Teams"
        value={maxTeamCount}
        required
        onChange={(e) => setMaxTeamCount(e.target.value)}
      />

        <div className={styles.dateField}>
            <label className={styles.dateLabel}>Season Start</label>
            <input
                type="date"
                value={seasonStart}
                required
                onChange={(e) => setSeasonStart(e.target.value)}
            />
        </div>

        <div className={styles.dateField}>
            <label className={styles.dateLabel}>Season End</label>
            <input
                type="date"
                value={seasonEnd}
                required
                onChange={(e) => setSeasonEnd(e.target.value)}
            />
        </div>
        <div className={styles.buttonRow}>
            <button
                type="button"
                onClick={onClose}
                className={styles.cancelButton}
            >
                Cancel
            </button>

            <button
                type="submit"
                className={styles.saveButton}
            >
                Save
            </button>
        </div>
    </form>
  );
}
export default LeagueForm;