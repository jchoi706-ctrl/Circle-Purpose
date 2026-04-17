import { Redirect } from "expo-router";
import React from "react";
import { useApp } from "@/contexts/AppContext";

export default function IndexScreen() {
  const { isOnboarded } = useApp();

  if (isOnboarded) {
    return <Redirect href="/(tabs)" />;
  }
  return <Redirect href="/onboarding" />;
}
