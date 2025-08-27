import React, { useEffect, useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import theme from "./theme";
import GlobalStyle from "./styles/GlobalStyle";
import StatsGrid from "./components/dashboard/StatsGrid";
import IngestForm from "./components/ingest/IngestForm";
import AskPanel from "./components/ask/AskPanel";
import FloatingChatButton from "./components/chat/ChatFab";
import ChatWindow from "./components/chat/ChatWindow";
import { API_BASE } from "./lib/constants";

const Container = styled.div` max-width:1100px; margin:28px auto 80px; padding:0 16px; `;
const HeaderBar = styled.header` display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:16px; `;
const AppTitle = styled.h1`
  font-size: clamp(22px, 2.6vw, 32px); margin: 0; color: ${({ theme }) => theme.colors.accent}; letter-spacing: .2px;
`;
const Subtle = styled.p` margin:4px 0 0; color:${({ theme }) => theme.colors.subtext}; font-size:14px; `;

export default function App() {
  // Dashboard state
  const [health, setHealth] = useState("—");
  const [sessionFiles, setSessionFiles] = useState(0);
  const [sessionChunks, setSessionChunks] = useState(0);
  const [lastIngest, setLastIngest] = useState(null);

  // Chat
  const [chatOpen, setChatOpen] = useState(false);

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

  const handleIngested = (json) => {
    const at = new Date().toLocaleString();
    setLastIngest({ files: json.files_ingested, chunks: json.chunks_added, at });
    setSessionFiles((p) => p + (json.files_ingested || 0));
    setSessionChunks((p) => p + (json.chunks_added || 0));
  };

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Container>
        <HeaderBar>
          <div>
            <AppTitle>HR Assistant RAG (FAISS)</AppTitle>
            <Subtle>Upload your HR policy PDFs, then ask natural questions. Answers are grounded in your documents.</Subtle>
          </div>
        </HeaderBar>

        <StatsGrid
          health={health}
          sessionFiles={sessionFiles}
          sessionChunks={sessionChunks}
          lastIngest={lastIngest}
        />

        <IngestForm onIngested={handleIngested} />
        <AskPanel />
      </Container>

      <FloatingChatButton onClick={() => setChatOpen((v) => !v)} />
      <ChatWindow open={chatOpen} onClose={() => setChatOpen(false)} />
    </ThemeProvider>
  );
}
