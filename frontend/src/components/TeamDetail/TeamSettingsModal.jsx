import CreateLeagueModal from "../Dashboard/CreateLeagueModal";
import { Icon } from "./teamDetail.utils";

const TeamSettingsModal = ({
  open,
  onClose,
  onOpenEditTeam,
  onOpenAddPlayer,
  onOpenAssignCoach,
  onDeleteTeam,
}) => {
  if (!open) return null;

  const baseButtonStyle = {
    padding: "1rem 1.5rem",
    textAlign: "left",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  };

  const subTextStyle = {
    fontSize: "0.8rem",
    color: "var(--white-muted)",
    textTransform: "none",
    letterSpacing: "normal",
  };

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
          TEAM <span style={{ color: "var(--green)" }}>SETTINGS</span>
        </h2>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <button
            className="outline"
            style={baseButtonStyle}
            onClick={onOpenEditTeam}
          >
            <div
              style={{
                width: "24px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Icon name="edit" size={20} color="var(--green)" />
            </div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                Edit Team Name
              </div>
              <div style={subTextStyle}>Change the team's display name</div>
            </div>
          </button>

          <button
            className="outline"
            style={baseButtonStyle}
            onClick={onOpenAddPlayer}
          >
            <div
              style={{
                width: "24px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Icon name="userPlus" size={20} color="var(--green)" />
            </div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                Add Players
              </div>
              <div style={subTextStyle}>Add new players to the roster</div>
            </div>
          </button>

          <button
            className="outline"
            style={baseButtonStyle}
            onClick={onOpenAssignCoach}
          >
            <div
              style={{
                width: "24px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Icon name="award" size={20} color="var(--green)" />
            </div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                Assign Coach
              </div>
              <div style={subTextStyle}>
                Set or change the team's head coach
              </div>
            </div>
          </button>

          <button
            className="outline"
            style={{
              ...baseButtonStyle,
              borderColor: "rgba(239, 68, 68, 0.3)",
              color: "#ef4444",
              marginTop: "0.5rem",
            }}
            onClick={onDeleteTeam}
          >
            <div
              style={{
                width: "24px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Icon name="trash" size={20} color="#ef4444" />
            </div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                Archive Team
              </div>
              <div style={subTextStyle}>Hide this team from active views</div>
            </div>
          </button>
        </div>

        <div
          style={{
            marginTop: "1.5rem",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="outline"
            style={{ padding: "0.75rem 1.5rem" }}
          >
            Close
          </button>
        </div>
      </div>
    </CreateLeagueModal>
  );
};

export default TeamSettingsModal;
