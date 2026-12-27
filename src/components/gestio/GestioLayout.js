import { NavLink, Outlet } from "react-router-dom";
import { FiCalendar, FiFileText, FiUsers } from "react-icons/fi";
import { RequireRole, ROLE_LABELS, useAuth } from "../../auth/AuthContext";
import "./Gestio.css";

// Layout for the private workspace: access guard + section tabs.
function GestioLayout() {
  const { user } = useAuth();

  return (
    <RequireRole>
      <nav className="gestio-tabs" aria-label="Espai de treball">
        <div className="gestio-tabs-inner">
          <NavLink to="/reunions" className="gestio-tab">
            <FiCalendar aria-hidden="true" /> Reunions
          </NavLink>
          <NavLink to="/documents" className="gestio-tab">
            <FiFileText aria-hidden="true" /> Documents
          </NavLink>
          {user?.rol === "admin" && (
            <NavLink to="/usuaris" className="gestio-tab">
              <FiUsers aria-hidden="true" /> Usuaris
            </NavLink>
          )}
          <span className="gestio-tabs-user">
            {user?.nom} · {ROLE_LABELS[user?.rol]}
          </span>
        </div>
      </nav>
      <Outlet />
    </RequireRole>
  );
}

export default GestioLayout;
