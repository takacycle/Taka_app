import React, { useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../../lib/auth-context";
import { colors } from "../../../lib/theme";


export default function SettingsScreen() {
  const { signOut, deleteAccount } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);

  function confirmDelete() {
    Alert.alert(
      "Delete your account?",
      "This permanently removes your profile and personal data and signs you out. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete account", style: "destructive", onPress: handleDelete },
      ],
    );
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteAccount();
      router.replace("/(auth)/sign-in");
    } catch (err) {
      setIsDeleting(false);
      Alert.alert("Couldn't delete account", err instanceof Error ? err.message : "Please try again.");
    }
  }

  return (
    <View className="flex-1 bg-[#F9FAFB]">
      <View className="flex-row items-center justify-between px-[12px] pt-3 pb-5 bg-white">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="w-8 h-8 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </Pressable>
        <Text className="text-[18px] font-semibold text-[#111827]">Settings</Text>
        <View className="w-8 h-8" />
      </View>

      <View className="px-[12px] py-4 gap-3">
        <Pressable className="bg-white border-radius-16 p-4 items-center" onPress={() => router.push("/(app)/support")}>
          <Text className="text-[14px] font-semibold text-[#111827]">Contact support</Text>
        </Pressable>

        <Pressable className="bg-white border-radius-16 p-4 items-center" onPress={signOut}>
          <Text className="text-[14px] font-semibold text-[#111827]">Sign out</Text>
        </Pressable>

        <Pressable className="bg-white border-radius-16 p-4 items-center" onPress={confirmDelete} disabled={isDeleting}>
          {isDeleting ? <ActivityIndicator color={colors.statusDanger} /> : <Text className="text-[14px] font-semibold text-[#DC2626]">Delete my account</Text>}
        </Pressable>
      </View>
    </View>
  );
}
