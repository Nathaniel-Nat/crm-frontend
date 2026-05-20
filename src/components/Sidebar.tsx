import { Users, Settings2, Square, ListTodo, Briefcase, } from "lucide-react";

export function Sidebar() {

  function handleLogout() {
    localStorage.removeItem("auth");
    window.location.reload();
  }

  return (
    <aside className="sidebar">

      {/* logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Briefcase />
        </div>
        <span className="logo-text">Mini CRM</span>
      </div>

      {/* navegação */}
      <ul className="sidebar-nav">
        <li>
          <a href="/dashboard">
            <span className="nav-icon"><Square /></span>
            Dashboard
          </a>
        </li>

        <li>
          <a href="/clients">
            <span className="nav-icon"><Users /></span>
            Clientes
          </a>
        </li>

        <li>
          <a href="/tasks">
            <span className="nav-icon"><ListTodo /></span>
            Tasks
          </a>
        </li>

        <li>
          <a href="/settings">
            <span className="nav-icon"><Settings2 /></span>
            Settings
          </a>
        </li>
      </ul>

      {/* utilizador */}
      <div className="sidebar-user">
        <div className="user-avatar">NT</div>
        <div className="user-info">
          <span className="user-name">Neide Teca</span>
          <span className="user-email">neide@teca.com</span>
        </div>
      </div>

      {/* logout */}
      <button className="logout-btn" onClick={handleLogout}>
        Sair
      </button>
    </aside>
  );
}