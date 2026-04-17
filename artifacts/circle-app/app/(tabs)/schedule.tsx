import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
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

function formatDateFull(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export default function ScheduleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getJoinedCircles, leaveCircle, user } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [cancelTarget, setCancelTarget] = useState<Circle | null>(null);

  const joined = getJoinedCircles().sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const confirmCancel = () => {
    if (!cancelTarget) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    leaveCircle(cancelTarget.id);
    setCancelTarget(null);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="schedule"
        title="Your upcoming sessions"
        message="All your joined Circles appear here in date order. You can leave a Circle at any time — just tap the X button and confirm."
      />

      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Schedule</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Your upcoming sessions
        </Text>
      </View>

      <FlatList
        data={joined}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ScheduleEntry
            circle={item}
            onPress={() => router.push({ pathname: "/circle/[id]", params: { id: item.id } })}
            onCancel={() => setCancelTarget(item)}
            colors={colors}
            isCreator={item.hostId === user?.id}
          />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 },
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={64} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nothing scheduled</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Join a Circle on the Home tab to see it here.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Cancel Confirmation Modal */}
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
      <View style={[styles.datePill, { backgroundColor: colors.primary + "18" }]}>
        <Text style={[styles.dateDay, { color: colors.primary }]}>
          {new Date(circle.date).toLocaleDateString("en-US", { weekday: "short" })}
        </Text>
        <Text style={[styles.dateNum, { color: colors.primary }]}>
          {new Date(circle.date).getDate()}
        </Text>
      </View>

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
          <View style={[styles.creatorBadge, { backgroundColor: colors.accent + "33" }]}>
            <Text style={[styles.creatorText, { color: colors.primary }]}>You're hosting</Text>
          </View>
        )}
      </View>

      {!isCreator && (
        <Pressable
          onPress={onCancel}
          style={[styles.cancelBtn, { borderColor: colors.border }]}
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
  list: { paddingHorizontal: 18, paddingTop: 16, gap: 12 },
  entry: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  datePill: {
    width: 56,
    height: 60,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  dateDay: { fontSize: 12, fontWeight: "700", textTransform: "uppercase" },
  dateNum: { fontSize: 24, fontWeight: "800" },
  entryMain: { flex: 1, gap: 4 },
  entryTitle: { fontSize: 18, fontWeight: "700" },
  entryMeta: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  entryMetaText: { fontSize: 13 },
  creatorBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: "flex-start", marginTop: 4 },
  creatorText: { fontSize: 12, fontWeight: "700" },
  cancelBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: { alignItems: "center", paddingTop: 80, paddingHorizontal: 40, gap: 14 },
  emptyTitle: { fontSize: 22, fontWeight: "700" },
  emptyText: { fontSize: 17, textAlign: "center", lineHeight: 26 },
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  confirmTitle: { fontSize: 22, fontWeight: "800" },
  confirmMsg: { fontSize: 17, lineHeight: 26 },
  confirmBtn: { minHeight: 58, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  confirmBtnText: { fontSize: 18, fontWeight: "700" },
});
