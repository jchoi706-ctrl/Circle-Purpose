import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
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

function formatDateFull(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export default function ScheduleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getJoinedCircles, leaveCircle, user } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const joined = getJoinedCircles().sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const handleCancel = (circle: Circle) => {
    Alert.alert(
      "Cancel this Circle?",
      `Are you sure you want to leave "${circle.title}"?`,
      [
        { text: "Keep It", style: "cancel" },
        {
          text: "Leave Circle",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            leaveCircle(circle.id);
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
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
            onCancel={() => handleCancel(item)}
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
          accessibilityLabel={`Cancel ${circle.title}`}
          accessibilityRole="button"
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
});
