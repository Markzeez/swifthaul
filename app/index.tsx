import { View, Text, Pressable, ScrollView } from "react-native";
import { router } from "expo-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";

const FEATURES = [
  { icon: "🏪", title: "Vendor accounts", desc: "Register your store, manage orders and track revenue" },
  { icon: "🏍️", title: "Rider network", desc: "Join the fleet, accept deliveries, earn daily income" },
  { icon: "📦", title: "Radius matching", desc: "Orders matched to riders within 5, 10, 15 or 20km" },
  { icon: "📍", title: "5 zones covered", desc: "Abeokuta, Ijebu Ode, Lagos, Ibadan, Remo" },
];

export default function Landing() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace(`/dashboard/${user.role}` as never);
    }
  }, [loading, user]);

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerStyle={{ flexGrow: 1 }}>
      {/* Nav */}
      <View className="flex-row items-center justify-between px-6 pt-14 pb-4">
        <Text className="text-text text-xl font-bold">
          Swift<Text className="text-green">Haul</Text>
        </Text>
        <Pressable onPress={() => router.push("/login" as never)}>
          <Text className="text-muted text-sm">Sign in</Text>
        </Pressable>
      </View>

      {/* Hero */}
      <View className="px-6 pt-8 pb-6 items-center">
        <View className="bg-greenbg border border-greendim rounded-full px-3 py-1.5 mb-5">
          <Text className="text-green text-xs font-semibold tracking-wide">OGUN · LAGOS · IBADAN</Text>
        </View>
        <Text className="text-text text-4xl font-bold text-center leading-tight mb-4">
          Hyperlocal delivery for Southwest Nigeria
        </Text>
        <Text className="text-muted text-base text-center leading-relaxed mb-8">
          Connecting vendors, riders and customers across Abeokuta, Remo, Ijebu Ode, Lagos and Ibadan.
        </Text>

        <View className="w-full gap-3">
          <Pressable
            onPress={() => router.push({ pathname: "/register", params: { role: "vendor" } } as never)}
            className="bg-greendim border border-greendim rounded-xl py-4 items-center active:opacity-80"
          >
            <Text className="text-green font-semibold text-base">Register as Vendor</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: "/register", params: { role: "rider" } } as never)}
            className="bg-surface border border-border rounded-xl py-4 items-center active:opacity-80"
          >
            <Text className="text-text font-medium text-base">Become a Rider</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: "/register", params: { role: "customer" } } as never)}
            className="border border-border rounded-xl py-4 items-center active:opacity-80"
          >
            <Text className="text-muted text-base">I need delivery</Text>
          </Pressable>
        </View>
      </View>

      {/* Features */}
      <View className="px-6 pb-12 gap-3">
        {FEATURES.map((f) => (
          <View key={f.title} className="bg-surface border border-border rounded-2xl px-5 py-5">
            <Text className="text-2xl mb-2">{f.icon}</Text>
            <Text className="text-text font-semibold mb-1.5">{f.title}</Text>
            <Text className="text-muted text-sm leading-relaxed">{f.desc}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
