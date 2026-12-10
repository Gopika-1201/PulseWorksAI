import { NavLink } from "react-router-dom";

const Sidebar = () => (
  <aside className="sidebar">
    <div className="brand">
      <span className="brand-mark">P</span>
      <div>
        <strong>PulseWorks</strong>
        <small>AI WORKSPACE</small>
      </div>
    </div>

    <div className="side-label">WORKSPACE</div>
    <nav className="side-nav">
      <NavLink to="/tasks" className={({ isActive }) => isActive ? "active" : ""}>
        <span className="nav-icon">▦</span> Tasks
      </NavLink>
      <NavLink to="/analyze" className={({ isActive }) => isActive ? "active" : ""}>
        <span className="nav-icon">✦</span> Analyze
      </NavLink>
      <NavLink to="/analytics" className={({ isActive }) => isActive ? "active" : ""}>
        <span className="nav-icon">▥</span> Analytics
      </NavLink>
      <NavLink to="/settings" className={({ isActive }) => isActive ? "active" : ""}>
        <span className="nav-icon">⚙</span> Settings
      </NavLink>
      <NavLink to="/admin" className={({ isActive }) => isActive ? "active" : ""}>
        <span className="nav-icon">♙</span> Admin
      </NavLink>
    </nav>

    <div className="sidebar-bottom">
      <div className="workspace-mini">
        <div className="mini-avatar">PW</div>
        <div><strong>PulseWorks Team</strong><small>Free workspace</small></div>
      </div>
    </div>
  </aside>
);

export default Sidebar;
