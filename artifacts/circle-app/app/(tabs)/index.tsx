import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { Circle } from "@/contexts/AppContext";
import { CircleCard } from "@/components/CircleCard";
import { HelpButton } from "@/components/HelpButton";

const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "arts", label: "Arts" },
  { id: "nature", label: "Nature" },
  { id: "fitness", label: "Fitness" },
  { id: "social", label: "Social" },
  { id: "learning", label: "Learning" },
  { id: "cooking", label: "Cooking" },
  { id: "music", label: "Music" },
  { id: "tech", label: "Tech" },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { circles, user } = useApp();
  const [activeFilter, setActiveFilter] = useState("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = activeFilter === "all"
    ? circles
    : circles.filter((c) => c.tag === activeFilter);

  const isJoined = (circleId: string) => user?.joinedCircles.includes(circleId) ?? false;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            Good {getTimeGreeting()},
          </Text>
          <Text style={[styles.userName, { color: colors.foreground }]}>
            {user?.name ?? "Friend"}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/create-circle")}
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
          accessibilityLabel="Create a Circle"
          accessibilityRole="button"
        >
          <Ionicons name="add" size={24} color={colors.primaryForeground} />
        </Pressable>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.filtersContainer, { paddingHorizontal: 18 }]}
        style={{ maxHeight: 60 }}
      >
        {FILTER_OPTIONS.map((f) => {
          const active = activeFilter === f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveFilter(f.id);
              }}
              style={[
                styles.filterPill,
                { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.filterText, { color: active ? colors.primaryForeground : colors.foreground }]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CircleCard
            circle={item}
            isJoined={isJoined(item.id)}
            onPress={() => router.push({ pathname: "/circle/[id]", params: { id: item.id } })}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 },
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No Circles in this category yet.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <HelpButton />
    </View>
  );
}

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  greeting: { fontSize: 15, fontWeight: "500", marginBottom: 2 },
  userName: { fontSize: 26, fontWeight: "800" },
  createBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  filtersContainer: {
    flexDirection: "row",
    gap: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  filterPill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    minHeight: 42,
    justifyContent: "center",
  },
  filterText: { fontSize: 15, fontWeight: "600" },
  listContent: { paddingHorizontal: 18, paddingTop: 16 },
  empty: { alignItems: "center", paddingTop: 60, gap: 14 },
  emptyText: { fontSize: 17, textAlign: "center", lineHeight: 24 },
});
