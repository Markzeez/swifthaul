import { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl, ActivityIndicator } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "@/lib/api-client";
import DashboardHeader from "@/components/DashboardHeader";
import MetricCard from "@/components/MetricCard";
import StatusBadge from "@/components/StatusBadge";
import type { Order, Rider } from "@/types";

export default function RiderDashboard() {
  const [rider, setRider] = useState<Rider | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toggling, setToggling] = useState(false);

  const fetchData = useCallback(async () => {
    const [riderRes, ordersRes] = await Promise.all([
      api.riders.me(),
      api.orders.list(),
    ]);
    if (riderRes.success && riderRes.data) setRider(riderRes.data as Rider);
    if (ordersRes.success && ordersRes.data) setOrders(ordersRes.data as Order[]);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  async function toggleAvailability() {
    if (!rider) return;
    setToggling(true);
    await api.riders.updateAvailability(!rider.isAvailable);
    await fetchData();
    setToggling(false);
  }

  async function updateOrderStatus(id: string, status: string) {
    await api.orders.updateStatus(id, status);
    fetchData();
  }

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color="#3fb950" />
      </View>
    );
  }

  const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString());
  const activeOrder = orders.find((o) => ["rider_assigned", "in_transit"].includes(o.status));
  const todayEarnings = todayOrders.filter((o) => o.status === "delivered").reduce((s, o) => s + o.deliveryFee * 0.8, 0);

  return (
    <View className="flex-1 bg-bg">
      <DashboardHeader
        title="Rider Dashboard"
        subtitle={`Zone: ${rider?.zone ?? ""} · ${rider?.vehicleType ?? ""} · ${rider?.vehicleReg ?? ""}`}
      />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor="#3fb950" />}
      >
        {/* Availability toggle */}
        <View className="flex-row items-center justify-between bg-surface border border-border rounded-2xl px-5 py-4 mb-6">
          <View className="flex-1 pr-3">
            <Text className="text-text text-sm font-semibold">Availability</Text>
            <Text className="text-muted text-xs mt-1">
              {rider?.isAvailable ? "You are online and receiving orders" : "You are offline"}
            </Text>
          </View>
          <Pressable
            onPress={toggleAvailability}
            disabled={toggling}
            className={`rounded-full px-5 py-2.5 ${rider?.isAvailable ? "bg-greendim" : "bg-card"}`}
            style={{ opacity: toggling ? 0.6 : 1 }}
          >
            <Text className={`text-sm font-semibold ${rider?.isAvailable ? "text-green" : "text-muted"}`}>
              {rider?.isAvailable ? "Go offline" : "Go online"}
            </Text>
          </Pressable>
        </View>

        {/* Stats */}
        <View className="flex-row flex-wrap gap-3 mb-6">
          <MetricCard label="Today's trips" value={todayOrders.filter((o) => o.status === "delivered").length} color="text-green" />
          <MetricCard label="Total trips" value={rider?.totalTrips ?? 0} />
          <MetricCard label="Today's earnings" value={`₦${Math.round(todayEarnings).toLocaleString()}`} color="text-amber" />
          <MetricCard label="Rating" value={`${rider?.rating?.toFixed(1) ?? "5.0"} ★`} color="text-amber" />
        </View>

        {/* Active delivery */}
        {activeOrder && (
          <View className="bg-greenbg border border-greendim rounded-2xl p-5 mb-6">
            <Text className="text-green text-xs font-bold uppercase tracking-wide mb-3">Active delivery</Text>
            <View className="flex-row flex-wrap gap-y-3 mb-4">
              {[
                { label: "Order", value: `#${activeOrder.id.slice(-6).toUpperCase()}` },
                { label: "Distance", value: `${activeOrder.distance} km` },
                { label: "Pickup", value: activeOrder.pickupAddress },
                { label: "Drop-off", value: activeOrder.dropAddress },
                { label: "Package", value: activeOrder.packageType },
                { label: "Payout", value: `₦${Math.round(activeOrder.deliveryFee * 0.8).toLocaleString()}` },
              ].map((f) => (
                <View key={f.label} className="w-1/2">
                  <Text className="text-muted text-[11px] mb-0.5">{f.label}</Text>
                  <Text className="text-text text-sm font-medium capitalize">{f.value}</Text>
                </View>
              ))}
            </View>
            {activeOrder.status === "rider_assigned" && (
              <Pressable
                onPress={() => updateOrderStatus(activeOrder.id, "in_transit")}
                className="bg-bluebg border border-blue rounded-lg py-3 items-center active:opacity-80"
              >
                <Text className="text-blue text-sm font-semibold">Mark as picked up</Text>
              </Pressable>
            )}
            {activeOrder.status === "in_transit" && (
              <Pressable
                onPress={() => updateOrderStatus(activeOrder.id, "delivered")}
                className="bg-greendim rounded-lg py-3 items-center active:opacity-80"
              >
                <Text className="text-green text-sm font-semibold">Mark as delivered ✓</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Order history */}
        <Text className="text-text text-base font-semibold mb-4">Order history</Text>
        <View className="bg-surface border border-border rounded-2xl overflow-hidden mb-6">
          {orders.length === 0 ? (
            <View className="py-10 items-center">
              <Text className="text-muted text-sm">No orders yet. Go online to start receiving deliveries.</Text>
            </View>
          ) : (
            orders.slice(0, 20).map((o, i) => (
              <View
                key={o.id}
                className={`flex-row items-center justify-between px-5 py-3 ${i < orders.length - 1 ? "border-b border-borderlight" : ""}`}
              >
                <View className="flex-1 pr-3">
                  <Text className="text-text text-xs font-medium">
                    #{o.id.slice(-6).toUpperCase()} · {o.pickupAddress} → {o.dropAddress}
                  </Text>
                  <Text className="text-muted text-xs mt-1">{o.radiusKm}km · ₦{Math.round(o.deliveryFee * 0.8)} payout</Text>
                </View>
                <StatusBadge status={o.status} />
              </View>
            ))
          )}
        </View>

        {/* Vehicle & equipment */}
        <View className="bg-surface border border-border rounded-2xl p-5">
          <Text className="text-muted text-sm font-semibold mb-4">Vehicle & equipment</Text>
          {[
            { icon: "🏍️", label: rider?.vehicleType ?? "vehicle", sub: `Reg: ${rider?.vehicleReg ?? "—"}`, status: "roadworthy" },
            { icon: "🎒", label: "Delivery bag", sub: "Issued by SwiftHaul", status: "good" },
            { icon: "⛽", label: "Fuel subsidy", sub: `₦3,000 weekly · ${rider?.zone ?? ""}`, status: "active" },
          ].map((item, i) => (
            <View key={item.label} className={`flex-row items-center justify-between py-3 ${i < 2 ? "border-b border-borderlight" : ""}`}>
              <View className="flex-row items-center gap-3 flex-1">
                <Text className="text-xl">{item.icon}</Text>
                <View className="flex-1">
                  <Text className="text-text text-sm font-medium capitalize">{item.label}</Text>
                  <Text className="text-muted text-xs mt-0.5">{item.sub}</Text>
                </View>
              </View>
              <View className="bg-greenbg rounded-full px-2.5 py-1">
                <Text className="text-green text-[11px] font-semibold capitalize">{item.status}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
