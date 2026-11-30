
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="sidebar">
      <h2>PulseWorks</h2>

      <NavLink to="/">Dashboard</NavLink>
      <NavLink to="/tasks">Tasks</NavLink>
      <NavLink to="/users">Users</NavLink>
    </div>
  );
};

export default Sidebar;
