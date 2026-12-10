import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";

const API = "/api/tasks";

export default function TaskForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const task = location.state?.task;
  const [form, setForm] = useState({
    title: task?.title || "",
    owner: task?.owner || "",
    status: task?.status || "pending",
    description: task?.description || "",
  });
  const [saving, setSaving] = useState(false);
  const [savedTaskId, setSavedTaskId] = useState(task?._id || null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [attachments, setAttachments] = useState(task?.attachments || []);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (task?._id) {
        await api.put(`${API}/${task._id}`, form);
        navigate("/tasks");
      } else {
        const res = await api.post(API, form);
        setSavedTaskId(res.data._id);
      }
    } catch (err) {
      console.error("Unable to save task:", err);
      alert("Could not save the task. Check that your backend is running.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async () => {
    if (!file || !savedTaskId) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post(`${API}/${savedTaskId}/attachments`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAttachments((prev) => [...prev, res.data.attachment]);
      setFile(null);
    } catch (err) {
      alert("Upload failed: " + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm("Delete this attachment?")) return;
    try {
      await api.delete(`${API}/${savedTaskId}/attachments/${attachmentId}`);
      setAttachments((prev) => prev.filter((a) => a._id !== attachmentId));
    } catch (err) {
      alert("Could not delete attachment.");
    }
  };

  const handleAiAsk = async () => {
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiAnswer("");
    try {
      const res = await api.post("/api/analyze", {
        description: form.description || form.title || "No description provided",
        prompt: aiQuestion,
      });
      setAiAnswer(res.data.summary);
    } catch (err) {
      setAiAnswer("Failed to get AI response. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section className="form-page">
      <div className="form-heading">
        <button className="back-button" onClick={() => navigate("/tasks")}>← Back to tasks</button>
        <p className="eyebrow">TASK MANAGEMENT</p>
        <h1>{task ? "Edit task" : "Create a new task"}</h1>
        <p className="page-subtitle">Add the details to keep your work organized.</p>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <div className="form-section-title">
          <div><h2>Task details</h2><p>Give your task a clear title and owner.</p></div>
          <span className="form-step">01</span>
        </div>

        <label className="field">
          <span>Task title <b>*</b></span>
          <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Prepare project report" minLength="3" maxLength="120" required />
          <small>Keep it short and descriptive.</small>
        </label>

        <label className="field">
          <span>Task owner <b>*</b></span>
          <input name="owner" value={form.owner} onChange={handleChange} placeholder="Enter team member name" required />
        </label>

        <div className="form-row">
          <label className="field">
            <span>Status</span>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="pending">To Do</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Done</option>
            </select>
          </label>
          <div className="field">
            <span>Priority</span>
            <div className="priority-display"><span className="priority-dot" /> Normal <small>Default</small></div>
          </div>
        </div>

        <label className="field">
          <span>Description <small>(optional)</small></span>
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Add a few details about this task..." rows="4" />
        </label>

        <div className="field">
          <button
            type="button"
            className="secondary-button"
            onClick={() => { setAiOpen(!aiOpen); setAiAnswer(""); }}
          >
            ✦ Ask AI
          </button>

          {aiOpen && (
            <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAiAsk()}
                  placeholder="Ask a question about this task..."
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="primary-button"
                  onClick={handleAiAsk}
                  disabled={aiLoading || !aiQuestion.trim()}
                >
                  {aiLoading ? "..." : "Ask"}
                </button>
              </div>
              {aiAnswer && (
                <div style={{ padding: "0.75rem", background: "var(--surface, #f0f4ff)", borderRadius: "6px", fontSize: "0.875rem", lineHeight: "1.6" }}>
                  <strong>AI:</strong> {aiAnswer}
                </div>
              )}
            </div>
          )}
        </div>

        {savedTaskId && (
          <div className="form-section-title" style={{ marginTop: "1.5rem" }}>
            <div><h2>Attachments</h2><p>Upload files related to this task.</p></div>
            <span className="form-step">02</span>
          </div>
        )}

        {savedTaskId && (
          <div className="field">
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setFile(e.target.files[0])}
              />
              <button
                type="button"
                className="secondary-button"
                onClick={handleUpload}
                disabled={!file || uploading}
              >
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </div>
            <small>Accepted: JPG, PNG, WEBP, PDF — max 10MB</small>

            {attachments.length > 0 && (
              <ul style={{ marginTop: "1rem", listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {attachments.map((a) => (
                  <li key={a._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 0.75rem", background: "var(--surface, #f5f5f5)", borderRadius: "6px" }}>
                    <a href={a.url} target="_blank" rel="noreferrer" style={{ fontSize: "0.875rem" }}>
                      📎 {a.originalName}
                    </a>
                    <button type="button" onClick={() => handleDeleteAttachment(a._id)} style={{ background: "none", border: "none", cursor: "pointer", color: "red", fontSize: "1rem" }}>×</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="form-footer">
          <button type="button" className="secondary-button" onClick={() => navigate("/tasks")}>Cancel</button>
          {savedTaskId && !task?._id
            ? <button type="button" className="primary-button" onClick={() => navigate("/tasks")}>Done <span>→</span></button>
            : <button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : task ? "Save changes" : "Create task"} <span>→</span></button>
          }
        </div>
      </form>
    </section>
  );
}
