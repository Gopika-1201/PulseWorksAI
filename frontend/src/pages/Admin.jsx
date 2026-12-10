import { useEffect, useState } from "react";
import api from "../api";

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, overviewRes] = await Promise.all([
        api.get("/api/admin/users"),
        api.get("/api/admin/overview")
      ]);
      setUsers(usersRes.data.users);
      setOverview(overviewRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAdminData(); }, []);

  const changeRole = async (user) => {
    const role = user.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Change ${user.name}'s role to ${role}?`)) return;
    try {
      const res = await api.patch(`/api/admin/users/${user._id}/role`, { role });
      setUsers((current) => current.map((item) => item._id === user._id ? res.data.user : item));
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to change role");
    }
  };

  const deleteUser = async (user) => {
    if (!window.confirm(`Delete ${user.name} and their tasks/workspaces? This cannot be undone.`)) return;
    try {
      await api.delete(`/api/admin/users/${user._id}`);
      setUsers((current) => current.filter((item) => item._id !== user._id));
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete user");
    }
  };

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="admin-page">
      <div className="page-heading">
        <div><p className="eyebrow">WORKSPACE MANAGEMENT</p><h1>Admin</h1><p className="page-subtitle">Manage users, roles, and workspace activity.</p></div>
        <button className="secondary-button" onClick={loadAdminData}>↻ Refresh</button>
      </div>

      {error && <div className="empty-state admin-error"><strong>Access unavailable</strong><p>{error}</p></div>}

      {loading ? (
        <div className="empty-state"><div className="loader" />Loading admin data...</div>
      ) : !error && (
        <>
          {overview && (
            <div className="metric-grid">
              <article className="metric-card"><span>Users</span><strong>{overview.users}</strong><small>{overview.admins} administrators</small></article>
              <article className="metric-card"><span>Workspaces</span><strong>{overview.workspaces}</strong><small>Active workspace records</small></article>
              <article className="metric-card"><span>Tasks</span><strong>{overview.tasks}</strong><small>Across the workspace</small></article>
              <article className="metric-card"><span>Completed</span><strong>{overview.taskStatuses.completed}</strong><small>{overview.tasks ? Math.round((overview.taskStatuses.completed / overview.tasks) * 100) : 0}% completion</small></article>
            </div>
          )}

          <article className="admin-table-card">
            <div className="admin-table-heading">
              <div><h2>Users</h2><p>{users.length} registered accounts</p></div>
              <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users..." /></label>
            </div>
            {filteredUsers.length === 0 ? (
              <div className="admin-empty">No users match this search.</div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>User</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user._id}>
                        <td><div className="admin-user"><span>{(user.name || "?").charAt(0).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div></td>
                        <td><span className={`role-pill ${user.role}`}>{user.role}</span></td>
                        <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Unknown"}</td>
                        <td><div className="admin-actions"><button type="button" onClick={() => changeRole(user)}>{user.role === "admin" ? "Make user" : "Make admin"}</button><button type="button" className="danger" onClick={() => deleteUser(user)}>Delete</button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </>
      )}
    </section>
  );
}
