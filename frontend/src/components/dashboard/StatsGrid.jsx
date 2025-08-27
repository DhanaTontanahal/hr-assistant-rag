import styled from "styled-components";

const Grid = styled.div`
  display: grid; grid-template-columns: repeat(12, 1fr);
  gap: 16px; margin: 12px 0 22px;
  @media (max-width: 940px) { grid-template-columns: repeat(6, 1fr); }
  @media (max-width: 640px) { grid-template-columns: repeat(2, 1fr); }
`;

const StatCard = styled.section`
  grid-column: span 3;
  background: ${({ theme }) => theme.colors.cardBg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  padding: 14px 16px; min-height: 92px;
  display: flex; flex-direction: column; justify-content: center;
  @media (max-width: 940px) { grid-column: span 3; }
  @media (max-width: 640px) { grid-column: span 2; }
`;

const StatLabel = styled.div`
  font-size: 12px; color: ${({ theme }) => theme.colors.subtext}; margin-bottom: 4px;
`;
const StatValue = styled.div` font-weight: 700; font-size: 20px; `;
const HealthDot = styled.span`
  display: inline-block; width: 10px; height: 10px; border-radius: 50%;
  background: ${({ status, theme }) =>
    status === "OK" ? theme.colors.success :
    status === "Degraded" ? theme.colors.warn :
    theme.colors.danger};
  margin-right: 8px;
`;

export default function StatsGrid({ health, sessionFiles, sessionChunks, lastIngest }) {
  return (
    <Grid>
      <StatCard>
        <StatLabel>API Health</StatLabel>
        <StatValue><HealthDot status={health} />{health || "—"}</StatValue>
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
        <StatValue>
          {lastIngest ? `${lastIngest.files} files / ${lastIngest.chunks} chunks` : "—"}
        </StatValue>
        <StatLabel>{lastIngest?.at || "—"}</StatLabel>
      </StatCard>
    </Grid>
  );
}
