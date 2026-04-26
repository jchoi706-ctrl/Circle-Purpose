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
import { HelpButton } from "@/components/HelpButton";
import { TabTooltip } from "@/components/TabTooltip";
import { CircleCard } from "@/components/CircleCard";

const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "social", label: "Social" },
  { id: "learning", label: "Learning" },
  { id: "cooking", label: "Cooking" },
  { id: "music", label: "Music" },
  { id: "nature", label: "Nature" },
];

const LANG_FILTERS = ["English", "Spanish", "Mandarin", "Cantonese", "French", "Other"];

export default function FriendsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { circles, user } = useApp();
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeLang, setActiveLang] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  // Warm amber accent for the Friends tab
  const accent = "#F2A96A";

  const friendCircles = circles.filter((c) => !c.needsVolunteers);
  const filtered = friendCircles
    .filter((c) => activeFilter === "all" || c.tag === activeFilter)
    .filter((c) => !activeLang || c.language === activeLang);

  const isJoined = (id: string) => user?.joinedCircles.includes(id) ?? false;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="friends"
        title="Friends — peer-to-peer Circles"
        message="These are relaxed social Circles between seniors and anyone who joins — no volunteer commitment required. Just come, be yourself, and enjoy."
      />

      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.feedTitle, { color: colors.foreground }]}>Friends</Text>
          <Text style={[styles.feedSub, { color: colors.mutedForeground }]}>
            Peer-to-peer social activities — no commitment required
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/create-circle")}
          style={[styles.addBtn, { backgroundColor: accent }]}
          accessibilityRole="button" accessibilityLabel="Create a social Circle"
        >
          <Ionicons name="add" size={24} color="#fff" />
        </Pressable>
      </View>

      <FlatList
        data={filtered}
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
                    style={[styles.pill, { backgroundColor: active ? accent : colors.card, borderColor: active ? accent : colors.border }]}
                    accessibilityRole="button" accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.pillText, { color: active ? "#fff" : colors.foreground }]}>{f.label}</Text>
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
                <Text style={[styles.langText, { color: accent }]}>Any language</Text>
              </Pressable>
              {LANG_FILTERS.map((l) => {
                const active = activeLang === l;
                return (
                  <Pressable key={l}
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveLang(active ? null : l); }}
                    style={[styles.langPill, { backgroundColor: active ? colors.secondary : "transparent", borderColor: active ? accent : colors.border }]}
                  >
                    <Text style={[styles.langText, { color: active ? accent : colors.mutedForeground }]}>{l}</Text>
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
            <Ionicons name="people-outline" size={56} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No social Circles yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Be the first — tap + to create a peer-to-peer Circle.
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
  feedTitle: { fontSize: 24, fontWeight: "800", lineHeight: 30 },
  feedSub: { fontSize: 14, lineHeight: 20, marginTop: 3 },
  addBtn: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", marginTop: 2 },
  filtersWrap: { flexDirection: "row", gap: 10, paddingVertical: 10, paddingHorizontal: 18, alignItems: "center" },
  pill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, minHeight: 40, justifyContent: "center" },
  pillText: { fontSize: 14, fontWeight: "600" },
  langWrap: { flexDirection: "row", gap: 8, paddingHorizontal: 18, paddingBottom: 10, alignItems: "center" },
  langPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1 },
  langText: { fontSize: 13, fontWeight: "600" },
  list: { paddingHorizontal: 18, paddingTop: 8 },
  empty: { alignItems: "center", paddingTop: 80, paddingHorizontal: 40, gap: 14 },
  emptyTitle: { fontSize: 22, fontWeight: "700" },
  emptyText: { fontSize: 17, textAlign: "center", lineHeight: 26 },
});
