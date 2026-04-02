import CreateLeagueModal from "../Dashboard/CreateLeagueModal";
import { labelStyle } from "./teamDetail.utils";

const AddPlayerModal = ({
  open,
  onClose,
  onSubmit,
  playerForm,
  setPlayerForm,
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
          ADD <span style={{ color: "var(--green)" }}>PLAYER</span>
        </h2>

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Player Name</label>
            <input
              type="text"
              placeholder="Enter player name"
              value={playerForm.name}
              onChange={(e) =>
                setPlayerForm((prev) => ({ ...prev, name: e.target.value }))
              }
              style={{ width: "100%" }}
              autoFocus
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Jersey Number</label>
            <input
              type="number"
              placeholder="#"
              value={playerForm.jerseyNumber}
              onChange={(e) =>
                setPlayerForm((prev) => ({
                  ...prev,
                  jerseyNumber: e.target.value,
                }))
              }
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>
              Email {playerForm.sendInviteNow && "(Required)"}
            </label>
            <input
              type="email"
              placeholder="Enter player email"
              value={playerForm.email}
              onChange={(e) =>
                setPlayerForm((prev) => ({ ...prev, email: e.target.value }))
              }
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Phone Number (Optional)</label>
            <input
              type="tel"
              inputMode="numeric"
              placeholder="Enter player phone number"
              value={playerForm.phone}
              onChange={(e) => {
                let value = e.target.value.replace(/[^0-9\s\-()+]/g, "");
                setPlayerForm((prev) => ({ ...prev, phone: value }));
              }}
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                color: "var(--white-dim)",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={playerForm.sendInviteNow}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setPlayerForm((prev) => ({
                    ...prev,
                    sendInviteNow: checked,
                  }));

                  if (checked) {
                    setTimeout(() => {
                      document.querySelector('input[type="email"]')?.focus();
                    }, 0);
                  }
                }}
                style={{
                  width: "auto",
                  margin: 0,
                  padding: 0,
                  flex: "0 0 auto",
                }}
              />
              <span>Send invite now</span>
            </label>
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
              Add Player
            </button>
          </div>
        </form>
      </div>
    </CreateLeagueModal>
  );
};

export default AddPlayerModal;
