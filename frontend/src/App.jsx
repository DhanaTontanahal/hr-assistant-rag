// src/App.jsx
import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import styled, { createGlobalStyle, keyframes, ThemeProvider, css } from "styled-components";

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
    warn: "#f59e0b",
    danger: "#ef4444",
    codeBg: "#0b1020",
    codeBorder: "#1f2937",
    bubbleUser: "#e9f1ff",
    bubbleBot: "#f7f8fb",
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
    lg: "0 18px 36px rgba(0,0,0,0.12)",
  },
};

const GlobalStyle = createGlobalStyle`
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  body {
    margin: 0;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans";
    background: ${({ theme }) => theme.colors.bg};
    color: ${({ theme }) => theme.colors.text};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  a { color: ${({ theme }) => theme.colors.accent}; text-decoration: none; }
  a:hover { text-decoration: underline; }
`;

/* Layout */
const Container = styled.div`
  max-width: 1100px;
  margin: 28px auto 80px;
  padding: 0 16px;
`;

const HeaderBar = styled.header`
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; margin-bottom: 16px;
`;

const AppTitle = styled.h1`
  font-size: clamp(22px, 2.6vw, 32px);
  margin: 0;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: 0.2px;
`;

const Subtle = styled.p`
  margin: 4px 0 0;
  color: ${({ theme }) => theme.colors.subtext};
  font-size: 14px;
`;

/* Dashboard */
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 16px;
  margin: 12px 0 22px;

  @media (max-width: 940px) { grid-template-columns: repeat(6, 1fr); }
  @media (max-width: 640px) { grid-template-columns: repeat(2, 1fr); }
`;

const StatCard = styled.section`
  grid-column: span 3;
  background: ${({ theme }) => theme.colors.cardBg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  padding: 14px 16px;
  min-height: 92px;
  display: flex; flex-direction: column; justify-content: center;

  @media (max-width: 940px) { grid-column: span 3; }
  @media (max-width: 640px) { grid-column: span 2; }
`;

const StatLabel = styled.div`
  font-size: 12px; color: ${({ theme }) => theme.colors.subtext}; margin-bottom: 4px;
`;

const StatValue = styled.div`
  font-weight: 700; font-size: 20px;
`;

const HealthDot = styled.span`
  display: inline-block; width: 10px; height: 10px; border-radius: 50%;
  background: ${({ status, theme }) => status === "OK" ? theme.colors.success : status === "Degraded" ? theme.colors.warn : theme.colors.danger};
  margin-right: 8px;
`;

/* Cards */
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
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  @media (max-width: 640px) { flex-direction: column; align-items: stretch; }
`;

const FileInputWrap = styled.label`
  display: inline-flex; align-items: center; gap: 10px;
  padding: 10px 12px; background: ${({ theme }) => theme.colors.muted};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}; cursor: pointer; user-select: none;
  input { display: none; }
`;

const Button = styled.button`
  appearance: none; border: none;
  background: ${({ theme }) => theme.colors.accent}; color: white;
  padding: 10px 16px; border-radius: ${({ theme }) => theme.radii.md};
  font-weight: 600; cursor: pointer;
  box-shadow: ${({ theme }) => theme.shadow.sm};
  transition: transform .04s ease, background .2s ease, box-shadow .2s ease;
  &:hover { background: ${({ theme }) => theme.colors.accentHover}; }
  &:active { transform: translateY(1px); box-shadow: none; }
  &:disabled { opacity: .6; cursor: not-allowed; }
`;

const Input = styled.input`
  flex: 1 1 520px; min-width: 220px;
  padding: 12px 14px; border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}; background: #fff; outline: none;
  transition: box-shadow .15s ease, border-color .15s ease;
  &:focus { border-color: ${({ theme }) => theme.colors.accent}; box-shadow: 0 0 0 4px rgba(29,53,87,.12); }
`;

/* Answer (classic section) */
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
  p, li { line-height: 1.6; }
  code { background: rgba(255,255,255,.06); padding: 2px 6px; border-radius: 6px; }
`;

const SectionFooter = styled.div` margin-top: 8px; `;
const Tip = styled(Subtle)` margin-top: 10px; `;

const Badge = styled.code`
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 10px; border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.muted};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 12px; color: ${({ theme }) => theme.colors.subtext};
`;

const SourceList = styled.ul`
  margin: 12px 0 0; padding-left: 18px;
  li { margin-bottom: 8px; color: ${({ theme }) => theme.colors.subtext}; line-height: 1.4; }
  code {
    background: ${({ theme }) => theme.colors.muted};
    padding: 2px 8px; border-radius: ${({ theme }) => theme.radii.pill};
    border: 1px solid ${({ theme }) => theme.colors.border}; color: ${({ theme }) => theme.colors.text};
  }
