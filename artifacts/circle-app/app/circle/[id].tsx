import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { useFontScale } from "@/contexts/FontSizeContext";

function formatDateFull(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}
function formatDateShort(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export default function CircleDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const fs = useFontScale();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles, user, joinCircle, leaveCircle } = useApp();

  const [showJoinConfirm, setShowJoinConfirm] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showStudentCommitment, setShowStudentCommitment] = useState(false);
  const [showGuidelinesModal, setShowGuidelinesModal] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const joiningRef = useRef(false);

  const circle = circles.find((c) => c.id === id);
  if (!circle) return null;

  const isJoined = user?.joinedCircles.includes(circle.id) ?? false;
  const isFull = circle.currentParticipants >= circle.maxParticipants && !isJoined;
  const isStudent = user?.role === "student";
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const dayName = new Date(circle.date).toLocaleDateString("en-US", { weekday: "long" });

  // Tap Join → show appropriate first modal
  const handleJoinPress = () => {
    if (isFull) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isStudent) {
      setShowStudentCommitment(true);
    } else {
      setShowGuidelinesModal(true);
    }
  };

  // Student: accepted commitment → show join confirm
  const handleStudentCommit = () => {
    setShowStudentCommitment(false);
    setTimeout(() => setShowJoinConfirm(true), 150);
  };

  // Senior: accepted guidelines → show join confirm
  const handleGuidelinesAccept = () => {
    setShowGuidelinesModal(false);
    setTimeout(() => setShowJoinConfirm(true), 150);
  };

  // Final: confirm join — ref guard prevents double execution
  const confirmJoin = () => {
    if (joiningRef.current) return;
    joiningRef.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowJoinConfirm(false);
    joinCircle(circle.id);
    setTimeout(() => {
      setConfirmed(true);
      joiningRef.current = false;
    }, 100);
  };

  const handleLeavePress = () => setShowLeaveConfirm(true);
  const confirmLeave = () => {
    setShowLeaveConfirm(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    leaveCircle(circle.id);
    router.back();
  };

  // Confirmation screen after joining
  if (confirmed) {
    const confirmMsg = isStudent
      ? `You've committed to "${circle.title}" on ${dayName} at ${circle.time}. Seniors are counting on you — thank you for showing up.`
      : `You're signed up for "${circle.title}" on ${dayName} at ${circle.time}. A reminder will be sent the morning of.`;
    return (
      <View style={[styles.confirmRoot, { backgroundColor: colors.background }]}>
        <View style={[styles.confirmCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.confirmIcon, { backgroundColor: colors.success }]}>
            <Ionicons name="checkmark" size={40} color="#fff" />
          </View>
          <Text style={[styles.confirmTitle, { color: colors.foreground, fontSize: 30 * fs }]}>You're in!</Text>
          <Text style={[styles.confirmSub, { color: colors.mutedForeground, fontSize: 17 * fs }]}>{confirmMsg}</Text>
          <View style={[styles.confirmDetail, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.confirmDetailText, { color: colors.foreground, fontSize: 18 * fs }]}>{circle.title}</Text>
            <Text style={[styles.confirmDetailSub, { color: colors.mutedForeground, fontSize: 15 * fs }]}>
              {formatDateFull(circle.date)} at {circle.time}
            </Text>
          </View>
          <Pressable
            onPress={() => { setConfirmed(false); router.push({ pathname: "/chat/[id]", params: { id: circle.id } }); }}
            style={({ pressed }) => [styles.confirmBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button" accessibilityLabel="Open group chat"
          >
            <Text style={[styles.confirmBtnText, { color: colors.primaryForeground, fontSize: 19 * fs }]}>Open Group Chat</Text>
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.confirmBtnBack, { opacity: pressed ? 0.7 : 1 }]}
            accessibilityRole="button" accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={18} color={colors.mutedForeground} />
            <Text style={[styles.confirmBtnBackText, { color: colors.mutedForeground, fontSize: 16 * fs }]}>Back to feed</Text>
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
          <Text style={[styles.backLabel, { color: colors.foreground, fontSize: 17 * fs }]}>Back</Text>
        </Pressable>
        <Pressable
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          style={[styles.topBtn, { justifyContent: "flex-end" }]}
          accessibilityLabel="Report this Circle" accessibilityRole="button"
        >
          <Ionicons name="flag-outline" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 120 }]} showsVerticalScrollIndicator={false}>
        {/* Tag & title */}
        <View style={styles.titleBlock}>
          <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.tagText, { color: colors.primary, fontSize: 13 * fs }]}>{circle.activityType}</Text>
          </View>
          {circle.language && circle.language !== "English" && (
            <View style={[styles.langBadge, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
              <Text style={[styles.tagText, { color: colors.primary, fontSize: 13 * fs }]}>{circle.language}</Text>
            </View>
          )}
          <Text style={[styles.circleTitle, { color: colors.foreground, fontSize: 26 * fs }]}>{circle.title}</Text>
          <View style={styles.hostRow}>
            <Ionicons name="person-circle-outline" size={20} color={colors.mutedForeground} />
            <Text style={[styles.hostName, { color: colors.mutedForeground, fontSize: 15 * fs }]}>Hosted by {circle.hostName}</Text>
            {circle.hostRole === "student" && (
              <View style={[styles.verifiedBadge, { backgroundColor: colors.primary + "22" }]}>
                <Ionicons name="shield-checkmark" size={12} color={colors.primary} />
                <Text style={[styles.verifiedText, { color: colors.primary, fontSize: 12 * fs }]}>Verified Student</Text>
              </View>
            )}
          </View>
        </View>

        {/* Info cards */}
        <View style={styles.infoGrid}>
          <InfoCard icon="calendar" label="Date" value={formatDateFull(circle.date)} colors={colors} fs={fs} />
          <InfoCard icon="time" label="Time" value={circle.time} colors={colors} fs={fs} />
          <InfoCard icon={circle.isVirtual ? "videocam" : "location"} label={circle.isVirtual ? "Format" : "Location"} value={circle.isVirtual ? "Virtual (link sent after joining)" : circle.location} colors={colors} fs={fs} />
          <InfoCard icon="people" label="Participants" value={`${circle.currentParticipants}/${circle.maxParticipants} joined`} colors={colors} fs={fs} />
          {circle.volunteerMinimum > 0 && (
            <InfoCard icon="school" label="Volunteers" value={`${circle.studentParticipants}/${circle.volunteerMinimum} student volunteers`} colors={colors} fs={fs} />
          )}
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: 20 * fs }]}>About this Circle</Text>
          <Text style={[styles.description, { color: colors.mutedForeground, fontSize: 17 * fs }]}>{circle.description}</Text>
        </View>

        {/* Chat shortcut */}
        {isJoined && (
          <View style={styles.section}>
            <Pressable
              onPress={() => router.push({ pathname: "/chat/[id]", params: { id: circle.id } })}
              style={({ pressed }) => [styles.chatToggle, { backgroundColor: colors.secondary, borderColor: colors.primary + "55", opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="Open group chat"
            >
              <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
              <Text style={[styles.chatToggleText, { color: colors.foreground, fontSize: 16 * fs }]}>
                Group Chat{circle.chatMessages.length > 0 ? ` (${circle.chatMessages.length})` : ""}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Action button */}
      <View style={[styles.actionBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 16 }]}>
        {isJoined ? (
          <Pressable
            onPress={handleLeavePress}
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button" accessibilityLabel="Leave this Circle"
          >
            <Text style={[styles.actionBtnText, { color: colors.mutedForeground, fontSize: 20 * fs }]}>Leave Circle</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleJoinPress}
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: isFull ? colors.muted : colors.primary, opacity: pressed ? 0.85 : 1 }]}
            disabled={isFull}
            accessibilityRole="button" accessibilityLabel={isFull ? "Circle is full" : "Join this Circle"}
          >
            <Text style={[styles.actionBtnText, { color: isFull ? colors.mutedForeground : colors.primaryForeground, fontSize: 20 * fs }]}>
              {isFull ? "Circle is Full" : "Join Circle"}
            </Text>
          </Pressable>
        )}
      </View>

      {/* Senior Guidelines Modal */}
      <Modal visible={showGuidelinesModal} transparent animationType="slide" onRequestClose={() => setShowGuidelinesModal(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="star-circle" size={38} color={colors.primary} style={{ alignSelf: "center" }} />
            <Text style={[styles.modalTitle, { color: colors.foreground, fontSize: 24 * fs }]}>Before you join</Text>
            <Text style={[styles.modalMsg, { color: colors.mutedForeground, fontSize: 15 * fs, textAlign: "left" }]}>
              {"• Be on time — others are counting on you.\n• Introduce yourself at the start.\n• Listen with patience and respect.\n• Keep conversation uplifting and inclusive.\n• Contact info is shared only if both parties agree."}
            </Text>
            <Pressable
              onPress={handleGuidelinesAccept}
              style={({ pressed }) => [styles.modalBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="I understand, continue"
            >
              <Text style={[styles.modalBtnText, { color: colors.primaryForeground, fontSize: 19 * fs }]}>I Understand — Continue</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowGuidelinesModal(false)}
              style={({ pressed }) => [styles.modalBtnSecondary, { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="Go back"
            >
              <Text style={[styles.modalBtnSecText, { color: colors.foreground, fontSize: 17 * fs }]}>No thanks, go back</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Student Commitment Modal */}
      <Modal visible={showStudentCommitment} transparent animationType="slide" onRequestClose={() => setShowStudentCommitment(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="people" size={36} color={colors.primary} style={{ alignSelf: "center" }} />
            <Text style={[styles.modalTitle, { color: colors.foreground, fontSize: 24 * fs }]}>A quick reminder</Text>
            <Text style={[styles.modalMsg, { color: colors.mutedForeground, fontSize: 17 * fs }]}>
              Seniors are counting on you to show up. By joining, you're making a commitment to attend reliably. Please only join if you can genuinely make it.
            </Text>
            <Pressable
              onPress={handleStudentCommit}
              style={({ pressed }) => [styles.modalBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="I understand, continue to join"
            >
              <Text style={[styles.modalBtnText, { color: colors.primaryForeground, fontSize: 19 * fs }]}>I understand — continue</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowStudentCommitment(false)}
              style={({ pressed }) => [styles.modalBtnSecondary, { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={18} color={colors.foreground} />
              <Text style={[styles.modalBtnSecText, { color: colors.foreground, fontSize: 17 * fs }]}>No, go back</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Join Confirmation Modal */}
      <Modal visible={showJoinConfirm} transparent animationType="fade" onRequestClose={() => setShowJoinConfirm(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground, fontSize: 24 * fs }]}>Confirm joining</Text>
            <Text style={[styles.modalMsg, { color: colors.mutedForeground, fontSize: 17 * fs }]}>
              {isStudent
                ? `Join "${circle.title}" on ${formatDateShort(circle.date)} at ${circle.time}?`
                : `You're signing up for "${circle.title}" on ${formatDateShort(circle.date)} at ${circle.time}. A reminder will be sent the morning of.`}
            </Text>
            <Pressable
              onPress={confirmJoin}
              style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              accessibilityRole="button" accessibilityLabel="Yes, join this Circle"
            >
              <Text style={[styles.modalBtnText, { color: colors.primaryForeground, fontSize: 19 * fs }]}>Yes, join Circle</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowJoinConfirm(false)}
              style={({ pressed }) => [styles.modalBtnSecondary, { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="No, go back"
            >
              <Text style={[styles.modalBtnSecText, { color: colors.foreground, fontSize: 17 * fs }]}>No, go back</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Leave Confirmation Modal */}
      <Modal visible={showLeaveConfirm} transparent animationType="fade" onRequestClose={() => setShowLeaveConfirm(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground, fontSize: 24 * fs }]}>Leave this Circle?</Text>
            <Text style={[styles.modalMsg, { color: colors.mutedForeground, fontSize: 17 * fs }]}>
              {`You'll be removed from "${circle.title}". You can always rejoin later.`}
            </Text>
            <Pressable
              onPress={() => setShowLeaveConfirm(false)}
              style={({ pressed }) => [styles.modalBtn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="No, stay in this Circle"
            >
              <Text style={[styles.modalBtnText, { color: colors.foreground, fontSize: 19 * fs }]}>No, stay in Circle</Text>
            </Pressable>
            <Pressable
              onPress={confirmLeave}
              style={({ pressed }) => [styles.modalBtnSecondary, { borderColor: colors.destructive, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="Yes, leave this Circle"
            >
              <Text style={[styles.modalBtnSecText, { color: colors.destructive, fontSize: 19 * fs }]}>Yes, leave Circle</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function InfoCard({ icon, label, value, colors, fs }: { icon: string; label: string; value: string; colors: any; fs: number }) {
  return (
    <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Ionicons name={icon as any} size={20} color={colors.primary} />
      <View style={styles.infoText}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground, fontSize: 13 * fs }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.foreground, fontSize: 16 * fs }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  confirmRoot: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  confirmCard: { width: "100%", borderRadius: 24, borderWidth: 1, padding: 28, alignItems: "center", gap: 14 },
  confirmIcon: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  confirmTitle: { fontWeight: "800" },
  confirmSub: { textAlign: "center", lineHeight: 26 },
  confirmDetail: { width: "100%", padding: 18, borderRadius: 16, gap: 4 },
  confirmDetailText: { fontWeight: "700" },
  confirmDetailSub: {},
  confirmBtn: { width: "100%", minHeight: 60, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  confirmBtnText: { fontWeight: "700" },
  confirmBtnBack: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 8 },
  confirmBtnBackText: {},
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, paddingBottom: 12, borderBottomWidth: 1 },
  topBtn: { flexDirection: "row", alignItems: "center", gap: 4, minWidth: 70, minHeight: 48 },
  backLabel: { fontWeight: "600" },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  titleBlock: { marginBottom: 16, gap: 8 },
  tag: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  langBadge: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  tagText: { fontWeight: "700" },
  circleTitle: { fontWeight: "800", lineHeight: 34 },
  hostRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  hostName: {},
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  verifiedText: { fontWeight: "700" },
  infoGrid: { gap: 10, marginBottom: 24 },
  infoCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 16, borderRadius: 16, borderWidth: 1 },
  infoText: { flex: 1 },
  infoLabel: { fontWeight: "500", marginBottom: 2 },
  infoValue: { fontWeight: "600", lineHeight: 22 },
  section: { marginBottom: 22 },
  sectionTitle: { fontWeight: "700", marginBottom: 10 },
  description: { lineHeight: 28 },
  chatToggle: { flexDirection: "row", alignItems: "center", gap: 10, padding: 16, borderRadius: 16, borderWidth: 1 },
  chatToggleText: { flex: 1, fontWeight: "600" },
  actionBar: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  actionBtn: { minHeight: 62, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  actionBtnText: { fontWeight: "700" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center", padding: 28 },
  modalCard: { borderRadius: 24, borderWidth: 1, padding: 28, width: "100%", gap: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 10 },
  modalTitle: { fontWeight: "800", textAlign: "center" },
  modalMsg: { lineHeight: 26, textAlign: "center" },
  modalBtn: { minHeight: 60, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  modalBtnText: { fontWeight: "700" },
  modalBtnSecondary: { minHeight: 60, borderRadius: 16, borderWidth: 1.5, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6 },
  modalBtnSecText: { fontWeight: "700" },
});
