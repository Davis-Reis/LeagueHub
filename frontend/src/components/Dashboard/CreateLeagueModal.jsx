const CreateLeagueModal = ({ children, onClose }) => {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "2rem",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "var(--charcoal)",
          border: "1px solid var(--grey)",
          width: "100%",
          maxWidth: "500px",
          maxHeight: "90vh",
          overflowY: "auto",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            background: "transparent",
            border: "none",
            color: "var(--white-muted)",
            fontSize: "1.5rem",
            cursor: "pointer",
            padding: "0.25rem",
            lineHeight: 1,
            transition: "color 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--white)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--white-muted)")}
        >
          ×
        </button>

        <div style={{ padding: "2rem" }}>{children}</div>
      </div>
    </div>
  );
};

export default CreateLeagueModal;
