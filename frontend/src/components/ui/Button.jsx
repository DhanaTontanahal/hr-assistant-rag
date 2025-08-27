import styled from "styled-components";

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
export default Button;
