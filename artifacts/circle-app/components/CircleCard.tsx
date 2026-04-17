import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { Circle, UserRole } from "@/contexts/AppContext";

const TAG_COLORS: Record<string, string> = {
  arts: "#E8622A",
  nature: "#4CAF7D",
  fitness: "#4CAF7D",
  social: "#5B8DD9",
  learning: "#9C6FDE",
  cooking: "#F2A96A",
  music: "#E8622A",
  tech: "#5B8DD9",
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

interface Props {
  circle: Circle;
  isJoined?: boolean;
  viewerRole?: UserRole;
  onPress: () => void;
}

export function CircleCard({ circle, isJoined, viewerRole, onPress }: Props) {
  const colors = useColors();
  const tagColor = TAG_COLORS[circle.tag] ?? colors.primary;
  const spotsLeft = circle.maxParticipants - circle.currentParticipants;
  const isFull = spotsLeft <= 0;

  // Role-based volunteer info
  const volunteersNeeded = Math.max(0, circle.volunteerMinimum - circle.studentParticipants);
  const showVolunteerBadge = circle.volunteerMinimum > 0;

  const volunteerLine = viewerRole === "student"
    ? volunteersNeeded > 0
      ? `${volunteersNeeded} more volunteer${volunteersNeeded === 1 ? "" : "s"} needed`
      : "Volunteer spots filled"
    : circle.volunteerMinimum > 0
      ? `${circle.studentParticipants} student${circle.studentParticipants === 1 ? "" : "s"} will be there to help`
      : null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${circle.title}, ${circle.activityType}, ${formatDate(circle.date)} at ${circle.time}. Tap to learn more.`}
    >
      <View style={styles.header}>
        <View style={[styles.tag, { backgroundColor: tagColor + "22" }]}>
          <Text style={[styles.tagText, { color: tagColor }]}>{circle.activityType}</Text>
        </View>
        {isJoined && (
          <View style={[styles.badge, { backgroundColor: colors.success }]}>
            <Text style={styles.badgeText}>Joined</Text>
          </View>
        )}
        {isFull && !isJoined && (
          <View style={[styles.badge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>Full</Text>
          </View>
        )}
        {showVolunteerBadge && viewerRole === "student" && volunteersNeeded > 0 && (
          <View style={[styles.badge, { backgroundColor: "#E8622A22" }]}>
            <Ionicons name="alert-circle-outline" size={12} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>Needs you</Text>
          </View>
        )}
      </View>

      <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
        {circle.title}
      </Text>

      <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
        {circle.description}
      </Text>

      <View style={styles.meta}>
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {formatDate(circle.date)} • {circle.time}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons
            name={circle.isVirtual ? "videocam-outline" : "location-outline"}
            size={16}
            color={colors.mutedForeground}
          />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]} numberOfLines={1}>
            {circle.isVirtual ? "Virtual" : circle.location.split(",")[0]}
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View style={styles.metaRow}>
          <Ionicons name="people-outline" size={16} color={colors.primary} />
          <Text style={[styles.footerText, { color: colors.primary }]}>
            {circle.currentParticipants}/{circle.maxParticipants} joined
          </Text>
        </View>

        {volunteerLine ? (
          <View style={[styles.metaRow, { backgroundColor: volunteersNeeded > 0 ? colors.primary + "12" : colors.muted, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 }]}>
            <Ionicons
              name={volunteersNeeded > 0 ? "school-outline" : "checkmark-circle-outline"}
              size={13}
              color={volunteersNeeded > 0 ? colors.primary : colors.success}
            />
            <Text style={[styles.volunteerText, { color: volunteersNeeded > 0 ? colors.primary : colors.mutedForeground }]}>
              {volunteerLine}
            </Text>
          </View>
        ) : (
          <View style={styles.metaRow}>
            <Ionicons name="person-outline" size={14} color={colors.mutedForeground} />
            <Text style={[styles.hostText, { color: colors.mutedForeground }]}>
              {circle.hostName}
            </Text>
            {circle.hostRole === "student" && (
              <View style={[styles.verifiedBadge, { backgroundColor: colors.primary + "22" }]}>
                <Text style={[styles.verifiedText, { color: colors.primary }]}>Student</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 10,
      },
      android: { elevation: 3 },
    }),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 8,
    flexWrap: "wrap",
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 26,
    marginBottom: 6,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 14,
  },
  meta: {
    gap: 6,
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    flex: 1,
  },
  footer: {
    borderTopWidth: 1,
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  footerText: {
    fontSize: 14,
    fontWeight: "600",
  },
  hostText: {
    fontSize: 13,
  },
  volunteerText: {
    fontSize: 12,
    fontWeight: "600",
  },
  verifiedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 4,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: "700",
  },
});
