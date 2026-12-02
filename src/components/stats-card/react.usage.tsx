import { StatsCard } from "@krak-stack/registry/stats-card/react";
import { Users } from "lucide-react";

export const UserStats = ({ activeUsers }: { activeUsers: number }) => (
  <StatsCard
    title="Users"
    value={activeUsers}
    description="Active users this month"
    icon={<Users aria-hidden />}
  />
);
