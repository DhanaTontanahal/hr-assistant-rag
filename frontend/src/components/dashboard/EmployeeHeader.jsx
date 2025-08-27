import styled from "styled-components";

const Wrap = styled.header`
  display: flex; align-items: center; justify-content: space-between;
  margin: 8px 0 16px;
`;

const Left = styled.div``;

const Greeting = styled.h1`
  margin: 0 0 6px;
  font-size: clamp(22px, 2.2vw, 28px);
  color: ${({ theme }) => theme.colors.accent};
`;

const Sub = styled.p`
  margin: 0; color: ${({ theme }) => theme.colors.subtext}; font-size: 14px;
`;

const Right = styled.div`
  display: flex; align-items: center; gap: 14px;
`;

const ClockCard = styled.div`
  display: flex; align-items: center; gap: 12px;
  background: ${({ theme }) => theme.colors.cardBg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px; padding: 10px 14px; box-shadow: ${({ theme }) => theme.shadow.sm};
`;

const ClockBtn = styled.button`
  border: none; padding: 10px 14px; border-radius: 10px; cursor: pointer;
  color: #fff; background: ${({ on, theme }) => on ? theme.colors.danger : theme.colors.success};
  font-weight: 700; box-shadow: ${({ theme }) => theme.shadow.sm};
`;

const Avatar = styled.div`
  width: 44px; height: 44px; border-radius: 50%;
  background: linear-gradient(135deg, #a7c5ff, #d7e3ff);
  display: grid; place-items: center; font-weight: 700; color: #1f2a44;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

export default function EmployeeHeader({ user, attendance, onToggleClock }) {
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const initials = user?.name?.split(" ").map(s => s[0]).slice(0,2).join("").toUpperCase();

  return (
    <Wrap>
      <Left>
        <Greeting>{hello}, {user.name}</Greeting>
        <Sub>{user.role} • {new Date().toLocaleString()}</Sub>
      </Left>

      <Right>
        <ClockCard>
          <div>
            <div style={{ fontSize: 12, color: "#64748b" }}>Attendance</div>
            <div style={{ fontWeight: 700 }}>
              {attendance.status === "clocked_in" ? "Clocked in" : "Clocked out"}
            </div>
          </div>
          <ClockBtn on={attendance.status === "clocked_in"} onClick={onToggleClock}>
            {attendance.status === "clocked_in" ? "Clock Out" : "Clock In"}
          </ClockBtn>
        </ClockCard>

        <Avatar title={user.name}>{initials}</Avatar>
      </Right>
    </Wrap>
  );
}
