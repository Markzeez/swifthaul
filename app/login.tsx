import { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { api, saveAuth } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import TextField from "@/components/TextField";

export default function Login() {
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError("");
    if (!email || !password) {
      setError("Enter your email and password");
      return;
    }
    setLoading(true);
    const res = await api.auth.login(email, password);
    setLoading(false);

    if (!res.success || !res.data) {
      setError(res.error ?? "Login failed");
      return;
    }

    const { token, user } = res.data;
    await saveAuth(token, user);
    setUser(user as never);
    router.replace(`/dashboard/${user.role}` as never);
  }
 


  
  return (
    <ScrollView className="flex-1 bg-bg" contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
      <View className="px-6">
        <Text className="text-text text-2xl font-bold mb-1.5">Welcome back</Text>
        <Text className="text-muted text-base mb-8">Sign in to your SwiftHaul account</Text>

        {error ? (
          <View className="bg-redbg border border-red rounded-lg px-3 py-3 mb-4">
            <Text className="text-red text-sm">{error}</Text>
          </View>
        ) : null}

        <TextField
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Pressable
          onPress={handleLogin}
          disabled={loading}
          className="bg-greendim border border-greendim rounded-xl py-4 items-center mt-2 active:opacity-80"
          style={{ opacity: loading ? 0.6 : 1 }}
        >
          {loading ? <ActivityIndicator color="#3fb950" /> : <Text className="text-green font-semibold text-base">Sign in</Text>}
        </Pressable>

        <View className="flex-row justify-center mt-6">
          <Text className="text-muted text-sm">No account? </Text>
          <Pressable onPress={() => router.push("/register" as never)}>
            <Text className="text-green text-sm font-semibold">Register</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
