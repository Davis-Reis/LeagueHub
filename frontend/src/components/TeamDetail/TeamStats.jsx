const TeamStats = ({ team, onOpenAssignCoach }) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "1.5rem",
        marginBottom: "3rem",
      }}
    >
      <div
        style={{
          background: "var(--charcoal)",
          border: "1px solid var(--grey)",
          padding: "1.5rem",
        }}
      >
        <div
          style={{
            fontSize: "0.7rem",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--white-muted)",
            marginBottom: "0.5rem",
          }}
        >
          Players
        </div>
        <div
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "2rem",
            color: "var(--green)",
          }}
        >
          {team.players?.length || 0}
        </div>
      </div>

      <div
        style={{
          background: "var(--charcoal)",
          border: "1px solid var(--grey)",
          padding: "1.5rem",
          cursor: onOpenAssignCoach ? "pointer" : "default",
          transition: "border-color 0.15s",
        }}
        onClick={onOpenAssignCoach || undefined}
        onMouseEnter={
          onOpenAssignCoach
            ? (e) => (e.currentTarget.style.borderColor = "var(--green)")
            : undefined
        }
        onMouseLeave={
          onOpenAssignCoach
            ? (e) => (e.currentTarget.style.borderColor = "var(--grey)")
            : undefined
        }
      >
        <div
          style={{
            fontSize: "0.7rem",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--white-muted)",
            marginBottom: "0.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Coach
          {onOpenAssignCoach && (
            <span style={{ fontSize: "0.65rem", color: "var(--green)" }}>
              Click to edit
            </span>
          )}
        </div>
        <div
          style={{
            fontSize: "1.25rem",
            fontWeight: 500,
            color: team.coach ? "var(--white)" : "var(--white-muted)",
          }}
        >
          {team.coach || "Not Assigned"}
        </div>
      </div>

      <div
        style={{
          background: "var(--charcoal)",
          border: "1px solid var(--grey)",
          padding: "1.5rem",
        }}
      >
        <div
          style={{
            fontSize: "0.7rem",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--white-muted)",
            marginBottom: "0.5rem",
          }}
        >
          Status
        </div>
        <div
          style={{
            fontSize: "1.25rem",
            fontWeight: 500,
            color: "var(--white)",
          }}
        >
          Active
        </div>
      </div>
    </div>
  );
};

export default TeamStats;
