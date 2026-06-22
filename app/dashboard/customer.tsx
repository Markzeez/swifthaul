import { useCallback, useState } from "react";
import { View, Text, ScrollView, RefreshControl, ActivityIndicator } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "@/lib/api-client";
import DashboardHeader from "@/components/DashboardHeader";
import StatusBadge from "@/components/StatusBadge";
import type { Order } from "@/types";

interface VendorOption {
  id: string;
  storeName: string;
  zone: string;
  user?: { name: string };
}

const STEPS: { key: string; label: string }[] = [
  { key: "ordered", label: "Ordered" },
  { key: "rider_assigned", label: "Rider assigned" },
  { key: "in_transit", label: "In transit" },
  { key: "delivered", label: "Delivered" },
];

function stepIndex(status: string) {
  if (status === "pending" || status === "finding_rider") return 0;
  if (status === "rider_assigned") return 1;
  if (status === "in_transit") return 2;
  if (status === "delivered") return 3;
  return 0;
}

export default function CustomerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [vendors, setVendors] = useState<VendorOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const [ordersRes, vendorsRes] = await Promise.all([
      api.orders.list(),
      api.vendors.list(),
    ]);
    if (ordersRes.success && ordersRes.data) setOrders(ordersRes.data as Order[]);
    if (vendorsRes.success && vendorsRes.data) setVendors(vendorsRes.data as VendorOption[]);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color="#3fb950" />
      </View>
    );
  }

  const activeOrder = orders.find((o) => ["pending", "finding_rider", "rider_assigned", "in_transit"].includes(o.status));

  return (
    <View className="flex-1 bg-bg">
      <DashboardHeader title="Customer Portal" subtitle="Track your deliveries and discover nearby vendors" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor="#3fb950" />}
      >
        {/* Active order tracking */}
        {activeOrder ? (
          <View className="bg-surface border border-border rounded-2xl p-5 mb-6">
            <Text className="text-text text-sm font-semibold mb-4">
              Order #{activeOrder.id.slice(-6).toUpperCase()} — live tracking
            </Text>

            {/* Step indicator */}
            <View className="flex-row mb-5">
              {STEPS.map((s, i) => {
                const idx = stepIndex(activeOrder.status);
                const done = i < idx;
                const active = i === idx;
                return (
                  <View key={s.key} className="flex-1 items-center">
                    <View
                      className={`w-6 h-6 rounded-full items-center justify-center ${
                        done ? "bg-green" : active ? "bg-amber" : "bg-card"
                      }`}
                    >
                      <Text className={`text-[10px] font-bold ${done || active ? "text-bg" : "text-subtle"}`}>
                        {done ? "✓" : i + 1}
                      </Text>
                    </View>
                    <Text className="text-muted text-[10px] mt-1.5 text-center">{s.label}</Text>
                  </View>
                );
              })}
            </View>

            <View className="bg-card rounded-xl px-4 py-3.5 gap-2">
              <View className="flex-row justify-between">
                <Text className="text-muted text-xs">Status</Text>
                <StatusBadge status={activeOrder.status} />
              </View>
              <View className="flex-row justify-between">
                <Text className="text-muted text-xs">Distance</Text>
                <Text className="text-text text-xs font-medium">{activeOrder.distance} km</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-muted text-xs">Drop-off</Text>
                <Text className="text-text text-xs font-medium">{activeOrder.dropAddress}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View className="bg-surface border border-border rounded-2xl p-6 mb-6 items-center">
            <Text className="text-muted text-sm">No active deliveries right now</Text>
          </View>
        )}

        {/* Vendors */}
        <Text className="text-text text-base font-semibold mb-4">Vendors near you</Text>
        <View className="bg-surface border border-border rounded-2xl overflow-hidden mb-6">
          {vendors.length === 0 ? (
            <View className="py-10 items-center">
              <Text className="text-muted text-sm">No vendors available in your zone yet</Text>
            </View>
          ) : (
            vendors.map((v, i) => (
              <View
                key={v.id}
                className={`flex-row items-center justify-between px-5 py-4 ${i < vendors.length - 1 ? "border-b border-borderlight" : ""}`}
              >
                <View>
                  <Text className="text-text text-sm font-medium">{v.storeName}</Text>
                  <Text className="text-muted text-xs mt-1">{v.zone}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Order history */}
        <Text className="text-text text-base font-semibold mb-4">Order history</Text>
        <View className="bg-surface border border-border rounded-2xl overflow-hidden">
          {orders.length === 0 ? (
            <View className="py-10 items-center">
              <Text className="text-muted text-sm">No orders yet</Text>
            </View>
          ) : (
            orders.map((o, i) => (
              <View
                key={o.id}
                className={`flex-row items-center justify-between px-5 py-3.5 ${i < orders.length - 1 ? "border-b border-borderlight" : ""}`}
              >
                <View className="flex-1 pr-3">
                  <Text className="text-text text-sm font-medium">#{o.id.slice(-6).toUpperCase()}</Text>
                  <Text className="text-muted text-xs mt-1">{o.pickupAddress} → {o.dropAddress}</Text>
                </View>
                <StatusBadge status={o.status} />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
