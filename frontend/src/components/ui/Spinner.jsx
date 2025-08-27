import styled from "styled-components";

const Spinner = styled.span`
  display: inline-block; width: 16px; height: 16px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,.35); border-top-color: #fff;
  animation: spin .7s linear infinite;
  @keyframes spin { to { transform: rotate(360deg); } }
`;
export default Spinner;
