import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/auth.store";

const LandingPage = () => {
  const navigate = useNavigate();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div
      style={{
        fontFamily: "sans-serif",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* NAVBAR */}
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1rem 2rem",
          borderBottom: "1px solid #ddd",
        }}
      >
        <h2
          style={{ margin: 0, cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          Local Sports League Manager
        </h2>

        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <button onClick={() => navigate("/leagues")}>Browse Leagues</button>

          {!isAuthenticated ? (
            <>
              <button onClick={() => navigate("/login")}>Login</button>
              <button onClick={() => navigate("/signup")}>Sign Up</button>
            </>
          ) : (
            <>
              {/* User Info */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                {/* Simple Avatar Circle */}
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "#007bff",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                  }}
                >
                  {user?.firstName?.charAt(0).toUpperCase()}
                </div>

                <span>{user?.firstName}</span>
              </div>

              <button onClick={() => navigate("/dashboard")}>Dashboard</button>

              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </nav>

      {/* HERO SECTION */}
      <section
        style={{
          padding: "6rem 2rem",
          textAlign: "center",
          width: "100%",
          flex: 1, // makes it fill vertical space
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <h1>Organize Your League. Simplify Everything.</h1>
        <p style={{ fontSize: "1.1rem", marginTop: "1rem" }}>
          Manage teams, schedules, standings, player stats, and announcements
          all in one place.
        </p>

        {!isAuthenticated && (
          <div
            style={{
              marginTop: "2rem",
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
            }}
          >
            <button
              style={{ padding: "0.75rem 1.5rem", fontSize: "1rem" }}
              onClick={() => navigate("/signup")}
            >
              Get Started
            </button>

            <button
              style={{ padding: "0.75rem 1.5rem", fontSize: "1rem" }}
              onClick={() => navigate("/leagues")}
            >
              View Public Leagues
            </button>
          </div>
        )}

        {isAuthenticated && (
          <div style={{ marginTop: "2rem" }}>
            <button
              style={{ padding: "0.75rem 1.5rem", fontSize: "1rem" }}
              onClick={() => navigate("/dashboard")}
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </section>

      {/* FEATURES */}
      {/* <section
        style={{
          background: "#f9f9f9",
          padding: "3rem 2rem",
        }}
      >
        <h2 style={{ textAlign: "center" }}>Core Features</h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "2rem",
            maxWidth: "1000px",
            margin: "2rem auto 0",
          }}
        >
          <div>
            <h3>League Management</h3>
            <p>Create leagues, configure seasons, and manage teams.</p>
          </div>

          <div>
            <h3>Automatic Scheduling</h3>
            <p>Generate game schedules instantly.</p>
          </div>

          <div>
            <h3>Live Standings</h3>
            <p>Real-time rankings and updated league tables.</p>
          </div>

          <div>
            <h3>Player Statistics</h3>
            <p>Track goals, assists, and performance data.</p>
          </div>

          <div>
            <h3>Announcements</h3>
            <p>Keep teams and players informed with league updates.</p>
          </div>

          <div>
            <h3>Secure Role-Based Access</h3>
            <p>Admins, coaches, and players each get the right tools.</p>
          </div>
        </div>
      </section> */}

      {/* FOOTER */}
      {/* <footer
        style={{
          textAlign: "center",
          padding: "2rem",
          borderTop: "1px solid #ddd",
          marginTop: "2rem",
          fontSize: "0.9rem",
        }}
      >
        © {new Date().getFullYear()} Local Sports League Manager
      </footer> */}
    </div>
  );
};

export default LandingPage;
