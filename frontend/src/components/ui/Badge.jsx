import styled from "styled-components";

const Badge = styled.code`
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 10px; border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.muted};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 12px; color: ${({ theme }) => theme.colors.subtext};
`;
export default Badge;
