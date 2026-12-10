import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const API = "http://localhost:3000/api/tasks";
const initialForm = { title: "", description: "", owner: "", status: "pending", priority: "medium", dueDate: "" };

export default function CreateTask() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      // Send only fields supported by the current MongoDB Task model.
      await axios.post(API, { title: form.title, description: form.description, owner: form.owner, status: form.status });
      navigate("/tasks");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the task. Check that your backend is running.");
    } finally {
      setSaving(false);
    }
  };

  return <section className="create-page">
    <div className="page-heading"><div><p className="eyebrow">TASKS / NEW</p><h1>Create task</h1><p className="page-description">Add a task and assign it to a teammate.</p></div></div>
    <form className="create-task-form" onSubmit={submit}>
      <div className="form-card-heading"><div><h2>Task details</h2><p>Fill in the information below to create a task.</p></div><span className="form-step">01 / 01</span></div>
      <div className="form-fields">
        <div className="field full-field"><label htmlFor="title">Title <span>*</span></label><input id="title" name="title" value={form.title} onChange={change} placeholder="e.g. Prepare project report" minLength="3" maxLength="120" required /><small>Give your task a clear, concise title.</small></div>
        <div className="field full-field"><label htmlFor="description">Description</label><textarea id="description" name="description" value={form.description} onChange={change} placeholder="Add details, context, or what needs to be done..." rows="4" /></div>
        <div className="field"><label htmlFor="owner">Assigned to <span>*</span></label><input id="owner" name="owner" value={form.owner} onChange={change} placeholder="Teammate name" required /></div>
        <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" value={form.status} onChange={change}><option value="pending">To Do</option><option value="in progress">Doing</option><option value="completed">Done</option></select></div>
        <div className="field"><label htmlFor="priority">Priority</label><select id="priority" name="priority" value={form.priority} onChange={change}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select><small>Priority is visual only until supported by the backend.</small></div>
        <div className="field"><label htmlFor="dueDate">Due date</label><input id="dueDate" type="date" name="dueDate" value={form.dueDate} onChange={change} /><small>Due date is visual only until supported by the backend.</small></div>
      </div>
      {error && <div className="form-error form-error-box">{error}</div>}
      <div className="form-actions"><Link to="/tasks" className="secondary-button">Cancel</Link><button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving…" : "Save task"} <span>→</span></button></div>
    </form>
  </section>;
}
