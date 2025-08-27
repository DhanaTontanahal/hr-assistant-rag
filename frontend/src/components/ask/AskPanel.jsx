import { useState } from "react";
import styled, { keyframes } from "styled-components";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Badge from "../ui/Badge";
import { API_BASE } from "../../lib/constants";
import ReactMarkdown from "react-markdown";

const H3 = styled.h3` margin: 0 0 14px; font-size: 18px; `;
const FormRow = styled.form`
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  @media (max-width: 640px) { flex-direction: column; align-items: stretch; }
`;
const fadeIn = keyframes`from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}`;
const AnswerWrap = styled.div`
  margin-top: 14px; border: 1px solid ${({ theme }) => theme.colors.codeBorder};
  background: ${({ theme }) => theme.colors.codeBg}; color: #e5e7eb; padding: 14px;
  border-radius: ${({ theme }) => theme.radii.md}; animation: ${fadeIn} .25s ease; overflow-x: auto;
  p, li { line-height: 1.6; } code { background: rgba(255,255,255,.06); padding: 2px 6px; border-radius: 6px; }
`;
const SectionFooter = styled.div` margin-top: 8px; `;
const SourceList = styled.ul`
  margin: 12px 0 0; padding-left: 18px;
  li { margin-bottom: 8px; color: ${({ theme }) => theme.colors.subtext}; line-height: 1.4; }
  code { background: ${({ theme }) => theme.colors.muted}; padding: 2px 8px; border-radius: 999px; border: 1px solid ${({ theme }) => theme.colors.border}; color: ${({ theme }) => theme.colors.text}; }
`;

export default function AskPanel() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);

  const ask = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true); setAnswer(""); setSources([]);
    const res = await fetch(`${API_BASE}/query`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, k: 5, use_openai: true }),
    });
    const json = await res.json();
    setAnswer(json.answer);
    setSources(json.sources || []);
    setLoading(false);
  };

  return (
    <Card>
      <H3>2) Ask a question</H3>
      <FormRow onSubmit={ask}>
        <Input
          placeholder="e.g., How many paid leave days do I get? Can I work remote on Fridays?"
          value={question} onChange={(e)=>setQuestion(e.target.value)}
        />
        <Button type="submit" disabled={loading}>{loading ? "Thinking…" : "Ask"}</Button>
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
  );
}
