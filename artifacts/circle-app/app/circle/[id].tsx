import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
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

function formatDateShort(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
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

  const [showJoinConfirm, setShowJoinConfirm] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showStudentCommitment, setShowStudentCommitment] = useState(false);
  const [guidelinesShown, setGuidelinesShown] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [chatOpen, setChatOpen] = useState(false);

  const circle = circles.find((c) => c.id === id);
  if (!circle) return null;

  const isJoined = user?.joinedCircles.includes(circle.id) ?? false;
  const isFull = circle.currentParticipants >= circle.maxParticipants && !isJoined;
  const isStudent = user?.role === "student";
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const dayName = new Date(circle.date).toLocaleDateString("en-US", { weekday: "long" });

  // Step 1: tap Join → show guidelines (if senior) or student commitment
  const handleJoinPress = () => {
    if (isFull) return;
    if (isStudent) {
      setShowStudentCommitment(true);
    } else {
      if (!guidelinesShown) {
        setGuidelinesShown(true);
      } else {
        setShowJoinConfirm(true);
      }
    }
  };

  // Step 2: after guidelines → show confirmation modal
  const handleGuidelinesAccept = () => {
    setShowJoinConfirm(true);
  };

  // Step 3 (student): after commitment → show confirmation modal
  const handleStudentCommit = () => {
    setShowStudentCommitment(false);
    if (!guidelinesShown) {
      setGuidelinesShown(true);
    } else {
      setShowJoinConfirm(true);
    }
  };

  // Final: confirm join
  const confirmJoin = () => {
    setShowJoinConfirm(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    joinCircle(circle.id);
    setConfirmed(true);
  };

  const handleLeavePress = () => {
    setShowLeaveConfirm(true);
  };

  const confirmLeave = () => {
    setShowLeaveConfirm(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    leaveCircle(circle.id);
    router.back();
  };

  const handleSend = () => {
    if (!messageText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage(circle.id, messageText.trim());
    setMessageText("");
  };

  // Confirmation screen after joining
  if (confirmed) {
    const confirmMsg = isStudent
      ? `You've committed to "${circle.title}" on ${dayName} at ${circle.time}. Seniors are counting on you — thank you for showing up.`
      : `You're signing up for "${circle.title}" on ${dayName} at ${circle.time}. A reminder will be sent to you the morning of.`;

    return (
      <View style={[styles.confirmRoot, { backgroundColor: colors.background }]}>
        <View style={[styles.confirmCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.confirmIcon, { backgroundColor: colors.success }]}>
            <Ionicons name="checkmark" size={40} color="#fff" />
          </View>
          <Text style={[styles.confirmTitle, { color: colors.foreground }]}>You're in!</Text>
          <Text style={[styles.confirmSub, { color: colors.mutedForeground }]}>{confirmMsg}</Text>
          <View style={[styles.confirmDetail, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.confirmDetailText, { color: colors.foreground }]}>{circle.title}</Text>
            <Text style={[styles.confirmDetailSub, { color: colors.mutedForeground }]}>
              {formatDateFull(circle.date)} at {circle.time}
            </Text>
          </View>
          <Pressable
            onPress={() => { setConfirmed(false); setChatOpen(true); }}
            style={({ pressed }) => [styles.confirmBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Open group chat"
          >
            <Text style={[styles.confirmBtnText, { color: colors.primaryForeground }]}>Open Group Chat</Text>
          </Pressable>
          <Pressable
            onPress={() => { setConfirmed(false); router.push("/(tabs)/schedule"); }}
            style={({ pressed }) => [styles.confirmBtnSecondary, { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="View my schedule"
          >
            <Text style={[styles.confirmBtnSecText, { color: colors.foreground }]}>View My Schedule</Text>
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.confirmBtnBack, { opacity: pressed ? 0.7 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={18} color={colors.mutedForeground} />
            <Text style={[styles.confirmBtnBackText, { color: colors.mutedForeground }]}>Back to feed</Text>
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
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.topBtn} accessibilityLabel="Go back" accessibilityRole="button">
          <Ionicons name="chevron-back" size={26} color={colors.foreground} />
          <Text style={[styles.backLabel, { color: colors.foreground }]}>Back</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // No-op alert for MVP
          }}
          style={[styles.topBtn, { justifyContent: "flex-end" }]}
          accessibilityLabel="Report this Circle"
          accessibilityRole="button"
        >
          <Ionicons name="flag-outline" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 120 }]}
        showsVerticalScrollIndicator={false}
      >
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

        {/* Join explanation (plain language) */}
        {!isJoined && !isFull && (
          <View style={[styles.joinExplain, { backgroundColor: colors.secondary, borderColor: colors.primary + "44" }]}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={[styles.joinExplainText, { color: colors.foreground }]}>
              {isStudent
                ? "Joining means committing to attend reliably — seniors are counting on you to show up."
                : "When you join, you'll be added to the group and sent a reminder before it starts."}
            </Text>
          </View>
        )}

        {/* Guidelines banner (after first tap for seniors) */}
        {guidelinesShown && !isJoined && !isStudent && (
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
              onPress={handleGuidelinesAccept}
              style={({ pressed }) => [styles.guidelinesBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="I understand, continue"
            >
              <Text style={[styles.guidelinesBtnText, { color: colors.primaryForeground }]}>I Understand — Continue</Text>
            </Pressable>
            <Pressable
              onPress={() => setGuidelinesShown(false)}
              style={styles.guidelinesBackBtn}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={16} color={colors.mutedForeground} />
              <Text style={[styles.guidelinesBackText, { color: colors.mutedForeground }]}>No thanks, go back</Text>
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
            value={circle.isVirtual ? "Virtual (link sent after joining)" : circle.location}
            colors={colors}
          />
          <InfoCard
            icon="people"
            label="Participants"
            value={`${circle.currentParticipants}/${circle.maxParticipants} joined`}
            colors={colors}
          />
          {circle.volunteerMinimum > 0 && (
            <InfoCard
              icon="school"
              label="Volunteers"
              value={`${circle.studentParticipants}/${circle.volunteerMinimum} student volunteers`}
              colors={colors}
            />
          )}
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
              onPress={() => setChatOpen((o) => !o)}
              style={[styles.chatToggle, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              accessibilityRole="button"
              accessibilityLabel={chatOpen ? "Close group chat" : "Open group chat"}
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
                  <View key={msg.id} style={[styles.msgRow, { borderBottomColor: colors.border }]}>
                    <Text style={[styles.msgSender, { color: colors.primary }]}>{msg.senderName}</Text>
                    <Text style={[styles.msgText, { color: colors.foreground }]}>{msg.text}</Text>
                    <Text style={[styles.msgTime, { color: colors.mutedForeground }]}>{formatTime(msg.timestamp)}</Text>
                  </View>
                ))}
                <View style={[styles.chatInputRow, { borderTopColor: colors.border }]}>
                  <TextInput
                    value={messageText}
                    onChangeText={setMessageText}
                    style={[
                      styles.chatInput,
                      { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground },
                    ]}
                    placeholder="Type a message..."
                    placeholderTextColor={colors.mutedForeground}
                    returnKeyType="send"
                    onSubmitEditing={handleSend}
                  />
                  <Pressable
                    onPress={handleSend}
                    style={[styles.sendBtn, { backgroundColor: colors.primary }]}
                    accessibilityRole="button"
                    accessibilityLabel="Send message"
                  >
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
            onPress={handleLeavePress}
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Leave this Circle"
          >
            <Text style={[styles.actionBtnText, { color: colors.mutedForeground }]}>Leave Circle</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleJoinPress}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: isFull ? colors.muted : colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
            disabled={isFull}
            accessibilityRole="button"
            accessibilityLabel={isFull ? "Circle is full" : "Join this Circle"}
          >
            <Text style={[styles.actionBtnText, { color: isFull ? colors.mutedForeground : colors.primaryForeground }]}>
              {isFull ? "Circle is Full" : "Join Circle"}
            </Text>
          </Pressable>
        )}
      </View>

      {/* Student Commitment Modal */}
      <Modal visible={showStudentCommitment} transparent animationType="slide" onRequestClose={() => setShowStudentCommitment(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="people" size={36} color={colors.primary} style={{ alignSelf: "center" }} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>A quick reminder</Text>
            <Text style={[styles.modalMsg, { color: colors.mutedForeground }]}>
              Seniors are counting on you to show up. By joining, you're making a commitment to attend reliably. Please only join if you can genuinely make it.
            </Text>
            <Pressable
              onPress={handleStudentCommit}
              style={({ pressed }) => [styles.modalBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="I understand, continue to join"
            >
              <Text style={[styles.modalBtnText, { color: colors.primaryForeground }]}>I understand — continue</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowStudentCommitment(false)}
              style={({ pressed }) => [styles.modalBtnSecondary, { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={18} color={colors.foreground} />
              <Text style={[styles.modalBtnSecText, { color: colors.foreground }]}>No, go back</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Join Confirmation Modal */}
      <Modal visible={showJoinConfirm} transparent animationType="fade" onRequestClose={() => setShowJoinConfirm(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Confirm joining</Text>
            <Text style={[styles.modalMsg, { color: colors.mutedForeground }]}>
              {isStudent
                ? `Join "${circle.title}" on ${formatDateShort(circle.date)} at ${circle.time}?`
                : `You're signing up for "${circle.title}" on ${formatDateShort(circle.date)} at ${circle.time}. A reminder will be sent the morning of.`}
            </Text>
            <Pressable
              onPress={confirmJoin}
              style={({ pressed }) => [styles.modalBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="Yes, join this Circle"
            >
              <Text style={[styles.modalBtnText, { color: colors.primaryForeground }]}>Yes, join Circle</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowJoinConfirm(false)}
              style={({ pressed }) => [styles.modalBtnSecondary, { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="No, go back"
            >
              <Text style={[styles.modalBtnSecText, { color: colors.foreground }]}>No, go back</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Leave Confirmation Modal */}
      <Modal visible={showLeaveConfirm} transparent animationType="fade" onRequestClose={() => setShowLeaveConfirm(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Leave this Circle?</Text>
            <Text style={[styles.modalMsg, { color: colors.mutedForeground }]}>
              {`You'll be removed from "${circle.title}". You can always rejoin later.`}
            </Text>
            <Pressable
              onPress={() => setShowLeaveConfirm(false)}
              style={({ pressed }) => [styles.modalBtn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="No, stay in this Circle"
            >
              <Text style={[styles.modalBtnText, { color: colors.foreground }]}>No, stay in Circle</Text>
            </Pressable>
            <Pressable
              onPress={confirmLeave}
              style={({ pressed }) => [styles.modalBtnSecondary, { borderColor: colors.destructive, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="Yes, leave this Circle"
            >
              <Text style={[styles.modalBtnSecText, { color: colors.destructive }]}>Yes, leave Circle</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  confirmBtnBack: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 8 },
  confirmBtnBackText: { fontSize: 16 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  topBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minWidth: 70,
    minHeight: 48,
  },
  backLabel: { fontSize: 17, fontWeight: "600" },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  titleBlock: { marginBottom: 16, gap: 8 },
  tag: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  tagText: { fontSize: 13, fontWeight: "700" },
  circleTitle: { fontSize: 26, fontWeight: "800", lineHeight: 34 },
  hostRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  hostName: { fontSize: 15 },
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  verifiedText: { fontSize: 12, fontWeight: "700" },
  joinExplain: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  joinExplainText: { flex: 1, fontSize: 15, lineHeight: 22 },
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
  guidelinesBackBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 6 },
  guidelinesBackText: { fontSize: 15 },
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
  msgRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  msgSender: { fontSize: 14, fontWeight: "700" },
  msgText: { fontSize: 16, lineHeight: 24 },
  msgTime: { fontSize: 12 },
  chatInputRow: { flexDirection: "row", gap: 10, padding: 12, borderTopWidth: 1, alignItems: "center" },
  chatInput: { flex: 1, minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 16 },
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
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  modalCard: {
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
  modalTitle: { fontSize: 24, fontWeight: "800", textAlign: "center" },
  modalMsg: { fontSize: 17, lineHeight: 26, textAlign: "center" },
  modalBtn: { minHeight: 60, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  modalBtnText: { fontSize: 19, fontWeight: "700" },
  modalBtnSecondary: {
    minHeight: 60,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  modalBtnSecText: { fontSize: 19, fontWeight: "700" },
});
