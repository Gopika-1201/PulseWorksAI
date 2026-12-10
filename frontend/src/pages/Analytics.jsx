import { useEffect, useMemo, useState } from "react";
import api from "../api";

export default function Analytics() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/api/tasks")
      .then((res) => setTasks(Array.isArray(res.data) ? res.data : []))
      .catch((err) => setError(err.response?.data?.message || "Unable to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  const metrics = useMemo(() => {
    const pending = tasks.filter((task) => task.status === "pending").length;
    const progress = tasks.filter((task) => task.status === "in progress").length;
    const completed = tasks.filter((task) => task.status === "completed").length;
    const owners = new Map();
    tasks.forEach((task) => {
      const owner = task.owner || "Unassigned";
      owners.set(owner, (owners.get(owner) || 0) + 1);
    });
    const ownerRows = [...owners.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
    return { pending, progress, completed, ownerRows };
  }, [tasks]);

  const completionRate = tasks.length
    ? Math.round((metrics.completed / tasks.length) * 100)
    : 0;
  const maxOwnerCount = Math.max(1, ...metrics.ownerRows.map((row) => row.count));

  return (
    <section className="analytics-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE INSIGHTS</p>
          <h1>Analytics</h1>
          <p className="page-subtitle">Track workload, progress, and team performance.</p>
        </div>
      </div>

      {error && <div className="auth-message analytics-error">{error}</div>}

      {loading ? (
        <div className="empty-state"><div className="loader" />Loading analytics...</div>
      ) : (
        <>
          <div className="metric-grid">
            <article className="metric-card"><span>Total tasks</span><strong>{tasks.length}</strong><small>Across all statuses</small></article>
            <article className="metric-card"><span>In progress</span><strong>{metrics.progress}</strong><small>Currently active</small></article>
            <article className="metric-card"><span>Completed</span><strong>{metrics.completed}</strong><small>{completionRate}% completion rate</small></article>
            <article className="metric-card"><span>To do</span><strong>{metrics.pending}</strong><small>Waiting to start</small></article>
          </div>

          <div className="analytics-grid">
            <article className="analytics-card">
              <div className="analytics-card-heading"><div><p className="eyebrow">STATUS</p><h2>Task distribution</h2></div><strong>{tasks.length}</strong></div>
              <div className="status-bars">
                {[
                  ["To do", metrics.pending, "todo"],
                  ["In progress", metrics.progress, "progress"],
                  ["Completed", metrics.completed, "done"]
                ].map(([label, count, type]) => (
                  <div className="status-bar-row" key={label}>
                    <div><span>{label}</span><strong>{count}</strong></div>
                    <div className="status-bar-track"><span className={`status-bar ${type}`} style={{ width: `${tasks.length ? (count / tasks.length) * 100 : 0}%` }} /></div>
                  </div>
                ))}
              </div>
            </article>

            <article className="analytics-card">
              <div className="analytics-card-heading"><div><p className="eyebrow">WORKLOAD</p><h2>Tasks by owner</h2></div></div>
              {metrics.ownerRows.length === 0 ? (
                <p className="analytics-empty">No task data available.</p>
              ) : (
                <div className="owner-chart">
                  {metrics.ownerRows.map((row) => (
                    <div className="owner-chart-row" key={row.name}>
                      <span className="owner-chart-name">{row.name}</span>
                      <div className="owner-chart-track"><span style={{ width: `${(row.count / maxOwnerCount) * 100}%` }} /></div>
                      <strong>{row.count}</strong>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </div>
        </>
      )}
    </section>
  );
}
