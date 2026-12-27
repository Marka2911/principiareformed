import { useLayoutEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import useScrollReveal from "./hooks/useScrollReveal";

import Trajectoria from "./pages/trajectoria/Trajectoria.js";
import QuiSom from "./pages/quisom/QuiSom.js";
import EquipImpulsor from "./pages/equipimpulsor/EquipImpulsor.js";
import Contacte from "./pages/contacte/Contacte.js";
import Entitats from "./pages/entitats/Entitats.js";
import Valors from "./pages/valors/Valors.js";
import Main from "./Main.js";
import Header from "./Header";
import Footer from "./Footer";
import Projectes from "./pages/projectes/Projectes.js";
import ErrorPage from "./pages/errorpage/ErrorPage.js";
import { AuthProvider, RequireRole } from "./auth/AuthContext";
import GestioLayout from "./components/gestio/GestioLayout";
import AuthForm from "./pages/auth/AuthForm";
import Reunions from "./pages/reunions/Reunions";
import Documents from "./pages/documents/Documents";
import DocumentEditor from "./pages/documents/DocumentEditor";
import Usuaris from "./pages/admin/Usuaris";
function SiteLayout() {
    const scopeRef = useRef(null);
    const location = useLocation();
    const navigationType = useNavigationType();
    const previousPath = useRef(location.pathname);

    useLayoutEffect(() => {
        if (previousPath.current !== location.pathname && navigationType !== "POP" && !location.hash) {
            window.scrollTo(0, 0);
        } else if (location.hash && navigationType !== "POP") {
            document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
        }
        previousPath.current = location.pathname;
    }, [location.pathname, location.hash, navigationType]);

    useScrollReveal(scopeRef, location.key);

    return (
            <div ref={scopeRef}>
                <Header/>
                <Routes>
                    <Route path="/" element={<Main />} />
                    <Route path="/qui-som" element={<QuiSom />} />
                    <Route path="/projectes" element={<Projectes />} />
                    <Route path="/valors" element={<Valors />} />
                    <Route path="/trajectoria" element={<Trajectoria />} />
                    <Route path="/equip" element={<EquipImpulsor />} />
                    <Route path="/entitats" element={<Entitats />} />
                    <Route path="/contacte" element={<Contacte />} />
                    <Route path="/errorpage" element={<ErrorPage />} />
                    <Route path="/login" element={<AuthForm mode="login" key="login" />} />
                    <Route path="/registre" element={<AuthForm mode="registre" key="registre" />} />
                    <Route element={<GestioLayout />}>
                        <Route path="/reunions" element={<Reunions />} />
                        <Route path="/documents" element={<Documents />} />
                        <Route path="/documents/:meetingId/:data" element={<DocumentEditor />} />
                        <Route path="/usuaris" element={<RequireRole roles={["admin"]}><Usuaris /></RequireRole>} />
                    </Route>
                    <Route path="*" element={<ErrorPage />} />
                </Routes>
                <Footer/>
            </div>
    );
}

function App() {
    return <BrowserRouter><AuthProvider><SiteLayout /></AuthProvider></BrowserRouter>;
}

export default App;
