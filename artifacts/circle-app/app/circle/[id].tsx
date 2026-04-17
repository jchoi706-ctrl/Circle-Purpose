import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

function formatDateFull(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

function formatTime(ts: string) {
  const d = new Date(ts);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export default function CircleDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles, user, joinCircle, leaveCircle, sendMessage } = useApp();
  const [confirmed, setConfirmed] = useState(false);
  const [guidelinesShown, setGuidelinesShown] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [chatOpen, setChatOpen] = useState(false);

  const circle = circles.find((c) => c.id === id);
  if (!circle) return null;

  const isJoined = user?.joinedCircles.includes(circle.id) ?? false;
  const isFull = circle.currentParticipants >= circle.maxParticipants && !isJoined;
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleJoin = () => {
    if (isFull) return;
    if (!guidelinesShown) {
      setGuidelinesShown(true);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    joinCircle(circle.id);
    setConfirmed(true);
  };

  const handleLeave = () => {
    Alert.alert(
      "Leave this Circle?",
      `You'll be removed from "${circle.title}".`,
      [
        { text: "Stay", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            leaveCircle(circle.id);
            router.back();
          },
        },
      ],
    );
  };

  const handleSend = () => {
    if (!messageText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage(circle.id, messageText.trim());
    setMessageText("");
  };

  // Confirmation screen
  if (confirmed) {
    const dayName = new Date(circle.date).toLocaleDateString("en-US", { weekday: "long" });
    return (
      <View style={[styles.confirmRoot, { backgroundColor: colors.background }]}>
        <View style={[styles.confirmCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.confirmIcon, { backgroundColor: colors.success }]}>
            <Ionicons name="checkmark" size={40} color="#fff" />
          </View>
          <Text style={[styles.confirmTitle, { color: colors.foreground }]}>You're in!</Text>
          <Text style={[styles.confirmSub, { color: colors.mutedForeground }]}>
            See you {dayName} at {circle.time}. We'll remind you the morning of.
          </Text>
          <View style={[styles.confirmDetail, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.confirmDetailText, { color: colors.foreground }]}>{circle.title}</Text>
            <Text style={[styles.confirmDetailSub, { color: colors.mutedForeground }]}>
              {formatDateFull(circle.date)} at {circle.time}
            </Text>
          </View>
          <Pressable
            onPress={() => { setConfirmed(false); setChatOpen(true); }}
            style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.confirmBtnText, { color: colors.primaryForeground }]}>Open Group Chat</Text>
          </Pressable>
          <Pressable
            onPress={() => { setConfirmed(false); router.push("/(tabs)/schedule"); }}
            style={[styles.confirmBtnSecondary, { borderColor: colors.border }]}
          >
            <Text style={[styles.confirmBtnSecText, { color: colors.foreground }]}>View My Schedule</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header bar */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={28} color={colors.foreground} />
        </Pressable>
        <Pressable
          onPress={() => Alert.alert("Reported", "Thank you — our team will review this.")}
          style={styles.reportBtn}
          accessibilityLabel="Report"
        >
          <Ionicons name="flag-outline" size={22} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 120 }]} showsVerticalScrollIndicator={false}>
        {/* Tag & title */}
        <View style={styles.titleBlock}>
          <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.tagText, { color: colors.primary }]}>{circle.activityType}</Text>
          </View>
          <Text style={[styles.circleTitle, { color: colors.foreground }]}>{circle.title}</Text>
          <View style={styles.hostRow}>
            <Ionicons name="person-circle-outline" size={20} color={colors.mutedForeground} />
            <Text style={[styles.hostName, { color: colors.mutedForeground }]}>Hosted by {circle.hostName}</Text>
            {circle.hostRole === "student" && (
              <View style={[styles.verifiedBadge, { backgroundColor: colors.primary + "22" }]}>
                <Ionicons name="shield-checkmark" size={12} color={colors.primary} />
                <Text style={[styles.verifiedText, { color: colors.primary }]}>Verified Student</Text>
              </View>
            )}
          </View>
        </View>

        {/* Guidelines banner */}
        {guidelinesShown && !isJoined && (
          <View style={[styles.guidelinesBanner, { backgroundColor: colors.secondary, borderColor: colors.primary }]}>
            <Text style={[styles.guidelinesTitle, { color: colors.primary }]}>First Session Guidelines</Text>
            <Text style={[styles.guidelinesText, { color: colors.foreground }]}>
              {"\u2022"} Be on time — others are counting on you.{"\n"}
              {"\u2022"} Introduce yourself at the start.{"\n"}
              {"\u2022"} Listen with patience and respect.{"\n"}
              {"\u2022"} Keep conversation uplifting and inclusive.{"\n"}
              {"\u2022"} Contact info is shared only if both parties agree.
            </Text>
            <Pressable
              onPress={() => { setGuidelinesShown(false); handleJoin(); }}
              style={[styles.guidelinesBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.guidelinesBtnText, { color: colors.primaryForeground }]}>I Understand — Join Circle</Text>
            </Pressable>
          </View>
        )}

        {/* Info cards */}
        <View style={styles.infoGrid}>
          <InfoCard icon="calendar" label="Date" value={formatDateFull(circle.date)} colors={colors} />
          <InfoCard icon="time" label="Time" value={circle.time} colors={colors} />
          <InfoCard
            icon={circle.isVirtual ? "videocam" : "location"}
            label={circle.isVirtual ? "Format" : "Location"}
            value={circle.isVirtual ? "Virtual (link after joining)" : circle.location}
            colors={colors}
          />
          <InfoCard
            icon="people"
            label="Participants"
            value={`${circle.currentParticipants}/${circle.maxParticipants} joined`}
            colors={colors}
          />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About this Circle</Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>{circle.description}</Text>
        </View>

        {/* Chat */}
        {isJoined && (
          <View style={styles.section}>
            <Pressable
              onPress={() => { setChatOpen((o) => !o); }}
              style={[styles.chatToggle, { backgroundColor: colors.secondary, borderColor: colors.border }]}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
              <Text style={[styles.chatToggleText, { color: colors.foreground }]}>
                Group Chat ({circle.chatMessages.length})
              </Text>
              <Ionicons name={chatOpen ? "chevron-up" : "chevron-down"} size={20} color={colors.mutedForeground} />
            </Pressable>

            {chatOpen && (
              <View style={[styles.chatBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {circle.chatMessages.length === 0 && (
                  <Text style={[styles.chatEmpty, { color: colors.mutedForeground }]}>
                    No messages yet. Be the first to say hello!
                  </Text>
                )}
                {circle.chatMessages.map((msg) => (
                  <View key={msg.id} style={styles.msgRow}>
                    <Text style={[styles.msgSender, { color: colors.primary }]}>{msg.senderName}</Text>
                    <Text style={[styles.msgText, { color: colors.foreground }]}>{msg.text}</Text>
                    <Text style={[styles.msgTime, { color: colors.mutedForeground }]}>{formatTime(msg.timestamp)}</Text>
                  </View>
                ))}
                <View style={[styles.chatInputRow, { borderTopColor: colors.border }]}>
                  <TextInput
                    value={messageText}
                    onChangeText={setMessageText}
                    style={[styles.chatInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground }]}
                    placeholder="Type a message..."
                    placeholderTextColor={colors.mutedForeground}
                    returnKeyType="send"
                    onSubmitEditing={handleSend}
                  />
                  <Pressable onPress={handleSend} style={[styles.sendBtn, { backgroundColor: colors.primary }]}>
                    <Ionicons name="send" size={18} color={colors.primaryForeground} />
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Action button */}
      <View style={[styles.actionBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 16 }]}>
        {isJoined ? (
          <Pressable
            onPress={handleLeave}
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.muted, opacity: pressed ? 0.8 : 1 }]}
            accessibilityLabel="Leave Circle"
          >
            <Text style={[styles.actionBtnText, { color: colors.mutedForeground }]}>Leave Circle</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleJoin}
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: isFull ? colors.muted : colors.primary, opacity: pressed ? 0.85 : 1 }]}
            disabled={isFull}
            accessibilityLabel={isFull ? "Circle is full" : "Join Circle"}
          >
            <Text style={[styles.actionBtnText, { color: isFull ? colors.mutedForeground : colors.primaryForeground }]}>
              {isFull ? "Circle is Full" : "Join Circle"}
            </Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function InfoCard({ icon, label, value, colors }: { icon: string; label: string; value: string; colors: any }) {
  return (
    <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Ionicons name={icon as any} size={20} color={colors.primary} />
      <View style={styles.infoText}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  confirmRoot: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  confirmCard: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 14,
  },
  confirmIcon: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  confirmTitle: { fontSize: 30, fontWeight: "800" },
  confirmSub: { fontSize: 17, textAlign: "center", lineHeight: 26 },
  confirmDetail: { width: "100%", padding: 18, borderRadius: 16, gap: 4 },
  confirmDetailText: { fontSize: 18, fontWeight: "700" },
  confirmDetailSub: { fontSize: 15 },
  confirmBtn: { width: "100%", minHeight: 60, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  confirmBtnText: { fontSize: 19, fontWeight: "700" },
  confirmBtnSecondary: { width: "100%", minHeight: 56, borderRadius: 18, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  confirmBtnSecText: { fontSize: 17, fontWeight: "600" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  reportBtn: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  titleBlock: { marginBottom: 22, gap: 8 },
  tag: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  tagText: { fontSize: 13, fontWeight: "700" },
  circleTitle: { fontSize: 26, fontWeight: "800", lineHeight: 34 },
  hostRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  hostName: { fontSize: 15 },
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  verifiedText: { fontSize: 12, fontWeight: "700" },
  guidelinesBanner: {
    borderRadius: 18,
    borderWidth: 2,
    padding: 20,
    marginBottom: 20,
    gap: 12,
  },
  guidelinesTitle: { fontSize: 18, fontWeight: "700" },
  guidelinesText: { fontSize: 16, lineHeight: 26 },
  guidelinesBtn: { minHeight: 56, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  guidelinesBtnText: { fontSize: 17, fontWeight: "700" },
  infoGrid: { gap: 10, marginBottom: 24 },
  infoCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 16, borderRadius: 16, borderWidth: 1 },
  infoText: { flex: 1 },
  infoLabel: { fontSize: 13, fontWeight: "500", marginBottom: 2 },
  infoValue: { fontSize: 16, fontWeight: "600", lineHeight: 22 },
  section: { marginBottom: 22 },
  sectionTitle: { fontSize: 20, fontWeight: "700", marginBottom: 10 },
  description: { fontSize: 17, lineHeight: 28 },
  chatToggle: { flexDirection: "row", alignItems: "center", gap: 10, padding: 16, borderRadius: 16, borderWidth: 1 },
  chatToggleText: { flex: 1, fontSize: 16, fontWeight: "600" },
  chatBox: { borderRadius: 16, borderWidth: 1, marginTop: 10, overflow: "hidden" },
  chatEmpty: { padding: 20, textAlign: "center", fontSize: 16 },
  msgRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#e5e5e5" },
  msgSender: { fontSize: 14, fontWeight: "700" },
  msgText: { fontSize: 16, lineHeight: 24 },
  msgTime: { fontSize: 12 },
  chatInputRow: { flexDirection: "row", gap: 10, padding: 12, borderTopWidth: 1, alignItems: "center" },
  chatInput: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  sendBtn: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  actionBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  actionBtn: { minHeight: 62, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  actionBtnText: { fontSize: 20, fontWeight: "700" },
});
