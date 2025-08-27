import React, { useState } from "react";
import ReactMarkdown from "react-markdown";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export default function App() {
  const [files, setFiles] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);

  const onUpload = async (e) => {
    e.preventDefault();
    if (!files.length) return;
    const fd = new FormData();
    [...files].forEach(f => fd.append("files", f));
    const res = await fetch(`${API_BASE}/ingest`, { method: "POST", body: fd });
    const json = await res.json();
    alert(`Ingested: ${json.files_ingested} file(s), chunks: ${json.chunks_added}`);
  };

  const ask = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAnswer(""); setSources([]);
    const res = await fetch(`${API_BASE}/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, k: 5, use_openai: true }),
    });
    const json = await res.json();
    setAnswer(json.answer);
    setSources(json.sources || []);
    setLoading(false);
  };

  return (
    <div style={{maxWidth: 900, margin: "40px auto", fontFamily: "system-ui"}}>
      <h1>HR Assistant RAG (FAISS)</h1>

      <section style={{padding: 16, border: "1px solid #ddd", borderRadius: 12, marginBottom: 24}}>
        <h3>1) Ingest PDFs</h3>
        <form onSubmit={onUpload}>
          <input multiple type="file" accept="application/pdf" onChange={(e)=>setFiles(e.target.files)} />
          <button style={{marginLeft: 8}}>Upload & Index</button>
        </form>
        <p style={{marginTop: 8}}>
          Tip: Start with the sample: <a href="/AcmeSoft_HR_Policies_Sample.pdf" target="_blank">AcmeSoft HR Policies</a>
        </p>
      </section>

      <section style={{padding: 16, border: "1px solid #ddd", borderRadius: 12}}>
        <h3>2) Ask a question</h3>
        <form onSubmit={ask}>
          <input
            style={{width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ccc"}}
            placeholder="e.g., How many paid leave days do I get? Can I work remote on Fridays?"
            value={question}
            onChange={(e)=>setQuestion(e.target.value)}
          />
          <button style={{marginTop: 10}} disabled={loading}>{loading ? "Thinking..." : "Ask"}</button>
        </form>

        {answer && (
          <div style={{marginTop: 16}}>
            <h4>Answer</h4>
            <div style={{background: "#111010ff", padding: 12, borderRadius: 8, border: "1px solid #eee"}}>
              <ReactMarkdown>{answer}</ReactMarkdown>
            </div>
          </div>
        )}

        {!!sources.length && (
          <div style={{marginTop: 16}}>
            <h4>Sources</h4>
            <ul>
              {sources.map((s, i) => (
                <li key={i}>
                  <code>p.{s.page}</code> — <span>{(s.snippet||"").slice(0, 140)}...</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
