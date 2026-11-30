
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:3000/api/tasks";

const Tasks = () => {
  const [data, setData] = useState([]);

  const [form, setForm] = useState({
    title: "",
    owner: "",
    status: "pending",
    description: ""
  });

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  // GET API - Fetch all tasks
  const getTasks = () => {
    axios.get(API)
      .then(res => setData(res.data))
      .catch(err => console.log(err));
  };

  useEffect(() => {
    getTasks();
  }, []);

  // Form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });
  };

  // POST and PUT API
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editId === null) {
      // POST - Create task
      axios.post(API, form)
        .then(res => {
          setData(res.data);
          resetForm();
        })
        .catch(err => console.log(err));
    } else {
      // PUT - Update task
      axios.put(`${API}/${editId}`, form)
        .then(() => {
          setData(data.map(task =>
            task.id === editId
              ? { ...task, ...form }
              : task
          ));

          resetForm();
        })
        .catch(err => console.log(err));
    }
  };

  // Fill form with existing task details
  const handleEdit = (task) => {
    setForm({
      title: task.title,
      owner: task.owner,
      status: task.status,
      description: task.description
    });

    setEditId(task.id);
    setShowForm(true);
  };

  // DELETE API
  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    axios.delete(`${API}/${id}`)
      .then(res => {
        setData(res.data.tasks);
      })
      .catch(err => console.log(err));
  };

  // Clear form
  const resetForm = () => {
    setForm({
      title: "",
      owner: "",
      status: "pending",
      description: ""
    });

    setEditId(null);
    setShowForm(false);
  };

  return (
    <div className="tasks-page">

      <div className="tasks-header">
        <h2>Tasks</h2>

        <button onClick={() => {
          resetForm();
          setShowForm(true);
        }}>
          + Add Task
        </button>
      </div>

      {showForm && (
        <form className="task-form" onSubmit={handleSubmit}>

          <h3>
            {editId === null ? "Create Task" : "Edit Task"}
          </h3>

          <input
            name="title"
            placeholder="Task Title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <input
            name="owner"
            placeholder="Task Owner"
            value={form.owner}
            onChange={handleChange}
            required
          />

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            defaultValue="todo"
          >
            <option value="pending">Todo</option>
            <option value="in progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <textarea
            name="description"
            placeholder="Task Description"
            value={form.description}
            onChange={handleChange}
          />

          <button type="submit">
            {editId === null ? "Create" : "Update"}
          </button>

          <button type="button" onClick={resetForm}>
            Cancel
          </button>

        </form>
      )}

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Owner</th>
            <th>Status</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {data.map(task => (
            <tr key={task.id}>
              <td>{task.id}</td>
              <td>{task.title}</td>
              <td>{task.owner}</td>
              <td>{task.status}</td>
              <td>{task.description}</td>

              <td>
                <button onClick={() => handleEdit(task)}>
                  Edit
                </button>

                <button onClick={() => handleDelete(task.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
};

export default Tasks;
