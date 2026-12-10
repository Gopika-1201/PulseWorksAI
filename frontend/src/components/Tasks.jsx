import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useSocket } from "../hooks/useSocket.jsx";

const API = "/api/tasks";
const filters = ["All", "To Do", "In Progress", "Done"];

const statusLabel = (status) => {
  if (status === "in progress") return "In Progress";
  if (status === "completed") return "Done";
  return "To Do";
};

const statusClass = (status) => {
  if (status === "in progress") return "progress";
  if (status === "completed") return "done";
  return "todo";
};

const Tasks = () => {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { socket, joinWorkspace } = useSocket();

  const getTasks = () => {
    setLoading(true);
    api.get(API)
      .then((res) => setData(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error("Unable to load tasks:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getTasks();

    const wsId = localStorage.getItem("workspaceId");
    if (socket && wsId) {
      joinWorkspace(wsId);
    }

    socket?.on("workspace:active-users", () => {
      getTasks();
    });

    socket?.on("task:created", () => {
      getTasks();
    });

    socket?.on("task:updated", () => {
      getTasks();
    });

    socket?.on("task:deleted", () => {
      getTasks();
    });

    return () => {
      socket?.off("workspace:active-users");
      socket?.off("task:created");
      socket?.off("task:updated");
      socket?.off("task:deleted");
    };
  }, [socket, joinWorkspace]);

  const filteredTasks = useMemo(() => data.filter((task) => {
    const matchesFilter = filter === "All" || statusLabel(task.status) === filter;
    const query = search.toLowerCase();
    const matchesSearch = `${task.title || ""} ${task.owner || ""}`.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  }), [data, filter, search]);

  const counts = {
    all: data.length,
    todo: data.filter((t) => statusLabel(t.status) === "To Do").length,
    progress: data.filter((t) => t.status === "in progress").length,
    done: data.filter((t) => t.status === "completed").length,
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`${API}/${id}`);
      getTasks();
    } catch (err) {
      console.error("Unable to delete task:", err);
      alert("Could not delete the task. Please try again.");
    }
  };

  return (
    <section className="tasks-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Tasks <span className="count-pill">{counts.all}</span></h1>
          <p className="page-subtitle">Plan, organize and keep your team moving.</p>
        </div>
        <button className="primary-button" onClick={() => navigate("/tasks/new")}>
          <span className="plus">+</span> New Task
        </button>
        <button className="secondary-button" onClick={getTasks} title="Refresh tasks">↻ Refresh</button>
      </div>

      <div className="task-toolbar">
        <div className="filter-tabs">
          {filters.map((item) => (
            <button key={item} className={`filter-tab ${filter === item ? "selected" : ""}`} onClick={() => setFilter(item)}>
              {item}
              {item === "All" && <span>{counts.all}</span>}
              {item === "To Do" && <span>{counts.todo}</span>}
              {item === "In Progress" && <span>{counts.progress}</span>}
              {item === "Done" && <span>{counts.done}</span>}
            </button>
          ))}
        </div>
        <label className="search-box">
          <span>⌕</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." />
        </label>
      </div>

      {loading ? (
        <div className="empty-state"><div className="loader" />Loading tasks...</div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">▦</div>
          <h3>{search || filter !== "All" ? "No matching tasks" : "No tasks yet"}</h3>
          <p>{search || filter !== "All" ? "Try changing your search or filter." : "Create your first task to get your workspace started."}</p>
          {!search && filter === "All" && <button className="primary-button" onClick={() => navigate("/tasks/new")}>Create a task</button>}
        </div>
      ) : (
        <div className="task-grid">
          {filteredTasks.map((task, index) => (
            <article className="task-card" key={task._id || task.id}>
              <div className="task-card-top">
                <span className={`status-badge ${statusClass(task.status)}`}><i />{statusLabel(task.status)}</span>
                <div className="task-actions">
                  <button title="Edit task" onClick={() => navigate("/tasks/new", { state: { task } })}>✎</button>
                  <button title="Delete task" onClick={() => handleDelete(task._id)}>×</button>
                </div>
              </div>
              <h3>{task.title}</h3>
              <p className="task-description">{task.description || "No description added."}</p>
              <div className="task-card-footer">
                <div className="owner-chip"><span className={`owner-avatar avatar-${index % 4}`}>{(task.owner || "?").charAt(0).toUpperCase()}</span><span>{task.owner || "Unassigned"}</span></div>
                <span className="task-date">Task {String(index + 1).padStart(2, "0")}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default Tasks;
