import * as Haptics from "expo-haptics";
import React from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

interface Props {
  tooltipId: string;
  title: string;
  message: string;
}

export function TabTooltip({ tooltipId, title, message }: Props) {
  const colors = useColors();
  const { hasSeenTooltip, markTooltipSeen, user } = useApp();

  // Only show for seniors, only show once
  if (!user || user.role !== "senior" || hasSeenTooltip(tooltipId)) return null;

  const dismiss = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    markTooltipSeen(tooltipId);
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={dismiss}>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.mutedForeground }]}>{message}</Text>
          <Pressable
            onPress={dismiss}
            style={({ pressed }) => [styles.btn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Got it"
          >
            <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Got it</Text>
          </Pressable>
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
    justifyContent: "center",
    padding: 28,
  },
  card: {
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
  title: {
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 28,
  },
  message: {
    fontSize: 18,
    lineHeight: 28,
  },
  btn: {
    minHeight: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  btnText: {
    fontSize: 20,
    fontWeight: "700",
  },
});
