import styled from "styled-components";

const ChatFab = styled.button`
  position: fixed; right: 22px; bottom: 22px; z-index: 50;
  width: 62px; height: 62px; border-radius: 50%;
  background: ${({ theme }) => theme.colors.accent}; color: #fff;
  border: none; cursor: pointer; box-shadow: ${({ theme }) => theme.shadow.lg};
  display: grid; place-items: center; transition: transform .05s ease, background .2s ease;
  &:hover { background: ${({ theme }) => theme.colors.accentHover}; }
  &:active { transform: translateY(1px); }
`;

export default function FloatingChatButton({ onClick }) {
  return (
    <ChatFab onClick={onClick} aria-label="Open HR Assistant chat">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.5-3.5A8 8 0 1 1 21 12Z"
          stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="9" cy="12" r="1.1" fill="#fff"/>
        <circle cx="13" cy="12" r="1.1" fill="#fff"/>
        <circle cx="17" cy="12" r="1.1" fill="#fff"/>
      </svg>
    </ChatFab>
  );
}