`;

const Spinner = styled.span`
  display: inline-block; width: 16px; height: 16px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,.35); border-top-color: #fff;
  animation: spin .7s linear infinite;
  @keyframes spin { to { transform: rotate(360deg); } }
`;

/* Chatbot FAB + Window */
const ChatFab = styled.button`
  position: fixed; right: 22px; bottom: 22px; z-index: 50;
  width: 62px; height: 62px; border-radius: 50%;
  background: ${({ theme }) => theme.colors.accent}; color: #fff;
  border: none; cursor: pointer; box-shadow: ${({ theme }) => theme.shadow.lg};
  display: grid; place-items: center; transition: transform .05s ease, background .2s ease;
  &:hover { background: ${({ theme }) => theme.colors.accentHover}; }
  &:active { transform: translateY(1px); }
`;

const ChatWindow = styled.div`
  position: fixed; right: 22px; bottom: 94px; z-index: 60;
  width: 380px; max-width: calc(100vw - 28px); height: 520px;
  background: #fff; border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 18px; box-shadow: ${({ theme }) => theme.shadow.lg};
  display: flex; flex-direction: column; overflow: hidden;

  @media (max-width: 520px) {
    right: 12px; bottom: 84px; width: calc(100vw - 24px); height: 66vh;
  }
`;

const ChatHeader = styled.div`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.accent} 0%, ${({ theme }) => theme.colors.accentHover} 100%);
  color: #fff; padding: 10px 12px; display: flex; align-items: center; justify-content: space-between;
`;

const ChatTitle = styled.div` font-weight: 700; letter-spacing: 0.2px; `;
const ChatClose = styled.button`
  background: rgba(255,255,255,.18); color: #fff; border: 1px solid rgba(255,255,255,.25);
  font-size: 16px; cursor: pointer; line-height: 1; padding: 4px 8px; border-radius: 8px;
`;

const ChatBody = styled.div`
  flex: 1; padding: 12px; overflow-y: auto; background: ${({ theme }) => theme.colors.bg};
`;

/* Message bubble + markdown */
const Bubble = styled.div`
  max-width: 84%;
  padding: 12px 14px; margin: 10px 0;
  border-radius: 14px;
  background: ${({ role, theme }) => role === "user" ? theme.colors.bubbleUser : theme.colors.bubbleBot};
  border: 1px solid ${({ theme }) => theme.colors.border};
  align-self: ${({ role }) => role === "user" ? "flex-end" : "flex-start"};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  ${({ role, theme }) => role !== "user" && css`border-left: 3px solid ${theme.colors.accent};`}
`;

const MessageMarkdown = styled.div`
  font-size: 14.5px; line-height: 1.65; color: ${({ theme }) => theme.colors.text};
  strong { font-weight: 650; }
  em { color: ${({ theme }) => theme.colors.subtext}; }
  a { color: ${({ theme }) => theme.colors.accent}; }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
    background: #f1f5f9; padding: 2px 6px; border-radius: 6px; border: 1px solid ${({ theme }) => theme.colors.border};
  }
  pre {
    background: #0b1020; color: #e5e7eb; padding: 10px; border-radius: 10px; overflow: auto;
    border: 1px solid #1f2937;
  }
  p { margin: 0; }
`;

/* Sources accordion (grey) */
const SourceAccordion = styled.details`
  margin-top: 10px;
  background: ${({ theme }) => theme.colors.muted};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 10px;
  overflow: hidden;
`;

const SourceSummary = styled.summary`
  list-style: none; cursor: pointer; user-select: none;
  padding: 8px 10px; font-size: 13px; color: ${({ theme }) => theme.colors.subtext};
  display: flex; align-items: center; gap: 8px;
  &::-webkit-details-marker { display: none; }
`;

const Chevron = styled.span`
  display: inline-block; width: 0; height: 0;
  border-left: 6px solid ${({ theme }) => theme.colors.subtext};
  border-top: 4px solid transparent; border-bottom: 4px solid transparent;
  transition: transform .18s ease;
  details[open] & { transform: rotate(90deg); }
