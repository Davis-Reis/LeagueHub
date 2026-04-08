import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/auth.store";

const VerifyEmailPage = () => {
  const verifyEmail = useAuthStore((state) => state.verifyEmail);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  const navigate = useNavigate();

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);

  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    const newCode = [...code];

    for (let i = 0; i < 6; i++) {
      newCode[i] = pasted[i] || "";
    }

    setCode(newCode);

    const nextIndex = pasted.length >= 6 ? 5 : pasted.length;

    inputRefs.current[nextIndex]?.focus();
  };

  const handleChange = (index, value) => {
    const cleanValue = value.replace(/\D/g, "");
    const newCode = [...code];

    if (!cleanValue) {
      newCode[index] = "";
      setCode(newCode);
      return;
    }

    newCode[index] = cleanValue[0];
    setCode(newCode);

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const submitCode = useCallback(async () => {
    const verificationCode = code.join("");
    if (verificationCode.length !== 6 || code.some((d) => !d)) return;

    try {
      await verifyEmail({ verificationCode });
      navigate("/dashboard");
    } catch (err) {
      console.error("Error on verify submit", err);
    }
  }, [code, verifyEmail, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitCode();
  };

  useEffect(() => {
    if (code.every((digit) => digit !== "")) {
      submitCode();
    }
  }, [code, submitCode]);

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
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "40rem",
          color: "var(--green)",
          opacity: 0.02,
          pointerEvents: "none",
          userSelect: "none",
          lineHeight: 0.8,
        }}
      >
        ✓
      </div>

      <div
        style={{
          width: "100%",
          maxWidth: "500px",
          textAlign: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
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
        <div style={{ marginBottom: "2.5rem" }}>
          <h1
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "3rem",
              marginBottom: "0.75rem",
            }}
          >
            VERIFY <span style={{ color: "var(--green)" }}>EMAIL</span>
          </h1>
          <p style={{ color: "var(--white-dim)", lineHeight: 1.6 }}>
            We sent a 6-digit code to your email.
            <br />
            Enter it below to verify your account.
          </p>
        </div>

        {/* Code Input */}
        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "center",
              marginBottom: "2rem",
            }}
          >
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                disabled={isLoading}
                style={{
                  width: "3.5rem",
                  height: "4rem",
                  textAlign: "center",
                  fontSize: "1.5rem",
                  fontFamily: "'Bebas Neue', sans-serif",
                  background: "var(--charcoal)",
                  border: digit
                    ? "2px solid var(--green)"
                    : "2px solid var(--grey)",
                  color: "var(--white)",
                  transition: "border-color 0.2s",
                }}
              />
            ))}
          </div>

          {error && (
            <p
              style={{
                color: "#ef4444",
                fontSize: "0.875rem",
                marginBottom: "1.5rem",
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
            disabled={isLoading || code.some((d) => !d)}
            className="primary"
            style={{
              padding: "1rem 3rem",
              fontSize: "0.875rem",
              opacity: isLoading || code.some((d) => !d) ? 0.5 : 1,
            }}
          >
            {isLoading ? "Verifying..." : "Verify Email"}
          </button>
        </form>

        {/* Resend */}
        <p
          style={{
            marginTop: "2rem",
            color: "var(--white-muted)",
            fontSize: "0.875rem",
          }}
        >
          Didn't receive the code?{" "}
          <button
            style={{
              background: "transparent",
              border: "none",
              color: "var(--green)",
              fontWeight: 600,
              cursor: "pointer",
              padding: 0,
              fontSize: "0.875rem",
              textTransform: "none",
              letterSpacing: "normal",
            }}
            onClick={() => alert("Resend functionality coming soon")}
          >
            Resend
          </button>
        </p>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
