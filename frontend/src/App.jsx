import React, { useEffect, useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import theme from "./theme";
import GlobalStyle from "./styles/GlobalStyle";
import { API_BASE } from "./lib/constants";

// EXISTING chat bits (unchanged)
import FloatingChatButton from "./components/chat/ChatFab";
import ChatWindow from "./components/chat/ChatWindow";

// NEW realtime & dashboard components
import EmployeeHeader from "./components/dashboard/EmployeeHeader";
import RealtimeBoard from "./components/dashboard/RealtimeBoard";
import ActionStrip from "./components/dashboard/ActionStrip";

// Simple layout shell
const Container = styled.div`max-width: 1200px; margin: 20px auto 80px; padding: 0 16px;`;

export default function App() {
  // Employee identity (normally from auth/session)
  const [user, setUser] = useState({ id: "u_1001", name: "Aarav Sharma", role: "Software Engineer" });

  // Real-time payloads
  const [feed, setFeed] = useState({
    announcements: [],
    policyUpdates: [],
    holidays: [],
    requests: [],       // user's own requests (leave, reimbursement, WFH)
    approvals: [],      // approvals that the user needs to act on
    leaveBalance: { apl: 14, sl: 8, cl: 6 },
    birthdays: [],
    outages: [],
    lastUpdatedAt: null,
  });

  const [chatOpen, setChatOpen] = useState(false);

  // Hook up real-time stream (SSE). Fallback to demo data if stream not available.
  useEffect(() => {
    let closed = false;
    const source = new EventSource(`${API_BASE}/events/stream?userId=${encodeURIComponent(user.id)}`);

    const onMessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        // Accept messages by type, merge shallowly
        if (msg.type === "snapshot") {
          setFeed((prev) => ({ ...prev, ...msg.payload, lastUpdatedAt: new Date().toISOString() }));
        } else if (msg.type === "patch") {
          setFeed((prev) => ({ ...prev, ...msg.payload, lastUpdatedAt: new Date().toISOString() }));
        }
      } catch {}
    };

    const onError = () => {
      // Fallback demo generator (if backend SSE not up yet)
      if (closed) return;
      source.close();

      // Demo: push a snapshot, then periodic patches
      setFeed((prev) => ({
        ...prev,
        announcements: [
          { id: "a1", title: "Office Deep Clean Friday 6 PM", time: "Today 18:00", severity: "info" },
          { id: "a2", title: "New Health Insurance TPA from Sep 1", time: "Sep 1", severity: "success" },
        ],
        policyUpdates: [{ id: "p1", title: "Remote Work Addendum v1.2", page: 4 }],
        holidays: [{ id: "h1", name: "Ganesh Chaturthi", date: "2025-09-01" }],
        requests: [{ id: "r1", kind: "Reimbursement", status: "Under Review", amount: "₹1,250" }],
        approvals: user.role.includes("Manager")
          ? [{ id: "ap1", kind: "Leave", employee: "Nitya P", dates: "Aug 29–30" }]
          : [],
        birthdays: [{ id: "b1", name: "Rahul S", date: "2025-08-28" }],
        outages: [],
        leaveBalance: { apl: 14, sl: 8, cl: 6 },
        lastUpdatedAt: new Date().toISOString(),
      }));

      const t = setInterval(() => {
        setFeed((prev) => ({
          ...prev,
          announcements: prev.announcements,
          lastUpdatedAt: new Date().toISOString(),
        }));
      }, 10000);
      return () => clearInterval(t);
    };

    source.addEventListener("message", onMessage);
    source.addEventListener("error", onError);

    return () => {
      closed = true;
      try { source.close(); } catch {}
    };
  }, [user.id]);

  // Attendance quick action (optimistic UI)
  const [attendance, setAttendance] = useState({ status: "clocked_out", since: null });
  const toggleClock = async () => {
    const next = attendance.status === "clocked_in" ? "clocked_out" : "clocked_in";
    const since = new Date().toISOString();
    setAttendance({ status: next, since });

    try {
      await fetch(`${API_BASE}/attendance/clock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, action: next }),
      });
    } catch {
      // rollback on failure
      setAttendance((prev) => ({ status: prev.status === "clocked_in" ? "clocked_out" : "clocked_in", since: prev.since }));
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Container>
        <EmployeeHeader user={user} attendance={attendance} onToggleClock={toggleClock} />

        <ActionStrip
          onApplyLeave={() => window.alert("Open: Apply Leave")}
          onRaiseTicket={() => window.alert("Open: Raise Helpdesk Ticket")}
          onViewPayslip={() => window.alert("Open: Payslips")}
          onViewPolicies={() => window.alert("Open: Policies")}
        />

        <RealtimeBoard user={user} feed={feed} />

        <div style={{ textAlign: "right", color: "#64748b", fontSize: 12, marginTop: 8 }}>
          Last updated: {feed.lastUpdatedAt ? new Date(feed.lastUpdatedAt).toLocaleString() : "—"}
        </div>
      </Container>

      <FloatingChatButton onClick={() => setChatOpen((v) => !v)} />
      <ChatWindow open={chatOpen} onClose={() => setChatOpen(false)} />
    </ThemeProvider>
  );
}
