import styled from "styled-components";

const Grid = styled.div`
  display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px;
  @media (max-width: 1100px){ grid-template-columns: repeat(12, 1fr); }
  @media (max-width: 900px){ grid-template-columns: repeat(6, 1fr); }
  @media (max-width: 640px){ grid-template-columns: repeat(2, 1fr); }
`;

const Card = styled.section`
  grid-column: span ${({ span }) => span || 4};
  background: ${({ theme }) => theme.colors.cardBg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px; padding: 14px; box-shadow: ${({ theme }) => theme.shadow.sm};
  @media (max-width: 900px){ grid-column: span ${({ spanSm }) => spanSm || 6}; }
  @media (max-width: 640px){ grid-column: span 2; }
`;

const Head = styled.div`display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;`;
const Title = styled.h3`margin:0; font-size:16px;`;
const Small = styled.span`font-size:12px; color:${({ theme }) => theme.colors.subtext};`;

const List = styled.ul`
  margin: 6px 0 0; padding-left: 16px; font-size: 14px;
  li { margin: 6px 0; }
`;

const Badge = styled.span`
  display:inline-block; font-size: 11px; padding: 2px 8px; border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border}; background: ${({ theme }) => theme.colors.muted};
  color: ${({ theme }) => theme.colors.subtext};
`;

export default function RealtimeBoard({ user, feed }) {
  const { announcements, policyUpdates, holidays, requests, approvals, leaveBalance, birthdays } = feed;

  return (
    <Grid>
      {/* Leave balance */}
      <Card span={4} spanSm={3}>
        <Head>
          <Title>My Leave Balance</Title>
          <Small>Live</Small>
        </Head>
        <List>
          <li>Annual Paid Leave (APL): <b>{leaveBalance.apl}</b> days</li>
          <li>Sick Leave (SL): <b>{leaveBalance.sl}</b> days</li>
          <li>Casual Leave (CL): <b>{leaveBalance.cl}</b> days</li>
        </List>
      </Card>

      {/* Upcoming Holidays */}
      <Card span={4} spanSm={3}>
        <Head>
          <Title>Upcoming Holidays</Title>
          <Small>{holidays.length} listed</Small>
        </Head>
        <List>
          {holidays.length ? holidays.map(h => (
            <li key={h.id}><b>{h.name}</b> — {new Date(h.date).toLocaleDateString()}</li>
          )) : <Small>None announced</Small>}
        </List>
      </Card>

      {/* Announcements */}
      <Card span={4} spanSm={6}>
        <Head>
          <Title>Announcements</Title>
          <Small>{announcements.length} active</Small>
        </Head>
        <List>
          {announcements.length ? announcements.map(a => (
            <li key={a.id}>
              {a.title} {a.severity && <Badge>{a.severity}</Badge>} <Small>• {a.time}</Small>
            </li>
          )) : <Small>No announcements</Small>}
        </List>
      </Card>

      {/* My Requests */}
      <Card span={6} spanSm={6}>
        <Head>
          <Title>My Requests</Title>
          <Small>{requests.length} open</Small>
        </Head>
        <List>
          {requests.length ? requests.map(r => (
            <li key={r.id}>
              {r.kind} — <b>{r.status}</b> {r.amount ? <Small>• {r.amount}</Small> : null}
            </li>
          )) : <Small>No open requests</Small>}
        </List>
      </Card>

      {/* Approvals (if any) */}
      <Card span={6} spanSm={6}>
        <Head>
          <Title>Approvals</Title>
          <Small>{approvals.length} pending</Small>
        </Head>
        <List>
          {approvals.length ? approvals.map(ap => (
            <li key={ap.id}>
              {ap.kind} • <b>{ap.employee || user.name}</b> <Small>{ap.dates || ""}</Small>
            </li>
          )) : <Small>Nothing pending</Small>}
        </List>
      </Card>

      {/* Policy Updates */}
      <Card span={6} spanSm={6}>
        <Head>
          <Title>Policy Updates</Title>
          <Small>{policyUpdates.length} new</Small>
        </Head>
        <List>
          {policyUpdates.length ? policyUpdates.map(p => (
            <li key={p.id}>{p.title} {p.page ? <Small>• p.{p.page}</Small> : null}</li>
          )) : <Small>No new updates</Small>}
        </List>
      </Card>

      {/* Birthdays & Anniversaries */}
      <Card span={6} spanSm={6}>
        <Head>
          <Title>Birthdays & Anniversaries</Title>
          <Small>{birthdays.length} upcoming</Small>
        </Head>
        <List>
          {birthdays.length ? birthdays.map(b => (
            <li key={b.id}><b>{b.name}</b> — {new Date(b.date).toLocaleDateString()}</li>
          )) : <Small>No events this week</Small>}
        </List>
      </Card>
    </Grid>
  );
}
