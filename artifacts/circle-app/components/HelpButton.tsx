import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const FAQ = [
  {
    q: "What is a Circle?",
    a: "A Circle is a small group activity — like a painting session, chess afternoon, or walking group — led by a student volunteer. You can join any Circle that matches your interests.",
  },
  {
    q: "How do I join a Circle?",
    a: "Tap any Circle card on the Home screen, then tap the large 'Join Circle' button. You'll see a confirmation right away.",
  },
  {
    q: "Can I cancel after joining?",
    a: "Yes. Go to My Circles or Schedule, find the Circle, and tap 'Cancel.' You'll be asked to confirm before we remove you.",
  },
  {
    q: "What is the chat for?",
    a: "Each Circle has a group chat once you join. You can message other participants — great for asking questions before the session.",
  },
  {
    q: "Are the students verified?",
    a: "Yes! All student volunteers have a verified badge. They confirmed their .edu email when signing up.",
  },
  {
    q: "Is my personal contact info shared?",
    a: "No. Your contact info is never shared automatically. Both parties must choose to share after a session together.",
  },
  {
    q: "How do I report a problem?",
    a: "On any Circle or chat screen, tap the flag icon in the corner to report a concern. All reports are reviewed by our team.",
  },
];

export function HelpButton() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);

  const open = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setVisible(true);
  };
  const close = () => setVisible(false);

  return (
    <>
      <Pressable
        onPress={open}
        style={[
          styles.button,
          { backgroundColor: colors.card, borderColor: colors.border, bottom: insets.bottom + 90 },
        ]}
        accessibilityLabel="Help"
        accessibilityRole="button"
      >
        <Ionicons name="help" size={24} color={colors.primary} />
      </Pressable>

      <Modal visible={visible} animationType="slide" presentationStyle="formSheet" onRequestClose={close}>
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Help & FAQ</Text>
            <Pressable onPress={close} style={styles.closeBtn} accessibilityLabel="Close help">
              <Ionicons name="close" size={26} color={colors.foreground} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content}>
            {FAQ.map((item, i) => (
              <View key={i} style={[styles.faqItem, { borderBottomColor: colors.border }]}>
                <Text style={[styles.question, { color: colors.foreground }]}>{item.q}</Text>
                <Text style={[styles.answer, { color: colors.mutedForeground }]}>{item.a}</Text>
              </View>
            ))}
            <Pressable
              onPress={() => {
                close();
                Alert.alert("Report Submitted", "Thank you. Our team will review this shortly.");
              }}
              style={[styles.reportBtn, { backgroundColor: colors.muted }]}
            >
              <Ionicons name="flag-outline" size={20} color={colors.destructive} />
              <Text style={[styles.reportText, { color: colors.destructive }]}>Report a Problem</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    right: 18,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 100,
  },
  modal: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
  },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  faqItem: {
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  question: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
    lineHeight: 24,
  },
  answer: {
    fontSize: 16,
    lineHeight: 24,
  },
  reportBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 18,
    borderRadius: 14,
    marginTop: 24,
  },
  reportText: {
    fontSize: 17,
    fontWeight: "600",
  },
});
