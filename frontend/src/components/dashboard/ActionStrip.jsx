import styled from "styled-components";

const Bar = styled.div`
  display: grid; grid-template-columns: repeat(12, 1fr); gap: 12px; margin: 8px 0 16px;
  @media (max-width: 900px){ grid-template-columns: repeat(6, 1fr); }
  @media (max-width: 640px){ grid-template-columns: repeat(2, 1fr); }
`;
const Action = styled.button`
  grid-column: span 3;
  display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 12px 10px; border-radius: 12px; cursor: pointer; border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.cardBg}; box-shadow: ${({ theme }) => theme.shadow.sm};
  font-weight: 700; color: ${({ theme }) => theme.colors.accent};
  @media (max-width: 900px){ grid-column: span 3; } @media (max-width: 640px){ grid-column: span 2; }
`;
const Icon = ({ children }) => <span style={{ display: "inline-flex" }}>{children}</span>;

export default function ActionStrip({ onApplyLeave, onRaiseTicket, onViewPayslip, onViewPolicies }) {
  return (
    <Bar>
      <Action onClick={onApplyLeave}><Icon>🗓️</Icon>Apply Leave</Action>
      <Action onClick={onRaiseTicket}><Icon>🎫</Icon>Raise Ticket</Action>
      <Action onClick={onViewPayslip}><Icon>💳</Icon>View Payslip</Action>
      <Action onClick={onViewPolicies}><Icon>📚</Icon>Policies</Action>
    </Bar>
  );
}
