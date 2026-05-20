import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { ToastProvider } from "./context/ToastContext";

import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Tasks from "./pages/Task";
import Setting from "./pages/Setting";
import Login from "./pages/Login";

import "./styles/app.css";

function App() {
  const isAuth = localStorage.getItem("auth") === "true";

  return (
    <ToastProvider>
      <BrowserRouter>
        {!isAuth ? (
          // 🔹 Se NÃO estiver logado → mostra Login
          <Login />
        ) : (
          // 🔹 Se estiver logado → mostra o sistema completo
          <div className="app-layout">
            {/* Sidebar */}
            <Sidebar />

            <div className="main-content">
              {/* TopBar */}
              <TopBar />

              {/* Rotas (mantidas exatamente como já tinhas) */}
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/clients" element={<Clients />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/settings" element={<Setting />} />
              </Routes>
            </div>
          </div>
        )}
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;

