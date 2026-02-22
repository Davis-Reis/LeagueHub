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

  const handleChange = (index, value) => {
    const newCode = [...code];

    // allow paste of full 6-digit code
    if (value.length > 1) {
      const pasted = value.slice(0, 6).split("");

      for (let i = 0; i < 6; i++) {
        newCode[i] = pasted[i] || "";
      }

      setCode(newCode);

      const lastFilledIndex = newCode.findLastIndex((d) => d !== "");
      const focusIndex = lastFilledIndex < 5 ? lastFilledIndex + 1 : 5;
      inputRefs.current[focusIndex]?.focus();
    } else {
      // single character
      newCode[index] = value;
      setCode(newCode);
    }

    if (value && index < 5) {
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

    // only submit if complete
    if (verificationCode.length !== 6 || code.some((d) => !d)) return;

    try {
      await verifyEmail({ verificationCode });
      navigate("/");
    } catch (err) {
      console.error("Error on verify submit", err);
    }
  }, [code, verifyEmail, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitCode();
  };

  // auto-submit when all 6 digits are filled
  useEffect(() => {
    if (code.every((digit) => digit !== "")) {
      submitCode();
    }
  }, [code, submitCode]);

  return (
    <>
      <form onSubmit={handleSubmit}>
        {error && <p>{error}</p>}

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
            disabled={isLoading}
          />
        ))}

        <button type="submit" disabled={isLoading || code.some((d) => !d)}>
          {isLoading ? "Verifying..." : "Verify"}
        </button>
      </form>
    </>
  );
};

export default VerifyEmailPage;
