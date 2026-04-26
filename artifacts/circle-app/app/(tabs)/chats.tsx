import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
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
import { useFontScale } from "@/contexts/FontSizeContext";
import { HelpButton } from "@/components/HelpButton";
import { TabTooltip } from "@/components/TabTooltip";

function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) {
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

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

export function getUnreadCount(circle: Circle, lastSeenMessages: Record<string, number>): number {
  const lastSeen = lastSeenMessages[circle.id] ?? 0;
  return Math.max(0, circle.chatMessages.length - lastSeen);
}

export default function ChatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const fs = useFontScale();
  const { getJoinedCircles, user } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const joined = getJoinedCircles();
  const lastSeen = user?.lastSeenMessages ?? {};

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="chats"
        title="Group Chats"
        message="All your Circle group chats are here. Tap any conversation to open it and send a message to the group."
      />

      <View style={[styles.header, { paddingTop: topPad + 14, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground, fontSize: 24 * fs }]}>Chats</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
          Your Circle group chats
        </Text>
      </View>

      <FlatList
        data={joined}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const unread = getUnreadCount(item, lastSeen);
          return (
            <ChatRow
              circle={item}
              unread={unread}
              colors={colors}
              onPress={() => router.push({ pathname: "/chat/[id]", params: { id: item.id } })}
            />
          );
        }}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 },
        ]}
        ItemSeparatorComponent={() => (
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubble-ellipses-outline" size={64} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: 22 * fs }]}>No chats yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: 16 * fs }]}>
              You haven't joined any Circles yet. Join one to start chatting.
            </Text>
            <Pressable
              onPress={() => router.push("/(tabs)")}
              style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
              accessibilityRole="button"
              accessibilityLabel="Browse Circles"
            >
              <Text style={[styles.emptyBtnText, { color: colors.primaryForeground, fontSize: 17 * fs }]}>
                Browse Circles
              </Text>
            </Pressable>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <HelpButton />
    </View>
  );
}

function ChatRow({
  circle,
  unread,
  colors,
  onPress,
}: {
  circle: Circle;
  unread: number;
  colors: any;
  onPress: () => void;
}) {
  const lastMsg = circle.chatMessages[circle.chatMessages.length - 1];
  const tagColor = TAG_COLORS[circle.tag] ?? colors.primary;
  const hasUnread = unread > 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: hasUnread ? colors.primary + "08" : colors.background, opacity: pressed ? 0.85 : 1 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${circle.title} group chat${hasUnread ? `, ${unread} unread` : ""}`}
    >
      {/* Avatar */}
      <View style={[styles.avatar, { backgroundColor: tagColor + "22" }]}>
        <Ionicons name="people" size={24} color={tagColor} />
      </View>

      {/* Text content */}
      <View style={styles.rowContent}>
        <View style={styles.rowTop}>
          <Text style={[styles.circleName, { color: colors.foreground, fontWeight: hasUnread ? "800" : "600" }]} numberOfLines={1}>
            {circle.title}
          </Text>
          {lastMsg && (
            <Text style={[styles.timestamp, { color: hasUnread ? colors.primary : colors.mutedForeground, fontWeight: hasUnread ? "700" : "400" }]}>
              {formatTimestamp(lastMsg.timestamp)}
            </Text>
          )}
        </View>

        <View style={styles.rowBottom}>
          <View style={[styles.tag, { backgroundColor: tagColor + "18" }]}>
            <Text style={[styles.tagText, { color: tagColor }]}>{circle.activityType}</Text>
          </View>
          <Text
            style={[styles.preview, { color: hasUnread ? colors.foreground : colors.mutedForeground, fontWeight: hasUnread ? "600" : "400", flex: 1 }]}
            numberOfLines={1}
          >
            {lastMsg
              ? `${lastMsg.senderName}: ${lastMsg.text}`
              : "No messages yet — say hello!"}
          </Text>
          {hasUnread && (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={styles.badgeText}>{unread > 99 ? "99+" : unread}</Text>
            </View>
          )}
        </View>
      </View>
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
  list: { flexGrow: 1 },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 82 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 14,
    minHeight: 72,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  rowContent: { flex: 1, gap: 5 },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  circleName: { fontSize: 17, flex: 1 },
  timestamp: { fontSize: 13, flexShrink: 0 },
  rowBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    flexShrink: 0,
  },
  tagText: { fontSize: 12, fontWeight: "600" },
  preview: { fontSize: 14 },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    flexShrink: 0,
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: 40,
    gap: 16,
  },
  emptyTitle: { fontSize: 22, fontWeight: "700" },
  emptyText: { fontSize: 17, textAlign: "center", lineHeight: 26 },
  emptyBtn: {
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 16,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  emptyBtnText: { fontSize: 17, fontWeight: "700" },
});
