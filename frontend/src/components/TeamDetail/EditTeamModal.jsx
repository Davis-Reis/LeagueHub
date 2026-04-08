import CreateLeagueModal from "../Dashboard/CreateLeagueModal";
import { labelStyle } from "./teamDetail.utils";

const EditTeamModal = ({
  open,
  onClose,
  teamNameEdit,
  setTeamNameEdit,
  onSubmit,
}) => {
  if (!open) return null;

  return (
    <CreateLeagueModal onClose={onClose}>
      <div>
        <h2
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "1.75rem",
            marginBottom: "1.5rem",
          }}
        >
          EDIT <span style={{ color: "var(--green)" }}>TEAM</span>
        </h2>

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={labelStyle}>Team Name</label>
            <input
              type="text"
              value={teamNameEdit}
              onChange={(e) => setTeamNameEdit(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>

          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "flex-end",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="outline"
              style={{ padding: "0.75rem 1.5rem" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="primary"
              style={{ padding: "0.75rem 1.5rem" }}
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </CreateLeagueModal>
  );
};

export default EditTeamModal;
