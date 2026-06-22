import { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl, ActivityIndicator } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "@/lib/api-client";
import DashboardHeader from "@/components/DashboardHeader";
import MetricCard from "@/components/MetricCard";
import StatusBadge from "@/components/StatusBadge";
import TextField from "@/components/TextField";
import type { Order, VendorMeResponse, RadiusKm, PackageType } from "@/types";

const PACKAGE_TYPES: { value: PackageType; label: string }[] = [
  { value: "small", label: "Small parcel" },
  { value: "medium", label: "Medium goods" },
  { value: "bulk", label: "Bulk / farm produce" },
  { value: "fragile", label: "Fragile" },
];

const RADIUS_OPTIONS: { value: RadiusKm; label: string }[] = [
  { value: 5, label: "5 km · Express (₦200–350)" },
  { value: 10, label: "10 km · Standard (₦400–600)" },
  { value: 15, label: "15 km · Extended (₦650–900)" },
  { value: 20, label: "20 km · Long haul (₦950–1,400)" },
];

interface CustomerOption {
  id: string;
  user?: { name: string };
}

export default function VendorDashboard() {
  const [meData, setMeData] = useState<VendorMeResponse | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [packageType, setPackageType] = useState<PackageType>("medium");
  const [radiusKm, setRadiusKm] = useState<RadiusKm>(10);
  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");

  const fetchData = useCallback(async () => {
    const [meRes, ordersRes, customersRes] = await Promise.all([
      api.vendors.me(),
      api.orders.list(),
      api.customers.list(),
    ]);
    if (meRes.success && meRes.data) setMeData(meRes.data as VendorMeResponse);
    if (ordersRes.success && ordersRes.data) setOrders(ordersRes.data as Order[]);
    if (customersRes.success && customersRes.data) setCustomers(customersRes.data as CustomerOption[]);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  async function handleCreateOrder() {
    setFormError("");
    if (!customerId || !pickupAddress || !dropAddress) {
      setFormError("Please fill in all fields including selecting a customer");
      return;
    }
    setCreating(true);
    const res = await api.orders.create({ customerId, packageType, radiusKm, pickupAddress, dropAddress });
    setCreating(false);
    if (!res.success) {
      setFormError(res.error ?? "Failed to create order");
      return;
    }
    setShowForm(false);
    setCustomerId(""); setPickupAddress(""); setDropAddress("");
    fetchData();
  }

  async function cancelOrder(id: string) {
    await api.orders.updateStatus(id, "cancelled");
    fetchData();
  }

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color="#3fb950" />
      </View>
    );
  }

  const v = meData?.vendor;
  const stats = meData?.stats;

  return (
    <View className="flex-1 bg-bg">
      <DashboardHeader
        title={v?.storeName ?? "Vendor Dashboard"}
        subtitle={`Zone: ${v?.zone ?? ""} · ${v?.isActive ? "Active" : "Pending approval"}`}
      />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor="#3fb950" />}
      >
        {!v?.isActive && (
          <View className="bg-amberbg border border-amber rounded-xl px-4 py-3.5 mb-5">
            <Text className="text-amber text-sm">
              ⏳ Your vendor account is pending admin approval. You will be able to create orders once approved.
            </Text>
          </View>
        )}

        {/* Stats */}
        <View className="flex-row flex-wrap gap-3 mb-6">
          <MetricCard label="Orders today" value={stats?.todayOrders ?? 0} color="text-blue" />
          <MetricCard label="Active orders" value={stats?.activeOrders ?? 0} color="text-amber" />
          <MetricCard label="Total orders" value={stats?.totalOrders ?? 0} />
          <MetricCard label="Revenue today" value={`₦${(stats?.todayRevenue ?? 0).toLocaleString()}`} color="text-green" />
        </View>

        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-text text-base font-semibold">Orders</Text>
          {v?.isActive && (
            <Pressable
              onPress={() => setShowForm(!showForm)}
              className="bg-greendim border border-greendim rounded-lg px-4 py-2.5 active:opacity-80"
            >
              <Text className="text-green text-xs font-semibold">+ New delivery request</Text>
            </Pressable>
          )}
        </View>

        {/* Create order form */}
        {showForm && (
          <View className="bg-surface border border-border rounded-2xl p-5 mb-5">
            <Text className="text-text text-sm font-semibold mb-4">New delivery request</Text>
            {formError ? (
              <View className="bg-redbg border border-red rounded-lg px-3 py-3 mb-4">
                <Text className="text-red text-sm">{formError}</Text>
              </View>
            ) : null}

            <Text className="text-muted text-xs mb-1.5">Customer</Text>
            <View className="flex-row flex-wrap gap-2 mb-3.5">
              {customers.length === 0 ? (
                <Text className="text-subtle text-xs">No customers registered yet</Text>
              ) : (
                customers.map((c) => (
                  <Pressable
                    key={c.id}
                    onPress={() => setCustomerId(c.id)}
                    className={`px-3 py-2 rounded-lg border ${customerId === c.id ? "bg-greenbg border-green" : "bg-card border-border"}`}
                  >
                    <Text className={`text-xs font-medium ${customerId === c.id ? "text-green" : "text-muted"}`}>
                      {c.user?.name ?? c.id}
                    </Text>
                  </Pressable>
                ))
              )}
            </View>

            <Text className="text-muted text-xs mb-1.5">Package type</Text>
            <View className="flex-row flex-wrap gap-2 mb-3.5">
              {PACKAGE_TYPES.map((p) => (
                <Pressable
                  key={p.value}
                  onPress={() => setPackageType(p.value)}
                  className={`px-3 py-2 rounded-lg border ${packageType === p.value ? "bg-greenbg border-green" : "bg-card border-border"}`}
                >
                  <Text className={`text-xs font-medium ${packageType === p.value ? "text-green" : "text-muted"}`}>{p.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text className="text-muted text-xs mb-1.5">Delivery radius</Text>
            <View className="gap-2 mb-3.5">
              {RADIUS_OPTIONS.map((r) => (
                <Pressable
                  key={r.value}
                  onPress={() => setRadiusKm(r.value)}
                  className={`px-3.5 py-2.5 rounded-lg border ${radiusKm === r.value ? "bg-greenbg border-green" : "bg-card border-border"}`}
                >
                  <Text className={`text-xs font-medium ${radiusKm === r.value ? "text-green" : "text-muted"}`}>{r.label}</Text>
                </Pressable>
              ))}
            </View>

            <TextField placeholder="Pickup address" value={pickupAddress} onChangeText={setPickupAddress} />
            <TextField placeholder="Drop-off address / landmark" value={dropAddress} onChangeText={setDropAddress} />

            <View className="flex-row gap-2.5 mt-1">
              <Pressable onPress={() => setShowForm(false)} className="border border-border rounded-lg px-5 py-3 active:opacity-80">
                <Text className="text-muted text-xs">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleCreateOrder}
                disabled={creating}
                className="flex-1 bg-greendim border border-greendim rounded-lg py-3 items-center active:opacity-80"
                style={{ opacity: creating ? 0.6 : 1 }}
              >
                {creating ? <ActivityIndicator color="#3fb950" size="small" /> : <Text className="text-green text-xs font-semibold">Submit delivery request</Text>}
              </Pressable>
            </View>
          </View>
        )}

        {/* Orders list */}
        <View className="bg-surface border border-border rounded-2xl overflow-hidden">
          {orders.length === 0 ? (
            <View className="py-10 items-center">
              <Text className="text-muted text-sm">No orders yet. Create your first delivery request.</Text>
            </View>
          ) : (
            orders.map((order, i) => (
              <View
                key={order.id}
                className={`flex-row items-center justify-between px-5 py-3.5 ${i < orders.length - 1 ? "border-b border-borderlight" : ""}`}
              >
                <View className="flex-1 pr-3">
                  <Text className="text-text text-sm font-medium">Order #{order.id.slice(-6).toUpperCase()}</Text>
                  <Text className="text-muted text-xs mt-1">
                    {order.pickupAddress} → {order.dropAddress}
                  </Text>
                  <Text className="text-subtle text-xs mt-0.5">{order.radiusKm}km · ₦{order.deliveryFee}</Text>
                </View>
                <View className="items-end gap-1.5">
                  <StatusBadge status={order.status} />
                  {["pending", "finding_rider"].includes(order.status) && (
                    <Pressable onPress={() => cancelOrder(order.id)}>
                      <Text className="text-red text-xs">Cancel</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
