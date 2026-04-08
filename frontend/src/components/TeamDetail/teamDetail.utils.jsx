import React from "react";

export const formatPhone = (phone) => {
  if (!phone) return "";

  const cleaned = phone.replace(/\D/g, "");

  if (cleaned.length !== 10) return phone;

  return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
};

export const getInviteLabel = (player) => {
  switch (player.inviteStatus) {
    case "none":
      return "No Email";
    case "ready":
      return "Ready to Invite";
    case "pending":
      return "Invited";
    case "accepted":
      return "Joined";
    case "expired":
      return "Invite Expired";
    default:
      return "—";
  }
};

export const labelStyle = {
  display: "block",
  fontSize: "0.75rem",
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  color: "var(--white-muted)",
  marginBottom: "0.5rem",
};

export const backButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.5rem",
  padding: "0.5rem 1rem",
  background: "transparent",
  border: "1px solid var(--grey)",
  color: "var(--white-dim)",
  fontSize: "0.875rem",
  cursor: "pointer",
  transition: "all 0.15s",
};

export const actionButtonStyle = {
  background: "transparent",
  border: "none",
  color: "var(--white-muted)",
  cursor: "pointer",
  padding: "0.25rem 0",
  fontSize: "0.8rem",
  textAlign: "right",
};

export const getLeaguePermissions = (role) => {
  switch (role) {
    case "admin":
      return {
        canOpenSettings: true,
        canEditTeam: true,
        canAddPlayer: true,
        canEditPlayer: true,
        canRemovePlayer: true,
        canSendInvite: true,
        canAssignCoach: true,
        canDeleteTeam: true,
      };

    case "coach":
      return {
        canOpenSettings: true,
        canEditTeam: false,
        canAddPlayer: true,
        canEditPlayer: true,
        canRemovePlayer: true,
        canSendInvite: true,
        canAssignCoach: false,
        canDeleteTeam: false,
      };

    case "player":
    case "referee":
    default:
      return {
        canOpenSettings: false,
        canEditTeam: false,
        canAddPlayer: false,
        canEditPlayer: false,
        canRemovePlayer: false,
        canSendInvite: false,
        canAssignCoach: false,
        canDeleteTeam: false,
      };
  }
};

export const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    edit: (
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    ),
    userPlus: (
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6" />
    ),
    award: (
      <path d="M12 15l-2 5 2-1.5 2 1.5-2-5zM8.21 13.89L7 23l5-3 5 3-1.21-9.12M12 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
    ),
    mail: (
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" />
    ),
    trash: (
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
};
