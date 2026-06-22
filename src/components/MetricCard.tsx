import { View, Text } from "react-native";

interface MetricCardProps {
  label: string;
  value: string | number;
  color?: string; // tailwind text color class e.g. "text-green"
}

export default function MetricCard({ label, value, color = "text-text" }: MetricCardProps) {
  return (
    <View className="bg-surface border border-border rounded-xl px-4 py-4 flex-1 min-w-[140px]">
      <Text className="text-muted text-xs mb-2">{label}</Text>
      <Text className={`${color} text-2xl font-bold`}>{value}</Text>
    </View>
  );
}
