import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

type Phase = "attendance" | "review";

export function AttendancePrompt() {
  const colors = useColors();
  const { user, getPastJoinedCircles, markAttended, markAttendanceAnswered, submitSessionReview } = useApp();
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("attendance");
  const [reviewText, setReviewText] = useState("");

  if (!user) return null;

  const pending = getPastJoinedCircles().filter((c) => !dismissed.includes(c.id));
  if (pending.length === 0) return null;

  const circle = pending[0];
  const isStudent = user.role === "student";
  const dateStr = new Date(circle.date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const handleYes = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markAttended(circle.id);
    if (!isStudent) {
      // Senior confirms → show review prompt
      setPhase("review");
    } else {
      markAttendanceAnswered(circle.id);
      setDismissed((d) => [...d, circle.id]);
    }
  };

  const handleNo = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    markAttendanceAnswered(circle.id);
    setDismissed((d) => [...d, circle.id]);
    setPhase("attendance");
  };

  const handleReview = (rating: "great" | "okay" | "notgreat") => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    submitSessionReview(circle.id, rating, reviewText.trim() || undefined);
    markAttendanceAnswered(circle.id);
    setDismissed((d) => [...d, circle.id]);
    setPhase("attendance");
    setReviewText("");
  };

  return (
    <Modal transparent animationType="slide" visible onRequestClose={handleNo}>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>

          {phase === "attendance" ? (
            <>
              <View style={[styles.iconBadge, { backgroundColor: colors.primary + "18" }]}>
                <Text style={styles.iconText}>{isStudent ? "Check In" : "Confirm"}</Text>
              </View>
              <Text style={[styles.title, { color: colors.foreground }]}>
                {isStudent ? "Did you attend?" : "Did volunteers show up?"}
              </Text>
              <Text style={[styles.message, { color: colors.mutedForeground }]}>
                {isStudent
                  ? `"${circle.title}" was scheduled for ${dateStr}. Did you show up?`
                  : `"${circle.title}" was on ${dateStr}. Did the student volunteers attend?`}
              </Text>
              {isStudent ? (
                <Text style={[styles.sub, { color: colors.mutedForeground }]}>
                  This builds your reliability record — seniors can see you follow through.
                </Text>
              ) : (
                <Text style={[styles.sub, { color: colors.mutedForeground }]}>
                  Your confirmation helps verify volunteer hours. Hours are only logged when you confirm.
                </Text>
              )}
              <View style={styles.buttons}>
                <Pressable
                  onPress={handleNo}
                  style={({ pressed }) => [styles.btn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
                  accessibilityRole="button" accessibilityLabel="No"
                >
                  <Text style={[styles.btnText, { color: colors.foreground }]}>No</Text>
                </Pressable>
                <Pressable
                  onPress={handleYes}
                  style={({ pressed }) => [styles.btn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
                  accessibilityRole="button" accessibilityLabel="Yes"
                >
                  <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Yes, they were there</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <View style={[styles.iconBadge, { backgroundColor: colors.secondary }]}>
                <Text style={styles.iconText}>Rate Session</Text>
              </View>
              <Text style={[styles.title, { color: colors.foreground }]}>How was your session?</Text>
              <Text style={[styles.message, { color: colors.mutedForeground }]}>
                Your feedback helps our volunteers grow.
              </Text>

              <View style={styles.ratingRow}>
                <Pressable
                  onPress={() => handleReview("great")}
                  style={({ pressed }) => [styles.ratingBtn, { backgroundColor: colors.secondary, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
                  accessibilityRole="button" accessibilityLabel="Great"
                >
                  <View style={[styles.ratingIcon, { backgroundColor: "#4CAF7D22" }]}>
                    <Text style={styles.ratingEmoji}>Great</Text>
                  </View>
                  <View style={[styles.ratingFace, { backgroundColor: "#4CAF7D" }]}>
                    <Text style={styles.faceLine}>:)</Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => handleReview("okay")}
                  style={({ pressed }) => [styles.ratingBtn, { backgroundColor: colors.secondary, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
                  accessibilityRole="button" accessibilityLabel="Okay"
                >
                  <View style={[styles.ratingFace, { backgroundColor: "#F2A96A" }]}>
                    <Text style={styles.faceLine}>:|</Text>
                  </View>
                  <View style={[styles.ratingIcon, { backgroundColor: "#F2A96A22" }]}>
                    <Text style={styles.ratingEmoji}>Okay</Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => handleReview("notgreat")}
                  style={({ pressed }) => [styles.ratingBtn, { backgroundColor: colors.secondary, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
                  accessibilityRole="button" accessibilityLabel="Not great"
                >
                  <View style={[styles.ratingFace, { backgroundColor: "#E8622A" }]}>
                    <Text style={styles.faceLine}>:(</Text>
                  </View>
                  <View style={[styles.ratingIcon, { backgroundColor: "#E8622A22" }]}>
                    <Text style={styles.ratingEmoji}>Not great</Text>
                  </View>
                </Pressable>
              </View>

              <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Anything you want to share? (optional)</Text>
              <TextInput
                value={reviewText}
                onChangeText={setReviewText}
                style={[styles.reviewInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground }]}
                placeholder="Your thoughts are welcome..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={3}
              />
              <Pressable
                onPress={() => { markAttendanceAnswered(circle.id); setDismissed((d) => [...d, circle.id]); setPhase("attendance"); }}
                style={({ pressed }) => [styles.skipBtn, { opacity: pressed ? 0.7 : 1 }]}
                accessibilityRole="button" accessibilityLabel="Skip review"
              >
                <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip for now</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center", justifyContent: "flex-end",
    padding: 20, paddingBottom: 40,
  },
  card: {
    borderRadius: 24, borderWidth: 1, padding: 28, width: "100%", gap: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10,
  },
  iconBadge: { alignSelf: "center", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, marginBottom: 4 },
  iconText: { fontSize: 14, fontWeight: "700", color: "#E8622A" },
  title: { fontSize: 24, fontWeight: "800", textAlign: "center" },
  message: { fontSize: 17, lineHeight: 26, textAlign: "center" },
  sub: { fontSize: 14, lineHeight: 20, textAlign: "center" },
  buttons: { flexDirection: "row", gap: 12, marginTop: 6 },
  btn: { flex: 1, minHeight: 60, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 18, fontWeight: "700" },
  ratingRow: { flexDirection: "row", gap: 10, justifyContent: "center" },
  ratingBtn: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, alignItems: "center", gap: 10, minHeight: 80 },
  ratingIcon: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  ratingEmoji: { fontSize: 13, fontWeight: "700", color: "#333" },
  ratingFace: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  faceLine: { fontSize: 20, fontWeight: "900", color: "#fff" },
  fieldLabel: { fontSize: 15, fontWeight: "600" },
  reviewInput: {
    borderWidth: 1.5, borderRadius: 14, padding: 14, fontSize: 16,
    minHeight: 90, textAlignVertical: "top",
  },
  skipBtn: { alignItems: "center", paddingVertical: 8 },
  skipText: { fontSize: 15, fontWeight: "600" },
});
