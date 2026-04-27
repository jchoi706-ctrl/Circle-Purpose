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

// ── Category filters (12 requested) ────────────────────────────────────────
const CATEGORY_FILTERS = [
  { id: "all", label: "All" },
  { id: "conversation", label: "Conversation & Tea" },
  { id: "outdoors", label: "Walks & Outdoors" },
  { id: "games", label: "Games & Puzzles" },
  { id: "tech", label: "Tech Help" },
  { id: "cooking", label: "Cooking & Food" },
  { id: "arts", label: "Arts & Crafts" },
  { id: "music", label: "Music" },
  { id: "books", label: "Books & Poetry" },
  { id: "fitness", label: "Fitness & Yoga" },
  { id: "language", label: "Language Exchange" },
  { id: "spiritual", label: "Spiritual & Meditation" },
];

const TAG_MAP: Record<string, string> = {
  conversation: "social",
  outdoors: "nature",
  games: "social",
  tech: "tech",
  cooking: "cooking",
  arts: "arts",
  music: "music",
  books: "learning",
  fitness: "fitness",
  spiritual: "fitness",
};

function matchesCategory(c: Circle, catId: string): boolean {
  if (catId === "all") return true;
  if (catId === "language") return c.language !== "English";
  return c.tag === (TAG_MAP[catId] ?? catId);
}

const LANG_FILTERS = ["English","Spanish","Mandarin","Cantonese","Japanese","Korean","Tagalog","French","Portuguese","Arabic","Hindi"];

// Volunteer type = teal blue, Casual type = amber/coral
const VOLUNTEER_COLOR = "#5B8DD9";
const CASUAL_COLOR = "#F2A96A";

