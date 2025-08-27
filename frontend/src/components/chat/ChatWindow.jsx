import { useEffect, useRef, useState } from "react";
import styled, { css, keyframes } from "styled-components";
import ReactMarkdown from "react-markdown";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { API_BASE } from "../../lib/constants";

/* Window + header */
const ChatWindowWrap = styled.div`
  position: fixed; right: 22px; bottom: 94px; z-index: 60;
  width: 380px; max-width: calc(100vw - 28px); height: 520px;
  background: #fff; border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 18px; box-shadow: ${({ theme }) => theme.shadow.lg};
  display: flex; flex-direction: column; overflow: hidden;
  @media (max-width: 520px) { right: 12px; bottom: 84px; width: calc(100vw - 24px); height: 66vh; }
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

/* body + bubbles */
const ChatBody = styled.div` flex: 1; padding: 12px; overflow-y: auto; background: ${({ theme }) => theme.colors.bg}; `;
const Bubble = styled.div`
  max-width: 84%; padding: 12px 14px; margin: 10px 0; border-radius: 14px;
  background: ${({ role, theme }) => role === "user" ? theme.colors.bubbleUser : theme.colors.bubbleBot};
  border: 1px solid ${({ theme }) => theme.colors.border};
  align-self: ${({ role }) => role === "user" ? "flex-end" : "flex-start"};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  ${({ role, theme }) => role !== "user" && css`border-left: 3px solid ${theme.colors.accent};`}
`;
const MessageMarkdown = styled.div`
  font-size: 14.5px; line-height: 1.65; color: ${({ theme }) => theme.colors.text};
  strong{font-weight:650} em{color:${({theme})=>theme.colors.subtext}} a{color:${({theme})=>theme.colors.accent}};
  code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;background:#f1f5f9;padding:2px 6px;border-radius:6px;border:1px solid ${({theme})=>theme.colors.border}}
  pre{background:#0b1020;color:#e5e7eb;padding:10px;border-radius:10px;overflow:auto;border:1px solid #1f2937}
  p{margin:0}
`;

/* sources accordion (grey) */
const SourceAccordion = styled.details`
  margin-top: 10px; background: ${({ theme }) => theme.colors.muted};
  border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: 10px; overflow: hidden;
`;
const SourceSummary = styled.summary`
  list-style: none; cursor: pointer; user-select: none; padding: 8px 10px; font-size: 13px;
  color: ${({ theme }) => theme.colors.subtext}; display: flex; align-items: center; gap: 8px;
  &::-webkit-details-marker { display: none; }
`;
const Chevron = styled.span`
  display:inline-block;width:0;height:0;border-left:6px solid ${({theme})=>theme.colors.subtext};
  border-top:4px solid transparent;border-bottom:4px solid transparent;transition:transform .18s ease;
  details[open] & { transform: rotate(90deg); }
`;
const SourceBody = styled.div`
  padding: 8px 10px 10px; border-top: 1px solid ${({ theme }) => theme.colors.border};
  ul{margin:6px 0 0; padding-left:18px} li{margin:6px 0; font-size:13px; color:${({theme})=>theme.colors.subtext}}
  code{ background: #eceff3; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: 999px; padding: 2px 8px; }
`;

/* typing indicator */
const bounce = keyframes`0%,80%,100%{transform:scale(0);opacity:.4}40%{transform:scale(1);opacity:1}`;
const TypingRow = styled.div` display:inline-flex; align-items:center; gap:6px; padding:2px 0; `;
const Dot = styled.span`
  width: 6px; height: 6px; border-radius: 50%; background: ${({ theme }) => theme.colors.subtext};
  animation: ${bounce} 1.2s infinite ease-in-out;
  &:nth-child(2){animation-delay:.15s} &:nth-child(3){animation-delay:.3s}
`;
const Meta = styled.div` margin-top:6px; font-size:11.5px; color:${({theme})=>theme.colors.subtext}; `;

/* footer */
const ChatFooter = styled.form` padding: 10px; background:#fff; border-top:1px solid ${({theme})=>theme.colors.border}; display:flex; gap:8px; `;
const ChatInput = styled(Input)` flex: 1; min-width: auto; `;
const SendBtn = styled(Button)``;

export default function ChatWindow({ open, onClose }) {
  const [chat, setChat] = useState([]); // [{role, content, sources?}]
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [chat, chatLoading, open]);

  if (!open) return null;

  const sendChat = async (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChat((c) => [...c, { role: "user", content: text }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await fetch(`${API_BASE}/query`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, k: 5, use_openai: true }),
      });
      const json = await res.json();
      setChat((c) => [...c, { role: "assistant", content: json.answer || "No answer.", sources: json.sources }]);
    } catch {
      setChat((c) => [...c, { role: "assistant", content: "Sorry, I couldn't reach the server." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <ChatWindowWrap>
      <ChatHeader>
        <ChatTitle>HR Assistant</ChatTitle>
        <ChatClose onClick={onClose} aria-label="Close">Close</ChatClose>
      </ChatHeader>

      <ChatBody ref={bodyRef}>
        {!chat.length && (
          <p style={{ color: "#64748b", padding: "6px 8px", margin: 0 }}>
            Ask about leave, remote work, reimbursements, or security policies. I’ll answer from your PDFs.
          </p>
        )}

        {chat.map((m, idx) => (
          <Bubble role={m.role} key={idx}>
            <MessageMarkdown>
              {m.role === "assistant" ? <ReactMarkdown>{m.content}</ReactMarkdown> : <p>{m.content}</p>}
            </MessageMarkdown>

            {m.role === "assistant" && !!m.sources?.length && (
              <SourceAccordion>
                <SourceSummary><Chevron /> Sources ({m.sources.length})</SourceSummary>
                <SourceBody>
                  <ul>
                    {m.sources.map((s, i) => (
                      <li key={i}><code>p.{s.page ?? "?"}</code> — {(s.snippet || "").slice(0, 140)}...</li>
                    ))}
                  </ul>
                </SourceBody>
              </SourceAccordion>
            )}
          </Bubble>
        ))}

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
          onChange={(e)=>setChatInput(e.target.value)}
          onKeyDown={(e)=>{ if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); sendChat(e); } }}
        />
        <SendBtn type="submit" disabled={chatLoading || !chatInput.trim()}>
          {chatLoading ? "…" : "Send"}
        </SendBtn>
      </ChatFooter>
    </ChatWindowWrap>
  );
}
