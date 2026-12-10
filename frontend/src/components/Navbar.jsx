
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);

  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user") || "null");
  });

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateUser = () => {
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
    };

    window.addEventListener("userUpdated", updateUser);

    return () => {
      window.removeEventListener("userUpdated", updateUser);
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  const getPageName = () => {
    if (location.pathname.includes("/tasks")) return "Tasks";
    if (location.pathname.includes("/users")) return "Users";
    if (location.pathname.includes("/dashboard")) return "Dashboard";
    if (location.pathname.includes("/analytics")) return "Analytics";
    if (location.pathname.includes("/settings")) return "Settings";
    if (location.pathname.includes("/admin")) return "Admin";

    return "Workspace";
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMenuOpen(false);
    navigate("/login");
  };

  const name = user?.name || "User";
  const firstLetter = name.charAt(0).toUpperCase();

  return (
    <header className="navbar">
      {/* Left side */}
      <div className="navbar-breadcrumb">
        <span className="breadcrumb-workspace">
          Workspace
        </span>

        <span className="breadcrumb-separator">/</span>

        <span className="breadcrumb-page">
          {getPageName()}
        </span>
      </div>

      {/* Right side */}
      <div className="navbar-right">
        <div className="system-status">
          <span className="status-dot"></span>
          All systems operational
        </div>

        <button
          className="notification-button"
          type="button"
          aria-label="Notifications"
        >
          ♧
        </button>

        {/* User dropdown */}
        <div className="navbar-user-menu" ref={menuRef}>
          <button
            className="navbar-user-button"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
          >
            <div className="navbar-avatar">
              {firstLetter}
            </div>

            <span className="navbar-user-name">
              {name}
            </span>

            <span className="navbar-dropdown-arrow">
              ⌄
            </span>
          </button>

          {menuOpen && (
            <div className="navbar-dropdown">
              <div className="dropdown-user-info">
                <strong>{name}</strong>
                <span>{user?.email || ""}</span>
              </div>

              <div className="dropdown-divider"></div>

              <button
                type="button"
                className="dropdown-item"
                onClick={handleLogout}
              >
                <span>↪</span>
                Logout
              </button>

              <button
                type="button"
                className="dropdown-item signout-item"
                onClick={handleLogout}
              >
                <span>⇥</span>
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
