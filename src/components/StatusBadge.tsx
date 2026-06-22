import { View, Text } from "react-native";
import type { OrderStatus } from "@/types";

const STYLE_MAP: Record<string, { bg: string; text: string }> = {
  pending: { bg: "bg-card", text: "text-muted" },
  finding_rider: { bg: "bg-amberbg", text: "text-amber" },
  rider_assigned: { bg: "bg-bluebg", text: "text-blue" },
  in_transit: { bg: "bg-bluebg", text: "text-blue" },
  delivered: { bg: "bg-greenbg", text: "text-green" },
  cancelled: { bg: "bg-redbg", text: "text-red" },
  approved: { bg: "bg-greenbg", text: "text-green" },
};

export default function StatusBadge({ status }: { status: OrderStatus | string }) {
  const s = STYLE_MAP[status] ?? { bg: "bg-card", text: "text-muted" };
  const label = status.replace(/_/g, " ");
  return (
    <View className={`${s.bg} rounded-full px-2.5 py-1`}>
      <Text className={`${s.text} text-xs font-semibold capitalize`}>{label}</Text>
    </View>
  );
}
