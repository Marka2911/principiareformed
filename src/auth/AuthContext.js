import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import api, { ApiError } from "../api/client";

const AuthContext = createContext(null);

export const ROLE_LABELS = {
  admin: "Administrador/a",
  gestor: "Gestor/a de reunions",
  membre: "Membre",
  pendent: "Pendent d'aprovació",
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Pages with unsaved work (the minutes editor) register a guard that saves it before logout.
  const leaveGuards = useRef(new Set());
  const registerLeaveGuard = useCallback((guard) => {
    leaveGuards.current.add(guard);
    return () => leaveGuards.current.delete(guard);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await api.get("/auth/me");
      setUser(data.user);
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) {
        console.error(error);
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (email, password) => {
    const data = await api.post("/auth/login", { email, password });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (nom, email, password) => {
    const data = await api.post("/auth/register", { nom, email, password });
    setUser(data.user);
    return data.user;
  }, []);

  // Returns false (and keeps the session) if a page could not save its pending work.
  const logout = useCallback(async () => {
    for (const guard of [...leaveGuards.current]) {
      if (!(await guard())) return false;
    }
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
    return true;
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refresh, registerLeaveGuard }),
    [user, loading, login, register, logout, refresh, registerLeaveGuard]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export const canManageMeetings = (user) => user?.rol === "admin" || user?.rol === "gestor";

// Guards a private route: not logged in → /login; pending → notice; wrong role → notice.
export function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="gestio-page">
        <p className="gestio-muted" role="status">Carregant…</p>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (user.rol === "pendent") {
    return (
      <div className="gestio-page">
        <div className="gestio-card gestio-notice">
          <h1 className="gestio-title">Compte pendent d'aprovació</h1>
          <p className="gestio-text">
            Hola, {user.nom}. El teu compte s'ha creat correctament, però un administrador encara l'ha
            d'aprovar. Quan tinguis permisos, podràs accedir a les reunions i als documents.
          </p>
        </div>
      </div>
    );
  }
  if (roles && !roles.includes(user.rol)) {
    return (
      <div className="gestio-page">
        <div className="gestio-card gestio-notice">
          <h1 className="gestio-title">Accés restringit</h1>
          <p className="gestio-text">No tens permís per accedir a aquesta secció.</p>
        </div>
      </div>
    );
  }
  return children;
}
