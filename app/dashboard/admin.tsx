import { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl, ActivityIndicator } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "@/lib/api-client";
import DashboardHeader from "@/components/DashboardHeader";
import MetricCard from "@/components/MetricCard";
import StatusBadge from "@/components/StatusBadge";
import type { AdminStats } from "@/types";

export default function AdminDashboard() {
  const [data, setData] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    const res = await api.admin.stats();
    if (res.success && res.data) setData(res.data as AdminStats);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [fetchStats])
  );

  async function handleApprove(userId: string) {
    await api.admin.approve(userId);
    fetchStats();
  }

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color="#3fb950" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg">
      <DashboardHeader title="Admin Dashboard" subtitle="Platform overview — SwiftHaul" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchStats(); }} tintColor="#3fb950" />}
      >
        {/* Metrics grid */}
        <View className="flex-row flex-wrap gap-3 mb-6">
          <MetricCard label="Vendors" value={data?.totalVendors ?? 0} color="text-blue" />
          <MetricCard label="Customers" value={data?.totalCustomers ?? 0} color="text-green" />
          <MetricCard label="Riders" value={data?.totalRiders ?? 0} color="text-amber" />
          <MetricCard label="Total orders" value={data?.totalOrders ?? 0} color="text-purple" />
          <MetricCard label="Today's orders" value={data?.todayOrders ?? 0} color="text-green" />
          <MetricCard label="Delivered today" value={data?.deliveredToday ?? 0} color="text-green" />
          <MetricCard label="Revenue today (₦)" value={(data?.revenueToday ?? 0).toLocaleString()} color="text-amber" />
          <MetricCard
            label="Pending approvals"
            value={data?.pendingApprovals ?? 0}
            color={(data?.pendingApprovals ?? 0) > 0 ? "text-red" : "text-muted"}
          />
        </View>

        {/* Orders by zone */}
        <View className="bg-surface border border-border rounded-2xl p-5 mb-5">
          <Text className="text-muted text-sm font-semibold mb-4">Deliveries by zone</Text>
          {data?.ordersByZone.map((z) => {
            const max = Math.max(...(data?.ordersByZone.map((x) => x.count) ?? [1]), 1);
            const pct = Math.max((z.count / max) * 100, 4);
            return (
              <View key={z.zone} className="flex-row items-center mb-3">
                <Text className="text-muted text-xs w-20">{z.zone}</Text>
                <View className="flex-1 h-1.5 bg-card rounded-full overflow-hidden mx-3">
                  <View className="h-full bg-green rounded-full" style={{ width: `${pct}%` }} />
                </View>
                <Text className="text-text text-xs font-semibold w-6 text-right">{z.count}</Text>
              </View>
            );
          })}
        </View>

        {/* Recent sign-ups */}
        <View className="bg-surface border border-border rounded-2xl p-5 mb-5">
          <Text className="text-muted text-sm font-semibold mb-4">Recent sign-ups</Text>
          {data?.recentUsers.map((u, i) => (
            <View
              key={u.id}
              className={`flex-row items-center justify-between py-2.5 ${i < (data.recentUsers.length - 1) ? "border-b border-borderlight" : ""}`}
            >
              <View className="flex-1 pr-3">
                <Text className="text-text text-sm font-medium">{u.name}</Text>
                <Text className="text-muted text-xs mt-0.5">{u.email} · {u.role}</Text>
              </View>
              <StatusBadge status={u.isApproved ? "approved" : "pending"} />
            </View>
          ))}
        </View>

        {/* Pending approvals */}
        {(data?.pendingUsers.length ?? 0) > 0 && (
          <View className="bg-surface border border-border rounded-2xl p-5">
            <Text className="text-muted text-sm font-semibold mb-4">
              Pending approvals ({data?.pendingUsers.length})
            </Text>
            {data?.pendingUsers.map((u, i) => (
              <View
                key={u.id}
                className={`flex-row items-center justify-between py-3 ${i < (data.pendingUsers.length - 1) ? "border-b border-borderlight" : ""}`}
              >
                <View className="flex-1 pr-3">
                  <Text className="text-text text-sm font-medium">{u.name}</Text>
                  <Text className="text-muted text-xs mt-0.5 capitalize">{u.email} · {u.role}</Text>
                </View>
                <Pressable
                  onPress={() => handleApprove(u.id)}
                  className="bg-greenbg border border-greendim rounded-lg px-4 py-2 active:opacity-80"
                >
                  <Text className="text-green text-xs font-semibold">Approve</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