export default function CirclesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const fs = useFontScale();
  const { circles, user } = useApp();
  const isStudent = user?.role === "student";

  const [typeFilter, setTypeFilter] = useState<"all" | "volunteers" | "casual">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [activeLang, setActiveLang] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  // Interest matching
  const userInterestTags = new Set(
    (user?.interests ?? []).map((id) => INTERESTS.find((i) => i.id === id)?.category).filter(Boolean) as string[]
  );
  const isInterestMatch = (c: Circle) => userInterestTags.has(c.tag);

  // Build the unified feed
  const feed = circles
    .filter((c) => {
      // Students only see volunteer circles
      if (isStudent && !c.needsVolunteers) return false;
      // Type filter
      if (typeFilter === "volunteers" && !c.needsVolunteers) return false;
      if (typeFilter === "casual" && c.needsVolunteers) return false;
      // Category filter
      if (!matchesCategory(c, categoryFilter)) return false;
      // Language filter
      if (activeLang && c.language !== activeLang) return false;
      return true;
    })
    .sort((a, b) => {
      const aMatch = isInterestMatch(a) ? 0 : 1;
      const bMatch = isInterestMatch(b) ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

  const isJoined = (id: string) => user?.joinedCircles.includes(id) ?? false;

  const handleCreatePress = () => {
    router.push({ pathname: "/create-circle", params: { source: typeFilter === "casual" ? "friends" : "circles" } });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="circles"
        title="Activities"
        message="Browse all activities in one place. Blue cards have student volunteer support. Amber cards are casual gatherings. Tap any card to learn more."
      />
      <AttendancePrompt />

      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.feedTitle, { color: colors.foreground, fontSize: 24 * fs }]}>
            {isStudent ? "Circles That Need You" : "Activities Near You"}
          </Text>
          <Text style={[styles.feedSub, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
            {isStudent ? "Showing volunteer-supported Circles" : "Volunteer activities and casual meetups"}
          </Text>
        </View>
      </View>

      <FlatList
        data={feed}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Senior create-circle promo banner */}
            {!isStudent && (
              <Pressable
                onPress={handleCreatePress}
                style={({ pressed }) => [styles.promoBanner, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30", opacity: pressed ? 0.88 : 1 }]}
                accessibilityRole="button"
                accessibilityLabel="Create a Circle"
              >
                <View style={[styles.promoIcon, { backgroundColor: colors.primary }]}>
                  <Ionicons name="add" size={26} color={colors.primaryForeground} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.promoTitle, { color: colors.foreground, fontSize: 17 * fs }]}>
                    Want to start your own activity?
                  </Text>
                  <Text style={[styles.promoSub, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
                    Create a Circle and invite others to join.
                  </Text>
                </View>
                <View style={[styles.promoBtn, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.promoBtnText, { color: colors.primaryForeground, fontSize: 14 * fs }]}>Create</Text>
                </View>
              </Pressable>
            )}

            {/* Type filter pills — All / With Volunteers / Casual (seniors only) */}
            {!isStudent && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.typeFilterWrap}>
                {([
                  { id: "all", label: "All" },
                  { id: "volunteers", label: "With Volunteers" },
                  { id: "casual", label: "Casual" },
                ] as const).map((f) => {
                  const active = typeFilter === f.id;
                  const accentColor = f.id === "volunteers" ? VOLUNTEER_COLOR : f.id === "casual" ? CASUAL_COLOR : colors.primary;
                  return (
                    <Pressable key={f.id}
                      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setTypeFilter(f.id); }}
                      style={[styles.typePill, {
                        backgroundColor: active ? accentColor : colors.card,
                        borderColor: active ? accentColor : colors.border,
                      }]}
                      accessibilityRole="button" accessibilityState={{ selected: active }}
                    >
                      {f.id === "volunteers" && <Ionicons name="school-outline" size={14} color={active ? "#fff" : VOLUNTEER_COLOR} />}
                      {f.id === "casual" && <Ionicons name="people-outline" size={14} color={active ? "#fff" : CASUAL_COLOR} />}
                      <Text style={[styles.typePillText, { color: active ? "#fff" : colors.foreground, fontSize: 14 * fs }]}>{f.label}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {/* Category filters (12) */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersWrap}>
              {CATEGORY_FILTERS.map((f) => {
                const active = categoryFilter === f.id;
                return (
                  <Pressable key={f.id}
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCategoryFilter(f.id); }}
                    style={[styles.pill, { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border }]}
                    accessibilityRole="button" accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.pillText, { color: active ? colors.primaryForeground : colors.foreground, fontSize: 13 * fs }]}>{f.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Language filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.langWrap}>
              <Pressable onPress={() => setActiveLang(null)}
                style={[styles.langPill, { backgroundColor: !activeLang ? colors.secondary : "transparent", borderColor: colors.border }]}>
                <Text style={[styles.langText, { color: colors.primary, fontSize: 13 * fs }]}>Any Language</Text>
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
            showTypeLabel={!isStudent}
            onPress={() => router.push({ pathname: "/circle/[id]", params: { id: item.id } })}
          />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 120 }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: 17 * fs }]}>
              No activities match your filters.
            </Text>
            <Text style={[styles.emptyHint, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
              Try tapping "All" above to see everything.
            </Text>
          </View>
        }
      />

      {/* Floating Action Button */}
      <View style={[styles.fabWrap, { bottom: bottomPad + 90 }]}>
        <Pressable
          onPress={handleCreatePress}
          style={({ pressed }) => [styles.fabBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="Create a Circle"
        >
          <Ionicons name="add" size={30} color={colors.primaryForeground} />
        </Pressable>
        <Text style={[styles.fabLabel, { color: colors.foreground, fontSize: 12 * fs }]}>Create</Text>
      </View>

      <HelpButton />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 22, paddingBottom: 14, borderBottomWidth: 1 },
  feedTitle: { fontWeight: "800", lineHeight: 30 },
  feedSub: { lineHeight: 20, marginTop: 3 },
  // Promo banner
  promoBanner: { flexDirection: "row", alignItems: "center", gap: 14, marginHorizontal: 18, marginTop: 14, marginBottom: 4, padding: 16, borderRadius: 20, borderWidth: 1.5 },
  promoIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  promoTitle: { fontWeight: "700", lineHeight: 22 },
  promoSub: { lineHeight: 18, marginTop: 2 },
  promoBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, minHeight: 40, justifyContent: "center" },
  promoBtnText: { fontWeight: "700" },
  // Type filter pills
  typeFilterWrap: { flexDirection: "row", gap: 10, paddingVertical: 10, paddingHorizontal: 18 },
  typePill: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, minHeight: 42 },
  typePillText: { fontWeight: "700" },
  // Category filter pills
  filtersWrap: { flexDirection: "row", gap: 10, paddingVertical: 8, paddingHorizontal: 18, alignItems: "center" },
  pill: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, borderWidth: 1.5, minHeight: 38, justifyContent: "center" },
  pillText: { fontWeight: "600" },
  // Language filter
  langWrap: { flexDirection: "row", gap: 8, paddingHorizontal: 18, paddingBottom: 10, alignItems: "center" },
  langPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1 },
  langText: { fontWeight: "600" },
  // List
  list: { paddingHorizontal: 18, paddingTop: 8 },
  empty: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { textAlign: "center", lineHeight: 24, fontWeight: "600" },
  emptyHint: { textAlign: "center", lineHeight: 20 },
  // FAB
  fabWrap: { position: "absolute", right: 22, alignItems: "center", gap: 4 },
  fabBtn: { width: 62, height: 62, borderRadius: 31, alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 10, elevation: 6 },
  fabLabel: { fontWeight: "700", textAlign: "center" },
});
