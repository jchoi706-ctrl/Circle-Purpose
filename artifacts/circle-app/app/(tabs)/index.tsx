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
import { CircleCard } from "@/components/CircleCard";
import { HelpButton } from "@/components/HelpButton";
import { TabTooltip } from "@/components/TabTooltip";
import { AttendancePrompt } from "@/components/AttendancePrompt";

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
  const isStudent = user?.role === "student";

  const feedTitle = isStudent ? "Circles That Need You" : "Activities Near You";
  const feedSubtitle = isStudent
    ? "Find Circles where seniors need a volunteer"
    : "Tap any Circle to learn more and sign up";

  const filtered = activeFilter === "all"
    ? circles
    : circles.filter((c) => c.tag === activeFilter);

  const isJoined = (circleId: string) => user?.joinedCircles.includes(circleId) ?? false;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="home"
        title="Welcome to your activity feed"
        message="Each card is an upcoming Circle — a small group activity led by a student volunteer. Tap any card to read more and sign up."
      />
      <AttendancePrompt />

      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.feedTitle, { color: colors.foreground }]}>{feedTitle}</Text>
          <Text style={[styles.feedSubtitle, { color: colors.mutedForeground }]}>{feedSubtitle}</Text>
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
        contentContainerStyle={styles.filtersContainer}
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
            viewerRole={user?.role}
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

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  feedTitle: { fontSize: 24, fontWeight: "800", lineHeight: 30 },
  feedSubtitle: { fontSize: 14, lineHeight: 20, marginTop: 3 },
  createBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  filtersContainer: {
    flexDirection: "row",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 18,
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
