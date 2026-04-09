import { Mail, Phone } from "lucide-react";
import {
  actionButtonStyle,
  formatPhone,
  getInviteLabel,
} from "./teamDetail.utils";

const thBase = {
  padding: "1rem 1.5rem",
  fontSize: "0.7rem",
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  color: "var(--white-muted)",
  borderBottom: "1px solid var(--grey)",
  fontWeight: 500,
};

const RosterSection = ({
  players,
  onAddPlayer,
  onEditPlayer,
  onRemovePlayer,
  onSendInvite,
}) => {
  return (
    <div
      style={{
        background: "var(--charcoal)",
        border: "1px solid var(--grey)",
      }}
    >
      <div
        style={{
          padding: "1.25rem 1.5rem",
          borderBottom: "1px solid var(--grey)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "1.25rem",
            letterSpacing: "0.05em",
          }}
        >
          ROSTER
        </h2>
        <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
          {players?.length || 0} players
        </span>
      </div>

      {!players?.length ? (
        <div
          style={{
            padding: "4rem 2rem",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "4rem",
              color: "var(--green)",
              opacity: 0.2,
              marginBottom: "1rem",
            }}
          >
            00
          </div>
          <p style={{ color: "var(--white-muted)", marginBottom: "1.5rem" }}>
            No players on this team yet.
          </p>
          {onAddPlayer && (
            <button className="primary" onClick={onAddPlayer}>
              Add First Player
            </button>
          )}
        </div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ ...thBase, textAlign: "left", width: "80px" }}>#</th>
              <th style={{ ...thBase, textAlign: "left" }}>Player</th>
              <th style={{ ...thBase, textAlign: "left" }}>Contact</th>
              <th style={{ ...thBase, textAlign: "left", width: "100px" }}>Stats</th>
              <th style={{ ...thBase, textAlign: "left" }}>Access</th>
              <th
                style={{
                  ...thBase,
                  textAlign: "right",
                  width: "180px",
                }}
              >
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {players.map((player, index) => {
              const hasBorder = index < players.length - 1;
              const cellBorder = hasBorder ? "1px solid var(--grey)" : "none";

              return (
                <tr
                  key={player._id}
                  style={{ transition: "background 0.15s" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--slate)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <td
                    style={{
                      padding: "1rem 1.5rem",
                      borderBottom: cellBorder,
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "1.5rem",
                      color: "var(--green)",
                    }}
                  >
                    {player.jerseyNumber}
                  </td>

                  <td
                    style={{
                      padding: "1rem 1.5rem",
                      borderBottom: cellBorder,
                      fontWeight: 500,
                    }}
                  >
                    {player.name}
                  </td>

                  <td
                    style={{
                      padding: "1rem 1.5rem",
                      borderBottom: cellBorder,
                      color: "var(--white-dim)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.3rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          opacity: player.email ? 1 : 0.5,
                        }}
                      >
                        <Mail size={14} />
                        {player.email ? (
                          <span>{player.email}</span>
                        ) : (
                          <span style={{ fontStyle: "italic" }}>No email</span>
                        )}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          opacity: player.phone ? 1 : 0.5,
                        }}
                      >
                        <Phone size={14} />
                        {player.phone ? (
                          <span>{formatPhone(player.phone)}</span>
                        ) : (
                          <span style={{ fontStyle: "italic" }}>
                            No phone number
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td
                    style={{
                      padding: "1rem 1.5rem",
                      borderBottom: cellBorder,
                      color: "var(--white-dim)",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "0.9rem" }}>
                      <div>G: {player.goals || 0}</div>
                      <div>P: {player.penTaken || 0}</div>
                    </div>
                  </td>

                  <td
                    style={{
                      padding: "1rem 1.5rem",
                      borderBottom: cellBorder,
                      color: "var(--white-dim)",
                    }}
                  >
                    {getInviteLabel(player)}
                  </td>

                  <td
                    style={{
                      padding: "1rem 1.5rem",
                      borderBottom: cellBorder,
                      textAlign: "right",
                      verticalAlign: "middle",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: "0.35rem",
                      }}
                    >
                      {player.inviteStatus === "ready" && (
                        <>
                          {onSendInvite && (
                            <button
                              style={actionButtonStyle}
                              onClick={() => onSendInvite(player)}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.color = "var(--green)")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.color =
                                  "var(--white-muted)")
                              }
                            >
                              Send Invite
                            </button>
                          )}
                        </>
                      )}

                      {player.inviteStatus === "pending" && (
                        <span
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.2rem 0.5rem",
                            borderRadius: "4px",
                            background: "rgba(34, 197, 94, 0.1)",
                            color: "var(--green)",
                          }}
                        >
                          Invited
                        </span>
                      )}

                      {onEditPlayer && (
                        <button
                          style={actionButtonStyle}
                          onClick={() => onEditPlayer(player)}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.color = "var(--green)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color = "var(--white-muted)")
                          }
                        >
                          Edit
                        </button>
                      )}

                      {onRemovePlayer && (
                        <button
                          style={actionButtonStyle}
                          onClick={() =>
                            onRemovePlayer(player._id, player.name)
                          }
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.color = "#ef4444")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color = "var(--white-muted)")
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RosterSection;
