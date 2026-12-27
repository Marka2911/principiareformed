import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import "../../components/gestio/Gestio.css";
import "./Auth.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Shared login / registration form. mode: "login" | "registre".
function AuthForm({ mode }) {
  const isRegister = mode === "registre";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ nom: "", email: "", password: "", repeat: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const target = location.state?.from || "/reunions";
  if (user && !submitting) return <Navigate to={target} replace />;

  const update = (field) => (event) => setValues((v) => ({ ...v, [field]: event.target.value }));

  const validate = () => {
    const next = {};
    if (isRegister && values.nom.trim().length < 2) next.nom = "Escriu el teu nom (mínim 2 caràcters).";
    if (!EMAIL_RE.test(values.email.trim())) next.email = "Escriu un correu electrònic vàlid.";
    if (isRegister && values.password.length < 8) next.password = "La contrasenya ha de tenir almenys 8 caràcters.";
    if (!isRegister && !values.password) next.password = "Escriu la contrasenya.";
    if (isRegister && values.repeat !== values.password) next.repeat = "Les contrasenyes no coincideixen.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(values.nom.trim(), values.email.trim(), values.password);
      } else {
        await login(values.email.trim(), values.password);
      }
      navigate(target, { replace: true });
    } catch (error) {
      setServerError(error.message);
      setSubmitting(false);
    }
  };

  const field = (name, label, props) => (
    <div className="gestio-field">
      <label className="gestio-label" htmlFor={`auth-${name}`}>{label}</label>
      <input
        id={`auth-${name}`}
        className="gestio-input"
        value={values[name]}
        onChange={update(name)}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `auth-${name}-error` : undefined}
        {...props}
      />
      {errors[name] && (
        <span id={`auth-${name}-error`} className="gestio-hint" style={{ color: "#b3261e", opacity: 1 }}>
          {errors[name]}
        </span>
      )}
    </div>
  );

  return (
    <div className="auth-page">
      <section className="auth-aside">
        <div className="auth-aside-eyebrow" data-reveal>ESPAI DE TREBALL</div>
        <h1 className="auth-aside-title" data-reveal>
          {isRegister ? "Uneix-te a l'equip de Principia" : "Benvingut/da de nou"}
        </h1>
        <p className="auth-aside-text" data-reveal="fade">
          {isRegister
            ? "Crea el teu compte per accedir a les reunions i a les actes de Principia. Un administrador revisarà la sol·licitud i t'assignarà els permisos."
            : "Inicia sessió per consultar el calendari de reunions, redactar les actes i descarregar els documents finalitzats."}
        </p>
      </section>

      <section className="auth-main">
        <div className="gestio-card auth-card">
          <h2 className="gestio-title">{isRegister ? "Registra't" : "Inicia sessió"}</h2>
          <form className="gestio-form" onSubmit={onSubmit} noValidate>
            {serverError && <div className="gestio-alert" role="alert">{serverError}</div>}
            {isRegister && field("nom", "Nom complet", { autoComplete: "name", placeholder: "Anna Puig" })}
            {field("email", "Correu electrònic", {
              type: "email",
              autoComplete: "email",
              placeholder: "exemple@domini.cat",
            })}
            {field("password", "Contrasenya", {
              type: "password",
              autoComplete: isRegister ? "new-password" : "current-password",
            })}
            {isRegister &&
              field("repeat", "Repeteix la contrasenya", { type: "password", autoComplete: "new-password" })}
            <button type="submit" className="gestio-btn" disabled={submitting}>
              {submitting ? "Un moment…" : isRegister ? "Crea el compte" : "Inicia sessió"}
            </button>
          </form>
          <p className="auth-switch">
            {isRegister ? (
              <>Ja tens compte? <Link to="/login" state={location.state}>Inicia sessió</Link></>
            ) : (
              <>Encara no tens compte? <Link to="/registre" state={location.state}>Registra't</Link></>
            )}
          </p>
        </div>
      </section>
    </div>
  );
}

export default AuthForm;
