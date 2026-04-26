import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp, Circle, INTERESTS } from "@/contexts/AppContext";
import { useFontScale } from "@/contexts/FontSizeContext";
import { CircleCard } from "@/components/CircleCard";
import { HelpButton } from "@/components/HelpButton";
import { TabTooltip } from "@/components/TabTooltip";
import { AttendancePrompt } from "@/components/AttendancePrompt";

const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "arts", label: "Arts" },
  { id: "nature", label: "Nature" },
  { id: "fitness", label: "Fitness" },
  { id: "tech", label: "Tech" },
  { id: "learning", label: "Learning" },
];

const LANG_FILTERS = ["English","Spanish","Mandarin","Cantonese","Japanese","Korean","Tagalog","French","Portuguese","Arabic","Hindi"];

export default function CirclesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const fs = useFontScale();
  const { circles, user } = useApp();
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeLang, setActiveLang] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const isStudent = user?.role === "student";

  // Build interest-based tag set from user's interests
  const userInterestTags = new Set(
    (user?.interests ?? []).map((id) => INTERESTS.find((i) => i.id === id)?.category).filter(Boolean) as string[]
  );

  const isInterestMatch = (c: Circle) => userInterestTags.has(c.tag);

  // Main list: only circles that need volunteers, sorted: interest matches first then by date
  const volunteerCircles = circles
    .filter((c) => c.needsVolunteers)
    .filter((c) => activeFilter === "all" || c.tag === activeFilter)
    .filter((c) => !activeLang || c.language === activeLang)
    .sort((a, b) => {
      const aMatch = isInterestMatch(a) ? 0 : 1;
      const bMatch = isInterestMatch(b) ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

  const isJoined = (id: string) => user?.joinedCircles.includes(id) ?? false;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="circles"
        title="Circles — volunteer activities"
        message="These are Circles where student volunteers help lead activities for seniors. Tap any card to learn more and sign up."
      />
      <AttendancePrompt />

      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.feedTitle, { color: colors.foreground, fontSize: 24 * fs }]}>
            {isStudent ? "Circles That Need You" : "Activities Near You"}
          </Text>
          <Text style={[styles.feedSub, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
            Tap any Circle to learn more and sign up
          </Text>
        </View>
        <Pressable
          onPress={() => router.push({ pathname: "/create-circle", params: { source: "circles" } })}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          accessibilityRole="button" accessibilityLabel="Create a Circle"
        >
          <Ionicons name="add" size={24} color={colors.primaryForeground} />
        </Pressable>
      </View>

      <FlatList
        data={volunteerCircles}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Tag filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 56 }}
              contentContainerStyle={styles.filtersWrap}>
              {FILTER_OPTIONS.map((f) => {
                const active = activeFilter === f.id;
                return (
                  <Pressable key={f.id}
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveFilter(f.id); }}
                    style={[styles.pill, { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border }]}
                    accessibilityRole="button" accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.pillText, { color: active ? colors.primaryForeground : colors.foreground, fontSize: 14 * fs }]}>{f.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Language filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 48 }}
              contentContainerStyle={styles.langWrap}>
              <Pressable onPress={() => setActiveLang(null)} style={[styles.langPill, { backgroundColor: !activeLang ? colors.secondary : "transparent", borderColor: colors.border }]}>
                <Text style={[styles.langText, { color: colors.primary, fontSize: 13 * fs }]}>Any</Text>
              </Pressable>
              {LANG_FILTERS.map((l) => {
                const active = activeLang === l;
                return (
                  <Pressable key={l} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveLang(active ? null : l); }}
                    style={[styles.langPill, { backgroundColor: active ? colors.secondary : "transparent", borderColor: active ? colors.primary : colors.border }]}>
                    <Text style={[styles.langText, { color: active ? colors.primary : colors.mutedForeground, fontSize: 13 * fs }]}>{l}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        }
        renderItem={({ item }) => (
          <CircleCard
            circle={item}
            isJoined={isJoined(item.id)}
            viewerRole={user?.role}
            highlighted={isInterestMatch(item)}
            onPress={() => router.push({ pathname: "/circle/[id]", params: { id: item.id } })}
          />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: 17 * fs }]}>No Circles match your filters.</Text>
          </View>
        }
      />
      <HelpButton />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingHorizontal: 22, paddingBottom: 14, borderBottomWidth: 1, gap: 12 },
  feedTitle: { fontWeight: "800", lineHeight: 30 },
  feedSub: { lineHeight: 20, marginTop: 3 },
  addBtn: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", marginTop: 2 },
  filtersWrap: { flexDirection: "row", gap: 10, paddingVertical: 10, paddingHorizontal: 18, alignItems: "center" },
  pill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, minHeight: 40, justifyContent: "center" },
  pillText: { fontWeight: "600" },
  langWrap: { flexDirection: "row", gap: 8, paddingHorizontal: 18, paddingBottom: 10, alignItems: "center" },
  langPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1 },
  langText: { fontWeight: "600" },
  list: { paddingHorizontal: 18, paddingTop: 8 },
  empty: { alignItems: "center", paddingTop: 60, gap: 14 },
  emptyText: { textAlign: "center", lineHeight: 24 },
});
