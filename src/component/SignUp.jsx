import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import "./SignUpPage.css";

export default function SignUp() {
  const [values, setValues] = useState(() => {
    const saved = localStorage.getItem("signup-form");
    return saved ? JSON.parse(saved) : { name: "", email: "", password: "" };
  });
  const [touched, setTouched] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    localStorage.setItem("signup-form", JSON.stringify(values));
  }, [values]);

  const errors = useMemo(() => validate(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    if (isValid) {
      setSubmitted(true);
    }
  }

  const strength = passwordStrength(values.password);

  return (
    <main className="page-container">
      <div className="form-wrapper">
        <h1 className="form-title">Sign‑Up</h1>
        <form onSubmit={handleSubmit} noValidate className="form">
          <Field
            label="Full Name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
            onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            error={touched.name && errors.name}
            placeholder="e.g., Tejas Somnathe"
            autoComplete="name"
            required
          />

          <Field
            label="Email Address"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            error={touched.email && errors.email}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          <Field
            label="Password"
            name="password"
            type={showPwd ? "text" : "password"}
            value={values.password}
            onChange={handleChange}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            error={touched.password && errors.password}
            placeholder="••••••••"
            autoComplete="new-password"
            required
            rightAddon={
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="show-hide-btn"
                aria-pressed={showPwd}
              >
                {showPwd ? "Hide" : "Show"}
              </button>
            }
          />

          {/* Password Strength Meter */}
          <div aria-live="polite" className="password-strength">
            <div className="strength-bar-container">
              <div
                className={`strength-bar strength-${strength.score}`}
              />
              <span className="strength-label">{strength.label}</span>
            </div>
            <p className="hint-text">
              Use at least 8 characters including upper, lower, number, and symbol.
            </p>
          </div>

          <div className="submit-wrapper">
            <button
              type="submit"
              className="submit-btn"
            >
              Create Account
            </button>
          </div>

          {/* Success state */}
          <AnimatePresence>
            {submitted && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="success-message"
                role="status"
              >
                ✅ Account created successfully!
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </main>
  );
}

function Field({ label, name, error, rightAddon, ...props }) {
  const id = `fld-${name}`;
  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="field-input-wrapper">
        <input
          id={id}
          name={name}
          className={`field-input ${error ? "field-error" : ""}`}
          {...props}
        />
        {rightAddon}
      </div>
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  );
}

function validate(v) {
  const errs = {};
  if (!v.name?.trim()) errs.name = "Full name is required";
  if (!v.email?.trim()) errs.email = "Email is required";
  else if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(v.email)) errs.email = "Enter a valid email";
  if (!v.password) errs.password = "Password is required";
  else if (v.password.length < 8) errs.password = "Must be at least 8 characters";
  else if (!/[A-Z]/.test(v.password)) errs.password = "Include at least one uppercase letter";
  else if (!/[a-z]/.test(v.password)) errs.password = "Include at least one lowercase letter";
  else if (!/[0-9]/.test(v.password)) errs.password = "Include at least one number";
  else if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(v.password)) errs.password = "Include at least one symbol";
  return errs;
}

function passwordStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[a-z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd)) score++;
  const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
  return { score: Math.min(score, 4), label: labels[Math.min(score, 4)] };
}
