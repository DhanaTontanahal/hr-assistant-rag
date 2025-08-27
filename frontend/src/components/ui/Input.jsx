import styled from "styled-components";

const Input = styled.input`
  flex: 1 1 520px; min-width: 220px;
  padding: 12px 14px; border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}; background: #fff; outline: none;
  transition: box-shadow .15s ease, border-color .15s ease;
  &:focus { border-color: ${({ theme }) => theme.colors.accent}; box-shadow: 0 0 0 4px rgba(29,53,87,.12); }
`;
export default Input;
