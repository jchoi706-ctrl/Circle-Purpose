import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { CircleCard } from "@/components/CircleCard";
import { HelpButton } from "@/components/HelpButton";
import { TabTooltip } from "@/components/TabTooltip";

export default function MyCirclesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getJoinedCircles, user } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const joined = getJoinedCircles();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="my-circles"
        title="Your Circles"
        message="This is where you'll find every Circle you've joined. Tap any one to see details, chat with the group, or get location info."
      />

      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>My Circles</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {joined.length} active {joined.length === 1 ? "Circle" : "Circles"}
        </Text>
      </View>

      <FlatList
        data={joined}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CircleCard
            circle={item}
            isJoined
            viewerRole={user?.role}
            onPress={() => router.push({ pathname: "/circle/[id]", params: { id: item.id } })}
          />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 },
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-circle-outline" size={64} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Circles yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Browse the Home tab to find and join a Circle that interests you.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <HelpButton />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 22,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 30, fontWeight: "800", marginBottom: 4 },
  subtitle: { fontSize: 16 },
  list: { paddingHorizontal: 18, paddingTop: 16 },
  empty: { alignItems: "center", paddingTop: 80, paddingHorizontal: 40, gap: 14 },
  emptyTitle: { fontSize: 22, fontWeight: "700" },
  emptyText: { fontSize: 17, textAlign: "center", lineHeight: 26 },
});
