import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const API = "/api/tasks";
const statusLabel = (status) => status === "pending" ? "To Do" : status === "in progress" ? "Doing" : "Done";
const statusClass = (status) => status === "pending" ? "todo" : status === "in progress" ? "doing" : "done";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadTasks = () => {
    setLoading(true);
    api.get(API).then(res => setTasks(Array.isArray(res.data) ? res.data : []))
      .catch(err => console.error("Unable to load tasks", err))
      .finally(() => setLoading(false));
  };
  useEffect(() => { loadTasks(); }, []);

  const filtered = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === "all" || task.status === filter;
    const matchesSearch = `${task.title || ""} ${task.owner || ""}`.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  }), [tasks, filter, search]);

  const counts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === "pending").length,
    "in progress": tasks.filter(t => t.status === "in progress").length,
    completed: tasks.filter(t => t.status === "completed").length
  };

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div><p className="eyebrow">WORKSPACE OVERVIEW</p><h1>Tasks</h1><p className="page-description">Plan, track, and complete your team's work.</p></div>
        <Link className="primary-button" to="/tasks/new"><span>＋</span> New task</Link>
      </div>
      <div className="dashboard-toolbar">
        <div className="filter-tabs">
          {[["all","All"],["pending","To Do"],["in progress","Doing"],["completed","Done"]].map(([key,label]) =>
            <button key={key} className={`filter-tab ${filter === key ? "selected" : ""}`} onClick={() => setFilter(key)}>{label}<span>{counts[key]}</span></button>
          )}
        </div>
        <div className="task-search"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks" /></div>
      </div>
      <div className="dashboard-content">
        <div className="task-board">
          <div className="board-title"><h2>All tasks <span>{filtered.length}</span></h2><button className="dots-button" aria-label="More options">•••</button></div>
          {loading ? <div className="empty-state">Loading your tasks…</div> : filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">▦</div><strong>No tasks found</strong><p>Create a task or change your filters.</p><Link to="/tasks/new" className="text-link">Create task →</Link></div> :
            <div className="task-grid">
              {filtered.map((task, i) => <article className="task-card" key={task._id || task.id || i}>
                <div className="task-card-top"><span className={`status-dot ${statusClass(task.status)}`}></span><span className={`status-pill ${statusClass(task.status)}`}>{statusLabel(task.status)}</span><button className="dots-button" aria-label="Task options">•••</button></div>
                <h3>{task.title}</h3><p className="task-description">{task.description || "No description added."}</p>
                <div className="task-card-bottom"><div className="owner-avatar">{(task.owner || "U").trim().slice(0,1).toUpperCase()}</div><span className="owner-name">{task.owner || "Unassigned"}</span><span className="task-date">Task {String(i+1).padStart(2,"0")}</span></div>
              </article>)}
            </div>
          }
        </div>
        <aside className="activity-panel">
          <div className="activity-heading"><h2>Activity feed</h2><span className="live-indicator">Live</span></div>
          {tasks.slice(0,5).map((task,i) => <div className="activity-item" key={task._id || i}><div className={`activity-avatar activity-${i%4}`}>{(task.owner || "U").slice(0,1).toUpperCase()}</div><div className="activity-copy"><p><strong>{task.owner || "A team member"}</strong> {task.status === "completed" ? "completed" : task.status === "in progress" ? "started" : "created"} a task</p><span>{task.title}</span><small>{i === 0 ? "Recently" : `${i+1} updates ago`}</small></div></div>)}
          {tasks.length === 0 && <p className="activity-empty">Task updates will appear here.</p>}
          <button className="activity-more" onClick={loadTasks}>Refresh activity ↻</button>
        </aside>
      </div>
    </section>
  );
}
