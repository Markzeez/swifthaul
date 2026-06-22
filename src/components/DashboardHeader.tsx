import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/lib/auth-context";

const ROLE_COLOR: Record<string, string> = {
  admin: "text-purple",
  vendor: "text-blue",
  rider: "text-amber",
  customer: "text-green",
};
const ROLE_BG: Record<string, string> = {
  admin: "bg-purple/15",
  vendor: "bg-bluebg",
  rider: "bg-amberbg",
  customer: "bg-greenbg",
};

export default function DashboardHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user, signOut } = useAuth();
  const role = user?.role ?? "customer";

  async function handleSignOut() {
    await signOut();
    router.replace("/" as never);
  }

  return (
    <View className="pt-14 px-6 pb-4 border-b border-border">
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-text text-lg font-bold">
          Swift<Text className="text-green">Haul</Text>
        </Text>
        <View className="flex-row items-center gap-3">
          <View className={`${ROLE_BG[role]} rounded-full px-2.5 py-1`}>
            <Text className={`${ROLE_COLOR[role]} text-xs font-semibold capitalize`}>{role}</Text>
          </View>
          <Pressable onPress={handleSignOut}>
            <Text className="text-subtle text-xs">Sign out</Text>
          </Pressable>
        </View>
      </View>
      <Text className="text-text text-2xl font-bold mt-3">{title}</Text>
      {subtitle ? <Text className="text-muted text-sm mt-1">{subtitle}</Text> : null}
    </View>
  );
}
