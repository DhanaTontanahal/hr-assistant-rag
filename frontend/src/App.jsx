// src/App.jsx
import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import styled, { createGlobalStyle, keyframes, ThemeProvider } from "styled-components";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

const theme = {
  colors: {
    bg: "#f6f7fb",
    cardBg: "#ffffff",
    text: "#0f172a",
    subtext: "#475569",
    border: "#e5e7eb",
    accent: "#1d3557",
    accentHover: "#16314f",
    muted: "#f1f5f9",
    success: "#10b981",
    codeBg: "#0b1020",
    codeBorder: "#1f2937",
  },
  radii: {
    sm: "8px",
    md: "12px",
    lg: "16px",
    pill: "999px",
  },
  shadow: {
    sm: "0 6px 14px rgba(0,0,0,0.06)",
    md: "0 10px 24px rgba(0,0,0,0.08)",
  },
};

const GlobalStyle = createGlobalStyle`
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  body {
    margin: 0;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji";
    background: ${({ theme }) => theme.colors.bg};
    color: ${({ theme }) => theme.colors.text};
  }
  a { color: ${({ theme }) => theme.colors.accent}; text-decoration: none; }
  a:hover { text-decoration: underline; }
`;

const Container = styled.div`
  max-width: 980px;
  margin: 40px auto;
  padding: 0 16px;
`;

const Title = styled.h1`
  font-size: clamp(22px, 2.6vw, 32px);
  margin: 0 0 20px;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: 0.2px;
`;

const Subtle = styled.p`
  margin: 6px 0 0;
  color: ${({ theme }) => theme.colors.subtext};
  font-size: 14px;
`;

const Card = styled.section`
  background: ${({ theme }) => theme.colors.cardBg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  padding: 18px;
  margin-bottom: 24px;
`;

const H3 = styled.h3`
  margin: 0 0 14px;
  font-size: 18px;
`;

const FormRow = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const FileInputWrap = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: ${({ theme }) => theme.colors.muted};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  cursor: pointer;
  user-select: none;

  input { display: none; }
`;

const Button = styled.button`
  appearance: none;
  border: none;
  background: ${({ theme }) => theme.colors.accent};
  color: white;
  padding: 10px 16px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-weight: 600;
  cursor: pointer;
  box-shadow: ${({ theme }) => theme.shadow.sm};
  transition: transform .04s ease, background .2s ease, box-shadow .2s ease;
  &:hover { background: ${({ theme }) => theme.colors.accentHover}; }
  &:active { transform: translateY(1px); box-shadow: none; }
  &:disabled { opacity: .6; cursor: not-allowed; }
`;

const Input = styled.input`
  flex: 1 1 520px;
  min-width: 220px;
  padding: 12px 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: #fff;
  outline: none;
  transition: box-shadow .15s ease, border-color .15s ease;

  &:focus {
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: 0 0 0 4px rgba(29,53,87,.12);
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const AnswerWrap = styled.div`
  margin-top: 14px;
  border: 1px solid ${({ theme }) => theme.colors.codeBorder};
  background: ${({ theme }) => theme.colors.codeBg};
  color: #e5e7eb;
  padding: 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  animation: ${fadeIn} .25s ease;
  overflow-x: auto;

  p, li { line-height: 1.55; }
  code { background: rgba(255,255,255,.06); padding: 2px 6px; border-radius: 6px; }
`;

const SectionFooter = styled.div`
  margin-top: 8px;
`;

const Tip = styled(Subtle)`
  margin-top: 10px;
`;

const Badge = styled.code`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.muted};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.subtext};
`;

const SourceList = styled.ul`
  margin: 12px 0 0;
  padding-left: 18px;

  li {
    margin-bottom: 8px;
    color: ${({ theme }) => theme.colors.subtext};
    line-height: 1.4;
  }

  code {
    background: ${({ theme }) => theme.colors.muted};
    padding: 2px 8px;
    border-radius: ${({ theme }) => theme.radii.pill};
    border: 1px solid ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const Spinner = styled.span`
  display: inline-block;
  width: 16px; height: 16px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,.35);
  border-top-color: #fff;
  animation: spin .7s linear infinite;
  @keyframes spin { to { transform: rotate(360deg); } }
`;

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
    [...files].forEach((f) => fd.append("files", f));
    const res = await fetch(`${API_BASE}/ingest`, { method: "POST", body: fd });
    const json = await res.json();
    alert(`Ingested: ${json.files_ingested} file(s), chunks: ${json.chunks_added}`);
  };

  const ask = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAnswer("");
    setSources([]);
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
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Container>
        <Title>HR Assistant RAG (FAISS)</Title>
        <Subtle>Upload your HR policy PDFs, then ask natural questions. Answers are grounded in your documents.</Subtle>

        <Card>
          <H3>1) Ingest PDFs</H3>
          <FormRow onSubmit={onUpload}>
            <FileInputWrap>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 17v-7a4 4 0 0 1 8 0v7a2 2 0 1 1-4 0v-6" stroke="#1d3557" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span>Choose PDF files</span>
              <input
                multiple
                type="file"
                accept="application/pdf"
                onChange={(e) => setFiles(e.target.files)}
              />
            </FileInputWrap>
            <Button type="submit">Upload & Index</Button>
          </FormRow>
          <Tip>
            Tip: Start with the sample:&nbsp;
            <a href="/AcmeSoft_HR_Policies_Sample.pdf" target="_blank" rel="noreferrer">
              AcmeSoft HR Policies
            </a>
          </Tip>
        </Card>

        <Card>
          <H3>2) Ask a question</H3>
          <FormRow onSubmit={ask}>
            <Input
              placeholder="e.g., How many paid leave days do I get? Can I work remote on Fridays?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <Button type="submit" disabled={loading}>
              {loading ? (<><Spinner />&nbsp;Thinking…</>) : "Ask"}
            </Button>
          </FormRow>

          {answer && (
            <>
              <SectionFooter>
                <Badge>Answer</Badge>
              </SectionFooter>
              <AnswerWrap>
                <ReactMarkdown>{answer}</ReactMarkdown>
              </AnswerWrap>
            </>
          )}

          {!!sources.length && (
            <>
              <SectionFooter>
                <Badge>Sources</Badge>
              </SectionFooter>
              <SourceList>
                {sources.map((s, i) => (
                  <li key={i}>
                    <code>p.{s.page ?? "?"}</code>&nbsp;—&nbsp;
                    <span>{(s.snippet || "").slice(0, 160)}...</span>
                  </li>
                ))}
              </SourceList>
            </>
          )}
        </Card>
      </Container>
    </ThemeProvider>
  );
}
