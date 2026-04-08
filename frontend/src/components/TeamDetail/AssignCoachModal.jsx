import CreateLeagueModal from "../Dashboard/CreateLeagueModal";
import { labelStyle } from "./teamDetail.utils";

const AssignCoachModal = ({
  open,
  onClose,
  coachName,
  setCoachName,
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
          ASSIGN <span style={{ color: "var(--green)" }}>COACH</span>
        </h2>

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={labelStyle}>Coach Name</label>
            <input
              type="text"
              placeholder="Enter coach name (leave empty to remove)"
              value={coachName}
              onChange={(e) => setCoachName(e.target.value)}
              style={{ width: "100%" }}
              autoFocus
            />
            <p
              style={{
                fontSize: "0.75rem",
                color: "var(--white-muted)",
                marginTop: "0.5rem",
              }}
            >
              Leave blank and save to remove the current coach.
            </p>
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
              {coachName.trim() ? "Assign Coach" : "Remove Coach"}
            </button>
          </div>
        </form>
      </div>
    </CreateLeagueModal>
  );
};

export default AssignCoachModal;
