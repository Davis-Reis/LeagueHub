import { useState } from "react";
import { useAuthStore } from "../../stores/auth.store";
import { useNavigate, Link } from "react-router-dom";

const SignupPage = () => {
  const signup = useAuthStore((state) => state.signup);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    accountType: "",
  });

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      await signup(form);
      navigate("/verify-email");
    } catch (error) {
      console.log("Signup failed");
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        background: "var(--black)",
      }}
    >
      {/* Background decoration */}
      <div
        style={{
          position: "fixed",
          top: "10%",
          right: "10%",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "30rem",
          color: "var(--green)",
          opacity: 0.03,
          pointerEvents: "none",
          userSelect: "none",
          lineHeight: 0.8,
        }}
      >
        01
      </div>

      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            marginBottom: "3rem",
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

        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <h1
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "3rem",
              marginBottom: "0.5rem",
            }}
          >
            CREATE <span style={{ color: "var(--green)" }}>ACCOUNT</span>
          </h1>
          <p style={{ color: "var(--white-dim)" }}>
            Join thousands of leagues already on LeagueHub
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSignup}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "var(--white-muted)",
                  marginBottom: "0.5rem",
                }}
              >
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                required
                style={{ width: "100%" }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "var(--white-muted)",
                  marginBottom: "0.5rem",
                }}
              >
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                required
                style={{ width: "100%" }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "var(--white-muted)",
                marginBottom: "0.5rem",
              }}
            >
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "var(--white-muted)",
                marginBottom: "0.5rem",
              }}
            >
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "var(--white-muted)",
                marginBottom: "0.75rem",
              }}
            >
              I am a...
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
              {[
                { value: "admin", label: "League Admin", desc: "Create & manage leagues" },
                { value: "coach", label: "Coach", desc: "Manage teams & rosters" },
                { value: "player", label: "Player", desc: "View stats & schedules" },
              ].map((opt) => (
                <div
                  key={opt.value}
                  onClick={() => setForm({ ...form, accountType: opt.value })}
                  style={{
                    padding: "1rem 0.75rem",
                    border: form.accountType === opt.value
                      ? "2px solid var(--green)"
                      : "1px solid var(--grey)",
                    background: form.accountType === opt.value
                      ? "rgba(0, 255, 135, 0.08)"
                      : "var(--charcoal)",
                    cursor: "pointer",
                    textAlign: "center",
                    transition: "all 0.15s",
                  }}
                >
                  <div style={{
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    marginBottom: "0.25rem",
                    color: form.accountType === opt.value ? "var(--green)" : "var(--white)",
                  }}>
                    {opt.label}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "var(--white-muted)" }}>
                    {opt.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p
              style={{
                color: "#ef4444",
                fontSize: "0.875rem",
                marginBottom: "1rem",
                padding: "0.75rem",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="primary"
            style={{
              width: "100%",
              padding: "1rem",
              fontSize: "0.875rem",
              opacity: isLoading ? 0.7 : 1,
            }}
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {/* Footer */}
        <p
          style={{
            textAlign: "center",
            marginTop: "2rem",
            color: "var(--white-muted)",
            fontSize: "0.875rem",
          }}
        >
          Already have an account?{" "}
          <Link
            to="/login"
            style={{
              color: "var(--green)",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
