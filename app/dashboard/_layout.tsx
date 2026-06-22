import { useEffect } from "react";
import { Slot, router } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { useAuth } from "@/lib/auth-context";

export default function DashboardLayout() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login" as never);
    }
  }, [loading, user]);

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color="#3fb950" />
      </View>
    );
  }

  return <Slot />;
}
