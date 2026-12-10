import { useState } from "react";
import api from "../api";

export default function Analyze() {
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSummary("");
    try {
      const res = await api.post("/api/analyze", { description, prompt });
      setSummary(res.data.summary);
    } catch (err) {
      setError(err.response?.data?.message || "Analysis failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="form-page">
      <div className="form-heading">
        <p className="eyebrow">AI ASSISTANT</p>
        <h1>Analyze</h1>
        <p className="page-subtitle">Describe your content and ask a question to get an AI summary.</p>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Description <b>*</b></span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter the content or context you want to analyze..."
            rows="5"
            required
          />
        </label>

        <label className="field">
          <span>Prompt <b>*</b></span>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask a question about the description..."
            required
          />
        </label>

        <div className="form-footer">
          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? "Analyzing..." : "Analyze"} <span>→</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="auth-message" style={{ marginTop: "1rem", color: "red" }}>
          {error}
        </div>
      )}

      {summary && (
        <div className="task-form" style={{ marginTop: "1.5rem" }}>
          <div className="form-section-title">
            <div><h2>Summary</h2><p>AI generated result based on your input.</p></div>
            <span className="form-step">AI</span>
          </div>
          <p style={{ lineHeight: "1.7", whiteSpace: "pre-wrap" }}>{summary}</p>
        </div>
      )}
    </section>
  );
}
