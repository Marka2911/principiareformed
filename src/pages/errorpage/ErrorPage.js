import { Link } from "react-router-dom";
import "./ErrorPage.css";

// Figma 404_NOT_FOUND (desktop, tablet and mobile frames).
const shortcuts = [
  { name: "Qui som?", path: "/qui-som" },
  { name: "Projectes", path: "/projectes" },
  { name: "Trajectòria", path: "/trajectoria" },
];

function ErrorPage() {
  return (
    <main className="error-page">
      <div className="error-page-content" data-reveal>
        <p className="error-page-eyebrow">Error 404 · Pàgina no trobada</p>
        <h1 className="error-page-title">Aquesta pàgina s'ha perdut pel camí.</h1>
        <p className="error-page-text">
          L'enllaç que has seguit potser ja no existeix o s'ha mogut. Però el
          projecte segueix endavant: tornem a posar-te a la ruta.
        </p>
        <div className="error-page-actions">
          <Link to="/" className="error-page-button error-page-button-primary">
            Torna a l'inici
          </Link>
          <Link to="/contacte" className="error-page-button error-page-button-outline">
            Contacta amb nosaltres →
          </Link>
        </div>
        <hr className="error-page-line" />
        <nav aria-labelledby="error-page-shortcuts">
          <p className="error-page-shortcuts-title" id="error-page-shortcuts">
            O ves directament a
          </p>
          <ul className="error-page-shortcuts">
            {shortcuts.map(({ name, path }) => (
              <li key={path}>
                <Link to={path} className="error-page-chip">{name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="error-page-code" aria-hidden="true" data-reveal="fade" data-reveal-delay="70">
        4<span>0</span>4
      </p>
    </main>
  );
}

export default ErrorPage;
