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

const LANG_FILTERS = ["English", "Spanish", "Mandarin", "Cantonese", "French", "Other"];

const TAG_COLORS: Record<string, string> = {
  arts: "#E8622A", nature: "#4CAF7D", fitness: "#4CAF7D",
  social: "#5B8DD9", learning: "#9C6FDE", cooking: "#F2A96A",
  music: "#E8622A", tech: "#5B8DD9",
};

function RecommendCard({ circle, onLooksGood, onNotForMe, colors }: {
  circle: Circle; onLooksGood: () => void; onNotForMe: () => void; colors: any;
}) {
  const tagColor = TAG_COLORS[circle.tag] ?? colors.primary;
  const d = new Date(circle.date);
  const dateStr = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/circle/[id]", params: { id: circle.id } })}
      style={[styles.recCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      accessibilityRole="button"
      accessibilityLabel={`Recommended: ${circle.title}`}
    >
      <View style={[styles.recTag, { backgroundColor: tagColor + "22" }]}>
        <Text style={[styles.recTagText, { color: tagColor }]}>{circle.activityType}</Text>
      </View>
      <Text style={[styles.recTitle, { color: colors.foreground }]} numberOfLines={2}>{circle.title}</Text>
      <View style={styles.recMeta}>
        <Ionicons name="calendar-outline" size={14} color={colors.mutedForeground} />
        <Text style={[styles.recMetaText, { color: colors.mutedForeground }]}>{dateStr} · {circle.time}</Text>
      </View>
      <View style={styles.recActions}>
        <Pressable
          onPress={(e) => { e.stopPropagation(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onNotForMe(); }}
          style={[styles.recBtn, { backgroundColor: colors.muted }]}
          accessibilityRole="button" accessibilityLabel="Not for me"
        >
          <Text style={[styles.recBtnText, { color: colors.mutedForeground }]}>Not for me</Text>
        </Pressable>
        <Pressable
          onPress={(e) => { e.stopPropagation(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onLooksGood(); }}
          style={[styles.recBtn, { backgroundColor: colors.primary }]}
          accessibilityRole="button" accessibilityLabel="Looks good"
        >
          <Text style={[styles.recBtnText, { color: colors.primaryForeground }]}>Looks good</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

export default function CirclesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { circles, user, dismissRecommendation, getRecommendedCircles } = useApp();
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeLang, setActiveLang] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const isStudent = user?.role === "student";

  const recommended = getRecommendedCircles().filter((c) => c.needsVolunteers);

  // Main list: only circles that need volunteers
  const volunteerCircles = circles.filter((c) => c.needsVolunteers);
  const filtered = volunteerCircles
    .filter((c) => activeFilter === "all" || c.tag === activeFilter)
    .filter((c) => !activeLang || c.language === activeLang);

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
          <Text style={[styles.feedTitle, { color: colors.foreground }]}>
            {isStudent ? "Circles That Need You" : "Activities Near You"}
          </Text>
          <Text style={[styles.feedSub, { color: colors.mutedForeground }]}>
            Tap any Circle to learn more and sign up
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/create-circle")}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          accessibilityRole="button" accessibilityLabel="Create a Circle"
        >
          <Ionicons name="add" size={24} color={colors.primaryForeground} />
        </Pressable>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Recommendations */}
            {recommended.length > 0 && (
              <View style={styles.recSection}>
                <Text style={[styles.recTitle2, { color: colors.foreground }]}>Recommended for You</Text>
                <Text style={[styles.recSub, { color: colors.mutedForeground }]}>Based on your interests</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.recScroll}
                >
                  {recommended.map((c) => (
                    <RecommendCard
                      key={c.id}
                      circle={c}
                      colors={colors}
                      onLooksGood={() => router.push({ pathname: "/circle/[id]", params: { id: c.id } })}
                      onNotForMe={() => dismissRecommendation(c.id)}
                    />
                  ))}
                </ScrollView>
              </View>
            )}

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
                    <Text style={[styles.pillText, { color: active ? colors.primaryForeground : colors.foreground }]}>{f.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Language filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 48 }}
              contentContainerStyle={styles.langWrap}>
              <Pressable
                onPress={() => setActiveLang(null)}
                style={[styles.langPill, { backgroundColor: !activeLang ? colors.secondary : "transparent", borderColor: colors.border }]}
              >
                <Text style={[styles.langText, { color: colors.primary }]}>Any language</Text>
              </Pressable>
              {LANG_FILTERS.map((l) => {
                const active = activeLang === l;
                return (
                  <Pressable key={l}
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveLang(active ? null : l); }}
                    style={[styles.langPill, { backgroundColor: active ? colors.secondary : "transparent", borderColor: active ? colors.primary : colors.border }]}
                  >
                    <Text style={[styles.langText, { color: active ? colors.primary : colors.mutedForeground }]}>{l}</Text>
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
            onPress={() => router.push({ pathname: "/circle/[id]", params: { id: item.id } })}
          />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No Circles match your filters.</Text>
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
  feedTitle: { fontSize: 24, fontWeight: "800", lineHeight: 30 },
  feedSub: { fontSize: 14, lineHeight: 20, marginTop: 3 },
  addBtn: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", marginTop: 2 },
  recSection: { paddingTop: 16, paddingBottom: 8 },
  recTitle2: { fontSize: 20, fontWeight: "800", paddingHorizontal: 18, marginBottom: 2 },
  recSub: { fontSize: 13, paddingHorizontal: 18, marginBottom: 12 },
  recScroll: { paddingHorizontal: 18, gap: 14 },
  recCard: { width: 240, borderRadius: 18, borderWidth: 1, padding: 16, gap: 10 },
  recTag: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 14 },
  recTagText: { fontSize: 12, fontWeight: "700" },
  recTitle: { fontSize: 17, fontWeight: "700", lineHeight: 22 },
  recMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  recMetaText: { fontSize: 13 },
  recActions: { flexDirection: "row", gap: 8 },
  recBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  recBtnText: { fontSize: 14, fontWeight: "700" },
  filtersWrap: { flexDirection: "row", gap: 10, paddingVertical: 10, paddingHorizontal: 18, alignItems: "center" },
  pill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, minHeight: 40, justifyContent: "center" },
  pillText: { fontSize: 14, fontWeight: "600" },
  langWrap: { flexDirection: "row", gap: 8, paddingHorizontal: 18, paddingBottom: 10, alignItems: "center" },
  langPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1 },
  langText: { fontSize: 13, fontWeight: "600" },
  list: { paddingHorizontal: 18, paddingTop: 8 },
  empty: { alignItems: "center", paddingTop: 60, gap: 14 },
  emptyText: { fontSize: 17, textAlign: "center", lineHeight: 24 },
});
