import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

export function AttendancePrompt() {
  const colors = useColors();
  const { user, getPastJoinedCircles, markAttended, markAttendanceAnswered } = useApp();
  const [dismissed, setDismissed] = useState<string[]>([]);

  if (!user || user.role !== "student") return null;

  const pending = getPastJoinedCircles().filter((c) => !dismissed.includes(c.id));
  if (pending.length === 0) return null;

  const circle = pending[0];

  const handleYes = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markAttended(circle.id);
    markAttendanceAnswered(circle.id);
    setDismissed((d) => [...d, circle.id]);
  };

  const handleNo = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    markAttendanceAnswered(circle.id);
    setDismissed((d) => [...d, circle.id]);
  };

  return (
    <Modal transparent animationType="slide" visible onRequestClose={handleNo}>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.emoji]}>📋</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Did you attend?</Text>
          <Text style={[styles.message, { color: colors.mutedForeground }]}>
            {`"${circle.title}" was scheduled for ${new Date(circle.date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}. Did you show up?`}
          </Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>
            This helps build your reliability record — seniors can see you follow through.
          </Text>
          <View style={styles.buttons}>
            <Pressable
              onPress={handleNo}
              style={({ pressed }) => [styles.btn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="No, I didn't attend"
            >
              <Text style={[styles.btnText, { color: colors.foreground }]}>No</Text>
            </Pressable>
            <Pressable
              onPress={handleYes}
              style={({ pressed }) => [styles.btn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="Yes, I attended"
            >
              <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Yes, I was there</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 28,
    width: "100%",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  emoji: {
    fontSize: 32,
    textAlign: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
  },
  message: {
    fontSize: 17,
    lineHeight: 26,
    textAlign: "center",
  },
  sub: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
  },
  btn: {
    flex: 1,
    minHeight: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: {
    fontSize: 18,
    fontWeight: "700",
  },
});
