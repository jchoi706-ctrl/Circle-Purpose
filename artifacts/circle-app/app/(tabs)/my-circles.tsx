import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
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
import { useFontScale } from "@/contexts/FontSizeContext";
import { Circle } from "@/contexts/AppContext";
import { CircleCard } from "@/components/CircleCard";
import { HelpButton } from "@/components/HelpButton";
import { TabTooltip } from "@/components/TabTooltip";

function formatDateFull(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export default function MyCirclesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const fs = useFontScale();
  const { getJoinedCircles, leaveCircle, user } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [cancelTarget, setCancelTarget] = useState<Circle | null>(null);

  const today = new Date().toISOString().split("T")[0];
  const joined = getJoinedCircles();
  const upcoming = [...joined]
    .filter((c) => c.date >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const confirmCancel = () => {
    if (!cancelTarget) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    leaveCircle(cancelTarget.id);
    setCancelTarget(null);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="my-circles"
        title="Your Circles"
        message="This tab shows your upcoming sessions at the top, and all your joined Circles below. Tap any Circle to open it."
      />

      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground, fontSize: 24 * fs }]}>My Circles</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
          {joined.length} active {joined.length === 1 ? "Circle" : "Circles"}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Upcoming section ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Upcoming</Text>

          {upcoming.length === 0 ? (
            <View style={[styles.emptySection, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="calendar-outline" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptySectionText, { color: colors.mutedForeground }]}>
                No upcoming sessions. Browse the Home tab to join a Circle.
              </Text>
            </View>
          ) : (
            <View style={styles.scheduleList}>
              {upcoming.map((circle) => (
                <ScheduleEntry
                  key={circle.id}
                  circle={circle}
                  onPress={() => router.push({ pathname: "/circle/[id]", params: { id: circle.id } })}
                  onCancel={() => setCancelTarget(circle)}
                  colors={colors}
                  isCreator={circle.hostId === user?.id}
                />
              ))}
            </View>
          )}
        </View>

        {/* ── All My Circles section ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>All My Circles</Text>

          {joined.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="people-circle-outline" size={64} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Circles yet</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Browse the Home tab to find and join a Circle that interests you.
              </Text>
              <Pressable
                onPress={() => router.push("/(tabs)")}
                style={[styles.browseBtn, { backgroundColor: colors.primary }]}
                accessibilityRole="button"
                accessibilityLabel="Browse Circles"
              >
                <Text style={[styles.browseBtnText, { color: colors.primaryForeground }]}>
                  Browse Circles
                </Text>
              </Pressable>
            </View>
          ) : (
            joined.map((item) => (
              <CircleCard
                key={item.id}
                circle={item}
                isJoined
                viewerRole={user?.role}
                onPress={() => router.push({ pathname: "/circle/[id]", params: { id: item.id } })}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Leave Confirmation Modal */}
      <Modal
        visible={cancelTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelTarget(null)}
      >
        <View style={styles.overlay}>
          <View style={[styles.confirmCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Leave this Circle?</Text>
            <Text style={[styles.confirmMsg, { color: colors.mutedForeground }]}>
              {`You'll be removed from "${cancelTarget?.title ?? ""}". You can always rejoin later.`}
            </Text>
            <Pressable
              onPress={() => setCancelTarget(null)}
              style={({ pressed }) => [styles.confirmBtn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="No, keep my spot"
            >
              <Text style={[styles.confirmBtnText, { color: colors.foreground }]}>No, keep my spot</Text>
            </Pressable>
            <Pressable
              onPress={confirmCancel}
              style={({ pressed }) => [styles.confirmBtn, { backgroundColor: colors.destructive, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="Yes, leave Circle"
            >
              <Text style={[styles.confirmBtnText, { color: colors.destructiveForeground }]}>Yes, leave Circle</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <HelpButton />
    </View>
  );
}

function ScheduleEntry({
  circle, onPress, onCancel, colors, isCreator,
}: {
  circle: Circle; onPress: () => void; onCancel: () => void; colors: any; isCreator: boolean;
}) {
  const d = new Date(circle.date);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.entry,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.9 : 1 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${circle.title} on ${formatDateFull(circle.date)}`}
    >
      {/* Date block */}
      <View style={[styles.datePill, { backgroundColor: colors.primary + "18" }]}>
        <Text style={[styles.dateDay, { color: colors.primary }]}>
          {d.toLocaleDateString("en-US", { weekday: "short" })}
        </Text>
        <Text style={[styles.dateNum, { color: colors.primary }]}>
          {d.getDate()}
        </Text>
        <Text style={[styles.dateMon, { color: colors.primary }]}>
          {d.toLocaleDateString("en-US", { month: "short" })}
        </Text>
      </View>

      {/* Info */}
      <View style={styles.entryMain}>
        <Text style={[styles.entryTitle, { color: colors.foreground }]} numberOfLines={1}>
          {circle.title}
        </Text>
        <View style={styles.entryMeta}>
          <Ionicons name="time-outline" size={14} color={colors.mutedForeground} />
          <Text style={[styles.entryMetaText, { color: colors.mutedForeground }]}>{circle.time}</Text>
          <Ionicons
            name={circle.isVirtual ? "videocam-outline" : "location-outline"}
            size={14}
            color={colors.mutedForeground}
          />
          <Text style={[styles.entryMetaText, { color: colors.mutedForeground }]} numberOfLines={1}>
            {circle.isVirtual ? "Virtual" : circle.location.split(",")[0]}
          </Text>
        </View>
        {isCreator && (
          <View style={[styles.hostBadge, { backgroundColor: colors.primary + "22" }]}>
            <Text style={[styles.hostBadgeText, { color: colors.primary }]}>You're hosting</Text>
          </View>
        )}
      </View>

      {/* Leave button */}
      {!isCreator && (
        <Pressable
          onPress={onCancel}
          style={[styles.leaveBtn, { borderColor: colors.border }]}
          accessibilityLabel={`Leave ${circle.title}`}
          accessibilityRole="button"
          hitSlop={12}
        >
          <Ionicons name="close" size={18} color={colors.destructive} />
        </Pressable>
      )}
    </Pressable>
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
  scroll: { paddingHorizontal: 18, paddingTop: 8 },
  section: { marginTop: 20, marginBottom: 10 },
  sectionLabel: { fontSize: 20, fontWeight: "800", marginBottom: 12, letterSpacing: -0.3 },
  scheduleList: { gap: 10 },
  emptySection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  emptySectionText: { flex: 1, fontSize: 15, lineHeight: 22 },
  entry: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  datePill: {
    width: 58,
    minHeight: 64,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 0,
    paddingVertical: 8,
  },
  dateDay: { fontSize: 12, fontWeight: "700", textTransform: "uppercase" },
  dateNum: { fontSize: 26, fontWeight: "800", lineHeight: 30 },
  dateMon: { fontSize: 12, fontWeight: "600", textTransform: "uppercase" },
  entryMain: { flex: 1, gap: 5 },
  entryTitle: { fontSize: 17, fontWeight: "700" },
  entryMeta: { flexDirection: "row", alignItems: "center", gap: 5, flexWrap: "wrap" },
  entryMetaText: { fontSize: 13 },
  hostBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: "flex-start", marginTop: 2 },
  hostBadgeText: { fontSize: 12, fontWeight: "700" },
  leaveBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: { alignItems: "center", paddingTop: 40, paddingHorizontal: 20, gap: 14 },
  emptyTitle: { fontSize: 22, fontWeight: "700" },
  emptyText: { fontSize: 17, textAlign: "center", lineHeight: 26 },
  browseBtn: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  browseBtnText: { fontSize: 17, fontWeight: "700" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  confirmCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 28,
    width: "100%",
    gap: 14,
  },
  confirmTitle: { fontSize: 22, fontWeight: "800" },
  confirmMsg: { fontSize: 17, lineHeight: 26 },
  confirmBtn: { minHeight: 58, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  confirmBtnText: { fontSize: 18, fontWeight: "700" },
});
