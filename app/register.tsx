import { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { api, saveAuth } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import TextField from "@/components/TextField";
import { ZONES, type UserRole, type Zone, type VehicleType } from "@/types";

const ROLES: UserRole[] = ["customer", "vendor", "rider"];
const VEHICLES: VehicleType[] = ["motorcycle", "bicycle", "van"];

export default function Register() {
  const params = useLocalSearchParams<{ role?: string }>();
  const { setUser } = useAuth();

  const [role, setRole] = useState<UserRole>((params.role as UserRole) ?? "customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [storeName, setStoreName] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState<Zone>("Abeokuta");
  const [vehicleType, setVehicleType] = useState<VehicleType>("motorcycle");
  const [vehicleReg, setVehicleReg] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setError("");
    if (!name || !email || !phone || !password) {
      setError("Please fill in all required fields");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    const payload: Record<string, unknown> = {
      name, email, phone, password, role, zone, address,
      latitude: 7.1475, longitude: 3.3619,
    };
    if (role === "vendor") payload.storeName = storeName || name;
    if (role === "rider") {
      payload.vehicleType = vehicleType;
      payload.vehicleReg = vehicleReg;
    }

    setLoading(true);
    const res = await api.auth.register(payload);
    setLoading(false);

    if (!res.success || !res.data) {
      setError(res.error ?? "Registration failed");
      return;
    }

    const { token, user } = res.data;
    await saveAuth(token, user);
    setUser(user as never);
    router.replace(`/dashboard/${user.role}` as never);
  }

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerStyle={{ paddingVertical: 60 }}>
      <View className="px-6">
        <Text className="text-text text-2xl font-bold mb-1.5">Create account</Text>
        <Text className="text-muted text-base mb-6">Join the SwiftHaul network</Text>

        {/* Role selector */}
        <View className="flex-row gap-2 mb-6">
          {ROLES.map((r) => (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              className={`flex-1 py-2.5 rounded-lg border items-center ${
                role === r ? "bg-greenbg border-green" : "bg-surface border-border"
              }`}
            >
              <Text className={`text-xs font-medium capitalize ${role === r ? "text-green" : "text-muted"}`}>
                {r}
              </Text>
            </Pressable>
          ))}
        </View>

        {error ? (
          <View className="bg-redbg border border-red rounded-lg px-3 py-3 mb-4">
            <Text className="text-red text-sm">{error}</Text>
          </View>
        ) : null}

        <TextField placeholder="Full name" value={name} onChangeText={setName} />
        <TextField placeholder="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextField placeholder="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <TextField placeholder="Password (min 6 chars)" value={password} onChangeText={setPassword} secureTextEntry />

        {role === "vendor" && (
          <TextField placeholder="Store / business name" value={storeName} onChangeText={setStoreName} />
        )}

        <TextField placeholder="Address / area" value={address} onChangeText={setAddress} />

        {/* Zone picker */}
        <Text className="text-muted text-xs mb-1.5">Zone</Text>
        <View className="flex-row flex-wrap gap-2 mb-3.5">
          {ZONES.map((z) => (
            <Pressable
              key={z}
              onPress={() => setZone(z)}
              className={`px-3.5 py-2 rounded-lg border ${
                zone === z ? "bg-greenbg border-green" : "bg-surface border-border"
              }`}
            >
              <Text className={`text-xs font-medium ${zone === z ? "text-green" : "text-muted"}`}>{z}</Text>
            </Pressable>
          ))}
        </View>

        {role === "rider" && (
          <>
            <Text className="text-muted text-xs mb-1.5">Vehicle type</Text>
            <View className="flex-row gap-2 mb-3.5">
              {VEHICLES.map((v) => (
                <Pressable
                  key={v}
                  onPress={() => setVehicleType(v)}
                  className={`flex-1 py-2.5 rounded-lg border items-center ${
                    vehicleType === v ? "bg-greenbg border-green" : "bg-surface border-border"
                  }`}
                >
                  <Text className={`text-xs font-medium capitalize ${vehicleType === v ? "text-green" : "text-muted"}`}>{v}</Text>
                </Pressable>
              ))}
            </View>
            <TextField placeholder="Vehicle registration e.g. OG-423-KA" value={vehicleReg} onChangeText={setVehicleReg} />
          </>
        )}

        <Pressable
          onPress={handleRegister}
          disabled={loading}
          className="bg-greendim border border-greendim rounded-xl py-4 items-center mt-3 active:opacity-80"
          style={{ opacity: loading ? 0.6 : 1 }}
        >
          {loading ? <ActivityIndicator color="#3fb950" /> : <Text className="text-green font-semibold text-base">Create account</Text>}
        </Pressable>

        <View className="flex-row justify-center mt-6">
          <Text className="text-muted text-sm">Have an account? </Text>
          <Pressable onPress={() => router.push("/login" as never)}>
            <Text className="text-green text-sm font-semibold">Sign in</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
