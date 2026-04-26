import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp, Circle } from "@/contexts/AppContext";
import { useFontScale } from "@/contexts/FontSizeContext";
import { HelpButton } from "@/components/HelpButton";

const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "social", label: "Social" },
  { id: "learning", label: "Languages" },
  { id: "cooking", label: "Cooking" },
  { id: "music", label: "Music" },
  { id: "nature", label: "Nature" },
];

const LANG_FILTERS = ["English","Spanish","Mandarin","Cantonese","Japanese","Korean","Tagalog","French","Portuguese","Arabic","Hindi"];

const ACCENT = "#F2A96A";

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function FriendCard({ circle, isJoined, onPress }: { circle: Circle; isJoined: boolean; onPress: () => void }) {
  const colors = useColors();
  const fs = useFontScale();
  const spotsLeft = circle.maxParticipants - circle.currentParticipants;
  const isFull = spotsLeft <= 0 && !isJoined;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.card, borderColor: ACCENT + "55", opacity: pressed ? 0.92 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }]}
      accessibilityRole="button"
      accessibilityLabel={`${circle.title}, ${formatDate(circle.date)}. Tap to learn more.`}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.socialBadge, { backgroundColor: ACCENT + "22" }]}>
          <Text style={[styles.socialBadgeText, { color: ACCENT, fontSize: 12 * fs }]}>Casual</Text>
        </View>
        {isJoined && (
          <View style={[styles.joinedBadge, { backgroundColor: colors.success }]}>
            <Text style={[styles.joinedBadgeText, { fontSize: 12 * fs }]}>Going</Text>
          </View>
        )}
        {isFull && (
          <View style={[styles.joinedBadge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.joinedBadgeText, { color: colors.mutedForeground, fontSize: 12 * fs }]}>Full</Text>
          </View>
        )}
        {circle.language !== "English" && (
          <View style={[styles.langBadge, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Text style={[styles.langBadgeText, { color: colors.primary, fontSize: 12 * fs }]}>{circle.language}</Text>
          </View>
        )}
      </View>

      <Text style={[styles.cardTitle, { color: colors.foreground, fontSize: 19 * fs }]} numberOfLines={2}>{circle.title}</Text>

      <View style={styles.metaRow}>
        <Ionicons name="calendar-outline" size={15} color={ACCENT} />
        <Text style={[styles.metaText, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
          {formatDate(circle.date)} at {circle.time}
        </Text>
      </View>
      <View style={styles.metaRow}>
        <Ionicons name={circle.isVirtual ? "videocam-outline" : "location-outline"} size={15} color={ACCENT} />
        <Text style={[styles.metaText, { color: colors.mutedForeground, fontSize: 14 * fs }]} numberOfLines={1}>
          {circle.isVirtual ? "Virtual" : circle.location.split(",")[0]}
        </Text>
      </View>

      <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
        <View style={styles.metaRow}>
          <Ionicons name="people-outline" size={15} color={ACCENT} />
          <Text style={[styles.footerText, { color: ACCENT, fontSize: 13 * fs }]}>
            {circle.currentParticipants} going · {circle.maxParticipants - circle.currentParticipants} spots left
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="person-outline" size={14} color={colors.mutedForeground} />
          <Text style={[styles.hostText, { color: colors.mutedForeground, fontSize: 13 * fs }]}>{circle.hostName}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function FriendsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const fs = useFontScale();
  const { circles, user } = useApp();
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeLang, setActiveLang] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const friendCircles = circles
    .filter((c) => !c.needsVolunteers)
    .filter((c) => activeFilter === "all" || c.tag === activeFilter)
    .filter((c) => !activeLang || c.language === activeLang)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const isJoined = (id: string) => user?.joinedCircles.includes(id) ?? false;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.feedTitle, { color: colors.foreground, fontSize: 24 * fs }]}>Friends</Text>
          <Text style={[styles.feedSub, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
            Casual meetups — no commitment, just good company
          </Text>
        </View>
        <Pressable
          onPress={() => router.push({ pathname: "/create-circle", params: { source: "friends" } })}
          style={[styles.addBtn, { backgroundColor: ACCENT }]}
          accessibilityRole="button" accessibilityLabel="Create a social gathering"
        >
          <Ionicons name="add" size={24} color="#fff" />
        </Pressable>
      </View>

      <FlatList
        data={friendCircles}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 56 }}
              contentContainerStyle={styles.filtersWrap}>
              {FILTER_OPTIONS.map((f) => {
                const active = activeFilter === f.id;
                return (
                  <Pressable key={f.id}
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveFilter(f.id); }}
                    style={[styles.pill, { backgroundColor: active ? ACCENT : colors.card, borderColor: active ? ACCENT : colors.border }]}
                    accessibilityRole="button" accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.pillText, { color: active ? "#fff" : colors.foreground, fontSize: 14 * fs }]}>{f.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 48 }}
              contentContainerStyle={styles.langWrap}>
              <Pressable onPress={() => setActiveLang(null)} style={[styles.langPill, { backgroundColor: !activeLang ? colors.secondary : "transparent", borderColor: colors.border }]}>
                <Text style={[styles.langText, { color: ACCENT, fontSize: 13 * fs }]}>Any language</Text>
              </Pressable>
              {LANG_FILTERS.map((l) => {
                const active = activeLang === l;
                return (
                  <Pressable key={l} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveLang(active ? null : l); }}
                    style={[styles.langPill, { backgroundColor: active ? colors.secondary : "transparent", borderColor: active ? ACCENT : colors.border }]}>
                    <Text style={[styles.langText, { color: active ? ACCENT : colors.mutedForeground, fontSize: 13 * fs }]}>{l}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        }
        renderItem={({ item }) => (
          <FriendCard
            circle={item}
            isJoined={isJoined(item.id)}
            onPress={() => router.push({ pathname: "/circle/[id]", params: { id: item.id } })}
          />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={56} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: 22 * fs }]}>No gatherings yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: 16 * fs }]}>
              Be the first — tap + to suggest a casual meetup.
            </Text>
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
  card: { borderRadius: 20, borderWidth: 1.5, padding: 18, marginBottom: 14, gap: 8 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  socialBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  socialBadgeText: { fontWeight: "700" },
  joinedBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  joinedBadgeText: { fontWeight: "700", color: "#fff" },
  langBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 14, borderWidth: 1 },
  langBadgeText: { fontWeight: "600" },
  cardTitle: { fontWeight: "700", lineHeight: 26 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { flex: 1 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, paddingTop: 10, flexWrap: "wrap", gap: 6 },
  footerText: { fontWeight: "600" },
  hostText: {},
  empty: { alignItems: "center", paddingTop: 80, paddingHorizontal: 40, gap: 14 },
  emptyTitle: { fontWeight: "700" },
  emptyText: { textAlign: "center", lineHeight: 26 },
});
