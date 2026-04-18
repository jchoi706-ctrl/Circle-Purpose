import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

function formatTime(ts: string) {
  const d = new Date(ts);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatDate(ts: string) {
  const d = new Date(ts);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  if (isToday) return "Today";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles, user, sendMessage, markMessagesRead } = useApp();

  const [messageText, setMessageText] = useState("");
  const listRef = useRef<FlatList>(null);

  // Mark all messages read when this screen is opened
  useEffect(() => {
    if (id) markMessagesRead(id as string);
  }, [id]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const circle = circles.find((c) => c.id === id);
  if (!circle || !user) return null;

  const isJoined = user.joinedCircles.includes(circle.id);

  const handleSend = () => {
    const text = messageText.trim();
    if (!text) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage(circle.id, text);
    setMessageText("");
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  };

  const messages = circle.chatMessages;

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 8,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityLabel="Back to Circle details"
          accessibilityRole="button"
        >
          <Ionicons name="chevron-back" size={26} color={colors.foreground} />
          <Text style={[styles.backLabel, { color: colors.foreground }]}>Back</Text>
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
            {circle.title}
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Group Chat · {circle.currentParticipants} members
          </Text>
        </View>

        <View style={{ width: 72 }} />
      </View>

      {/* Message list */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: 16 },
        ]}
        onLayout={() => messages.length > 0 && listRef.current?.scrollToEnd({ animated: false })}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="chatbubble-ellipses-outline" size={52} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No messages yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Be the first to say hello to the group!
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const isMe = item.senderId === user.id;
          const prevMsg = index > 0 ? messages[index - 1] : null;
          const showDateDivider =
            !prevMsg ||
            formatDate(item.timestamp) !== formatDate(prevMsg.timestamp);
          const senderRole = item.senderId.startsWith("student") ? "student" : "senior";

          return (
            <>
              {showDateDivider && (
                <View style={styles.dateDivider}>
                  <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
                  <Text style={[styles.dateLabel, { color: colors.mutedForeground, backgroundColor: colors.background }]}>
                    {formatDate(item.timestamp)}
                  </Text>
                  <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
                </View>
              )}
              <View style={[styles.msgWrap, isMe && styles.msgWrapMe]}>
                {!isMe && (
                  <View style={[styles.avatar, { backgroundColor: colors.primary + "22" }]}>
                    <Text style={[styles.avatarText, { color: colors.primary }]}>
                      {item.senderName.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={[styles.msgCol, isMe && styles.msgColMe]}>
                  {!isMe && (
                    <View style={styles.senderRow}>
                      <Text style={[styles.senderName, { color: colors.foreground }]}>
                        {item.senderName}
                      </Text>
                      <View
                        style={[
                          styles.roleBadge,
                          {
                            backgroundColor:
                              senderRole === "student"
                                ? colors.primary + "22"
                                : colors.accent + "44",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.roleBadgeText,
                            {
                              color:
                                senderRole === "student" ? colors.primary : colors.accent,
                            },
                          ]}
                        >
                          {senderRole === "student" ? "Student" : "Senior"}
                        </Text>
                      </View>
                    </View>
                  )}
                  <View
                    style={[
                      styles.bubble,
                      isMe
                        ? { backgroundColor: colors.primary }
                        : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.bubbleText,
                        { color: isMe ? colors.primaryForeground : colors.foreground },
                      ]}
                    >
                      {item.text}
                    </Text>
                  </View>
                  <Text style={[styles.timeLabel, { color: colors.mutedForeground }, isMe && { textAlign: "right" }]}>
                    {formatTime(item.timestamp)}
                  </Text>
                </View>
              </View>
            </>
          );
        }}
        showsVerticalScrollIndicator={false}
      />

      {/* Input bar */}
      {isJoined ? (
        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: bottomPad + 10,
            },
          ]}
        >
          <TextInput
            value={messageText}
            onChangeText={setMessageText}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="Type a message..."
            placeholderTextColor={colors.mutedForeground}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            multiline
            maxLength={500}
            accessibilityLabel="Message input"
          />
          <Pressable
            onPress={handleSend}
            style={({ pressed }) => [
              styles.sendBtn,
              { backgroundColor: messageText.trim() ? colors.primary : colors.muted, opacity: pressed ? 0.85 : 1 },
            ]}
            disabled={!messageText.trim()}
            accessibilityLabel="Send message"
            accessibilityRole="button"
          >
            <Ionicons
              name="send"
              size={20}
              color={messageText.trim() ? colors.primaryForeground : colors.mutedForeground}
            />
          </Pressable>
        </View>
      ) : (
        <View
          style={[
            styles.joinNote,
            { backgroundColor: colors.secondary, borderTopColor: colors.border, paddingBottom: bottomPad + 10 },
          ]}
        >
          <Ionicons name="lock-closed-outline" size={18} color={colors.mutedForeground} />
          <Text style={[styles.joinNoteText, { color: colors.mutedForeground }]}>
            Join this Circle to send messages
          </Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    minWidth: 72,
    minHeight: 48,
  },
  backLabel: { fontSize: 17, fontWeight: "600" },
  headerCenter: { flex: 1, alignItems: "center", paddingHorizontal: 8 },
  headerTitle: { fontSize: 17, fontWeight: "700", textAlign: "center" },
  headerSub: { fontSize: 13, marginTop: 2, textAlign: "center" },
  list: { paddingHorizontal: 16, paddingTop: 16, flexGrow: 1 },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 14,
  },
  emptyTitle: { fontSize: 22, fontWeight: "700" },
  emptyText: { fontSize: 17, textAlign: "center", lineHeight: 26 },
  dateDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 16,
  },
  dateLine: { flex: 1, height: 1 },
  dateLabel: {
    fontSize: 13,
    fontWeight: "600",
    paddingHorizontal: 8,
  },
  msgWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    marginBottom: 14,
  },
  msgWrapMe: { flexDirection: "row-reverse" },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: { fontSize: 16, fontWeight: "700" },
  msgCol: { maxWidth: "72%", gap: 4 },
  msgColMe: { alignItems: "flex-end" },
  senderRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  senderName: { fontSize: 14, fontWeight: "700" },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  roleBadgeText: { fontSize: 11, fontWeight: "700" },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 20,
  },
  bubbleText: { fontSize: 16, lineHeight: 24 },
  timeLabel: { fontSize: 12, marginTop: 2 },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 130,
    borderWidth: 1.5,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 17,
  },
  sendBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  joinNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  joinNoteText: { fontSize: 16 },
});