`;

const SourceBody = styled.div`
  padding: 8px 10px 10px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  ul { margin: 6px 0 0; padding-left: 18px; }
  li { margin: 6px 0; font-size: 13px; color: ${({ theme }) => theme.colors.subtext}; }
  code { background: #eceff3; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: 999px; padding: 2px 8px; }
`;

/* Typing indicator */
const bounce = keyframes`
  0%, 80%, 100% { transform: scale(0); opacity: .4; }
  40% { transform: scale(1); opacity: 1; }
`;
const TypingRow = styled.div`
  display: inline-flex; align-items: center; gap: 6px; padding: 2px 0;
`;
const Dot = styled.span`
  width: 6px; height: 6px; border-radius: 50%;
  background: ${({ theme }) => theme.colors.subtext};
  animation: ${bounce} 1.2s infinite ease-in-out;
  &:nth-child(2) { animation-delay: .15s; }
  &:nth-child(3) { animation-delay: .3s; }
`;
const Meta = styled.div`
  margin-top: 6px; font-size: 11.5px; color: ${({ theme }) => theme.colors.subtext};
`;

const ChatFooter = styled.form`
  padding: 10px; background: #fff; border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex; gap: 8px;
`;
const ChatInput = styled(Input)` flex: 1; min-width: auto; `;
const SendBtn = styled(Button)` `;

export default function App() {
  // Dashboard state
  const [files, setFiles] = useState([]);
  const [lastIngest, setLastIngest] = useState(null); // {files, chunks, at}
  const [sessionFiles, setSessionFiles] = useState(0);
  const [sessionChunks, setSessionChunks] = useState(0);
  const [health, setHealth] = useState("—");

  // Classic Ask section
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);

  // Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chat, setChat] = useState([]); // [{role:'user'|'assistant', content, sources?}]
  const bodyRef = useRef(null);

  // Health ping
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/health`);
        const json = await res.json();
        setHealth(json?.ok ? "OK" : "Degraded");
      } catch {
        setHealth("Offline");
      }
    })();
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [chat, isChatOpen, chatLoading]);

  const onUpload = async (e) => {
    e.preventDefault();
    if (!files.length) return;
    const fd = new FormData();
    [...files].forEach((f) => fd.append("files", f));
    const res = await fetch(`${API_BASE}/ingest`, { method: "POST", body: fd });
    const json = await res.json();
    const at = new Date().toLocaleString();
    setLastIngest({ files: json.files_ingested, chunks: json.chunks_added, at });
    setSessionFiles((p) => p + (json.files_ingested || 0));
    setSessionChunks((p) => p + (json.chunks_added || 0));
    alert(`Ingested: ${json.files_ingested} file(s), chunks: ${json.chunks_added}`);
  };

  const ask = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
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

  // Chat send
  const sendChat = async (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChat((c) => [...c, { role: "user", content: text }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await fetch(`${API_BASE}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, k: 5, use_openai: true }),
      });
      const json = await res.json();
      setChat((c) => [
        ...c,
        { role: "assistant", content: json.answer || "No answer.", sources: json.sources }
      ]);
    } catch (err) {
      setChat((c) => [...c, { role: "assistant", content: "Sorry, I couldn't reach the server." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Container>
        {/* Dashboard Landing Header */}
        <HeaderBar>
          <div>
            <AppTitle>HR Assistant RAG (FAISS)</AppTitle>
            <Subtle>Upload your HR policy PDFs, then ask natural questions. Answers are grounded in your documents.</Subtle>
          </div>
        </HeaderBar>

        {/* Dashboard Stats */}
        <Grid>
          <StatCard>
            <StatLabel>API Health</StatLabel>
            <StatValue><HealthDot status={health} />{health}</StatValue>
          </StatCard>
          <StatCard>
            <StatLabel>Files Ingested (this session)</StatLabel>
            <StatValue>{sessionFiles}</StatValue>
          </StatCard>
          <StatCard>
            <StatLabel>Chunks Added (this session)</StatLabel>
            <StatValue>{sessionChunks}</StatValue>
          </StatCard>
          <StatCard>
            <StatLabel>Last Ingest</StatLabel>
            <StatValue>{lastIngest ? `${lastIngest.files} files / ${lastIngest.chunks} chunks` : "—"}</StatValue>
            <Subtle>{lastIngest?.at || "—"}</Subtle>
          </StatCard>
        </Grid>

        {/* Ingest */}
        <Card>
          <H3>1) Ingest PDFs</H3>
          <FormRow onSubmit={onUpload}>
            <FileInputWrap>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M4 17v-7a4 4 0 0 1 8 0v7a2 2 0 1 1-4 0v-6" stroke="#1d3557" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>Choose PDF files</span>
              <input multiple type="file" accept="application/pdf" onChange={(e) => setFiles(e.target.files)} />
            </FileInputWrap>
            <Button type="submit">Upload & Index</Button>
          </FormRow>
          <Tip>
            Tip: Start with the sample:&nbsp;
            <a href="/AcmeSoft_HR_Policies_Sample.pdf" target="_blank" rel="noreferrer">AcmeSoft HR Policies</a>
          </Tip>
        </Card>

        {/* Ask (classic) */}
        <Card>
          <H3>2) Ask a question</H3>
          <FormRow onSubmit={ask}>
            <Input
              placeholder="e.g., How many paid leave days do I get? Can I work remote on Fridays?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <Button type="submit" disabled={loading}>{loading ? (<><Spinner />&nbsp;Thinking…</>) : "Ask"}</Button>
          </FormRow>

          {answer && (
            <>
              <SectionFooter><Badge>Answer</Badge></SectionFooter>
              <AnswerWrap><ReactMarkdown>{answer}</ReactMarkdown></AnswerWrap>
            </>
          )}

          {!!sources.length && (
            <>
              <SectionFooter><Badge>Sources</Badge></SectionFooter>
              <SourceList>
                {sources.map((s, i) => (
                  <li key={i}><code>p.{s.page ?? "?"}</code>&nbsp;—&nbsp;<span>{(s.snippet || "").slice(0, 160)}...</span></li>
                ))}
              </SourceList>
            </>
          )}
        </Card>
      </Container>

      {/* Chatbot Floating Action Button */}
      <ChatFab onClick={() => setIsChatOpen((v) => !v)} aria-label="Open HR Assistant chat">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.5-3.5A8 8 0 1 1 21 12Z" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="9" cy="12" r="1.1" fill="#fff"/>
          <circle cx="13" cy="12" r="1.1" fill="#fff"/>
          <circle cx="17" cy="12" r="1.1" fill="#fff"/>
        </svg>
      </ChatFab>

      {/* Chat Window */}
      {isChatOpen && (
        <ChatWindow>
          <ChatHeader>
            <ChatTitle>HR Assistant</ChatTitle>
            <ChatClose onClick={() => setIsChatOpen(false)} aria-label="Close">Close</ChatClose>
          </ChatHeader>

          <ChatBody ref={bodyRef}>
            {!chat.length && (
              <Subtle style={{ padding: "6px 8px" }}>
                Ask about leave, remote work, reimbursements, or security policies. I’ll answer from your PDFs.
              </Subtle>
            )}

            {chat.map((m, idx) => (
              <Bubble role={m.role} key={idx}>
                {m.role === "assistant" ? (
                  <MessageMarkdown><ReactMarkdown>{m.content}</ReactMarkdown></MessageMarkdown>
                ) : (
                  <MessageMarkdown><p>{m.content}</p></MessageMarkdown>
                )}

                {m.role === "assistant" && !!m.sources?.length && (
                  <SourceAccordion>
                    <SourceSummary>
                      <Chevron /> Sources ({m.sources.length})
                    </SourceSummary>
                    <SourceBody>
                      <ul>
                        {m.sources.map((s, i) => (
                          <li key={i}>
                            <code>p.{s.page ?? "?"}</code> — {(s.snippet || "").slice(0, 140)}...
                          </li>
                        ))}
                      </ul>
                    </SourceBody>
                  </SourceAccordion>
                )}
              </Bubble>
            ))}

            {/* Typing indicator */}
            {chatLoading && (
              <Bubble role="assistant">
                <TypingRow><Dot /><Dot /><Dot /></TypingRow>
                <Meta>Assistant is typing…</Meta>
              </Bubble>
            )}
          </ChatBody>

          <ChatFooter onSubmit={sendChat}>
            <ChatInput
              placeholder="Type your question…"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(e); } }}
            />
            <SendBtn type="submit" disabled={chatLoading || !chatInput.trim()}>
              {chatLoading ? <Spinner /> : "Send"}
            </SendBtn>
          </ChatFooter>
        </ChatWindow>
      )}
    </ThemeProvider>
  );
}
