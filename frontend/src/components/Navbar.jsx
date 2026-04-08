import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

const Navbar = () => {
  const navigate = useNavigate();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const NavLink = ({ children, onClick }) => (
    <button
      onClick={onClick}
      style={{
        background: "transparent",
        padding: "0.5rem 0",
        fontSize: "0.8rem",
        color: "var(--white-dim)",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = "var(--white)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = "var(--white-dim)";
      }}
    >
      {children}
    </button>
  );

  return (
    <nav
      style={{
        background: "var(--black)",
        borderBottom: "1px solid var(--grey)",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1.5rem 4rem",
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            cursor: "pointer",
          }}
          onClick={() => navigate("/")}
        >
          <div
            style={{
              width: "8px",
              height: "24px",
              background: "var(--green)",
            }}
          />
          <span
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "1.5rem",
              letterSpacing: "0.05em",
            }}
          >
            LEAGUEHUB
          </span>
        </div>

        {/* Nav Links */}
        <div style={{ display: "flex", alignItems: "center", gap: "2.5rem" }}>
          <NavLink onClick={() => navigate("/leagues")}>Leagues</NavLink>
          <NavLink onClick={() => navigate("/announcements")}>Announcements</NavLink>
          <NavLink onClick={() => navigate("/player-search")}>Search Players</NavLink>

          {!isAuthenticated ? (
            <>
              <NavLink onClick={() => navigate("/login")}>Login</NavLink>
              <button
                onClick={() => navigate("/signup")}
                className="primary"
                style={{ marginLeft: "0.5rem" }}
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              <NavLink onClick={() => navigate("/dashboard")}>
                Dashboard
              </NavLink>
              <NavLink onClick={() => navigate("/profile")}>
                My profile
              </NavLink>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.625rem",
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      background: "var(--green)",
                      color: "var(--black)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: "0.875rem",
                    }}
                  >
                    {user?.firstName?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        lineHeight: 1.2,
                      }}
                    >
                      {user?.firstName}
                    </span>
                    {user?.accountType && (
                      <span
                        style={{
                          fontSize: "0.6rem",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: user.accountType === "admin"
                            ? "var(--green)"
                            : user.accountType === "coach"
                              ? "#3b82f6"
                              : "#a855f7",
                          lineHeight: 1.2,
                        }}
                      >
                        {user.accountType}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  style={{
                    background: "transparent",
                    padding: "0.5rem 0",
                    fontSize: "0.8rem",
                    color: "var(--white-muted)",
                  }}
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
