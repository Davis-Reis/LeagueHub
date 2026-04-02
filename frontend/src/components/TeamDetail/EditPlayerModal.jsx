import CreateLeagueModal from "../Dashboard/CreateLeagueModal";
import { labelStyle } from "./teamDetail.utils";

const EditPlayerModal = ({
  player,
  editPlayerForm,
  setEditPlayerForm,
  onClose,
  onSubmit,
}) => {
  if (!player) return null;

  const emailLocked = player?.inviteStatus === "accepted";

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
          EDIT <span style={{ color: "var(--green)" }}>PLAYER</span>
        </h2>

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Player Name</label>
            <input
              type="text"
              value={editPlayerForm.name}
              onChange={(e) =>
                setEditPlayerForm((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Jersey Number</label>
            <input
              type="number"
              value={editPlayerForm.jerseyNumber}
              onChange={(e) =>
                setEditPlayerForm((prev) => ({
                  ...prev,
                  jerseyNumber: e.target.value,
                }))
              }
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              value={editPlayerForm.email}
              onChange={(e) =>
                setEditPlayerForm((prev) => ({
                  ...prev,
                  email: e.target.value,
                }))
              }
              disabled={emailLocked}
              style={{
                width: "100%",
                opacity: emailLocked ? 0.6 : 1,
                cursor: emailLocked ? "not-allowed" : "text",
              }}
            />
            {emailLocked && (
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "var(--white-muted)",
                  marginTop: "0.5rem",
                }}
              >
                Email cannot be changed after the player has joined.
              </p>
            )}
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={labelStyle}>Phone Number</label>
            <input
              type="tel"
              inputMode="numeric"
              value={editPlayerForm.phone}
              onChange={(e) => {
                let value = e.target.value.replace(/[^0-9\s\-()+]/g, "");
                setEditPlayerForm((prev) => ({
                  ...prev,
                  phone: value,
                }));
              }}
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

export default EditPlayerModal;
