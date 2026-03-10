import { useState } from "react";
import { useLeagueStore } from "../../stores/league.store";

// Displays the form for league creation. Will be rendered in a pop-up modal.
const LeagueForm = ({ onClose }) => {
  const [name, setName] = useState("");
  const [sportType, setSportType] = useState("");
  const [maxTeamCount, setMaxTeamCount] = useState("");
  const [seasonStart, setSeasonStart] = useState("");
  const [seasonEnd, setSeasonEnd] = useState("");
  const createLeague = useLeagueStore((state) => state.createLeague);


  async function handleSubmit(e) {
    e.preventDefault();

    try {
    await createLeague({
        name,
        sportType,
        seasonStart,
        seasonEnd,
        maxTeamCount, 
    });

    onClose();

    } catch (error) {
    console.error("Failed to create league", error);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        placeholder="League Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <select
        value={sportType}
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
        onChange={(e) => setMaxTeamCount(e.target.value)}
      />

      <input
        type="date"
        placeholder="Season Start"
        value={seasonStart}
        onChange={(e) => setSeasonStart(e.target.value)}
      />
      
      <input
        type="date"
        placeholder="Season End"
        value={seasonEnd}
        onChange={(e) => setSeasonEnd(e.target.value)}
      />

      <button type="button" onClick={onClose}>Cancel</button>
      <button type="submit">Save</button>
    </form>
  );
}
export default LeagueForm;