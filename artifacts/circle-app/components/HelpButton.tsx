import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
    a: "Scroll down in this Help screen and tap 'Report a Problem.' You can describe what happened and our team will review it.",
  },
];

const REPORT_CATEGORIES = [
  { id: "technical", label: "Technical Issue", icon: "settings-outline" },
  { id: "behavior", label: "Inappropriate Behavior", icon: "warning-outline" },
  { id: "unsafe", label: "I felt unsafe", icon: "shield-outline" },
  { id: "other", label: "Something else", icon: "ellipsis-horizontal-outline" },
];

type Screen = "faq" | "report" | "submitted";

export function HelpButton() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [screen, setScreen] = useState<Screen>("faq");
  const [category, setCategory] = useState<string | null>(null);
  const [reportText, setReportText] = useState("");

  const open = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setScreen("faq");
    setCategory(null);
    setReportText("");
    setVisible(true);
  };

  const close = () => setVisible(false);

  const goToReport = () => {
    setScreen("report");
    setCategory(null);
    setReportText("");
  };

  const submitReport = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setScreen("submitted");
  };

  const closeAndReset = () => {
    setVisible(false);
    setScreen("faq");
    setCategory(null);
    setReportText("");
  };

  return (
    <>
      <Pressable
        onPress={open}
        style={[
          styles.button,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            bottom: Platform.OS === "web" ? 90 + 34 : insets.bottom + 90,
          },
        ]}
        accessibilityLabel="Help"
        accessibilityRole="button"
      >
        <Ionicons name="help" size={24} color={colors.primary} />
      </Pressable>

      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="formSheet"
        onRequestClose={close}
      >
        <KeyboardAvoidingView
          style={[styles.modal, { backgroundColor: colors.background }]}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {/* ── FAQ screen ── */}
          {screen === "faq" && (
            <>
              <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                <Text style={[styles.modalTitle, { color: colors.foreground }]}>Help & FAQ</Text>
                <Pressable
                  onPress={close}
                  style={styles.closeBtn}
                  accessibilityLabel="Close help"
                  accessibilityRole="button"
                >
                  <Ionicons name="close" size={26} color={colors.foreground} />
                </Pressable>
              </View>
              <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {FAQ.map((item, i) => (
                  <View key={i} style={[styles.faqItem, { borderBottomColor: colors.border }]}>
                    <Text style={[styles.question, { color: colors.foreground }]}>{item.q}</Text>
                    <Text style={[styles.answer, { color: colors.mutedForeground }]}>{item.a}</Text>
                  </View>
                ))}

                <Pressable
                  onPress={goToReport}
                  style={[styles.reportBtn, { backgroundColor: colors.muted }]}
                  accessibilityRole="button"
                  accessibilityLabel="Report a problem"
                >
                  <Ionicons name="flag-outline" size={20} color={colors.destructive} />
                  <Text style={[styles.reportText, { color: colors.destructive }]}>Report a Problem</Text>
                </Pressable>
              </ScrollView>
            </>
          )}

          {/* ── Report form screen ── */}
          {screen === "report" && (
            <>
              <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                <Pressable
                  onPress={() => setScreen("faq")}
                  style={styles.backBtn}
                  accessibilityLabel="Back to Help"
                  accessibilityRole="button"
                >
                  <Ionicons name="chevron-back" size={26} color={colors.foreground} />
                  <Text style={[styles.backLabel, { color: colors.foreground }]}>Back</Text>
                </Pressable>
                <Text style={[styles.modalTitle, { color: colors.foreground }]}>Report a Problem</Text>
                <View style={{ width: 80 }} />
              </View>

              <ScrollView
                contentContainerStyle={[styles.content, { paddingBottom: 40 }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text style={[styles.formLabel, { color: colors.foreground }]}>
                  What kind of problem is this?
                </Text>
                <View style={styles.categoryGrid}>
                  {REPORT_CATEGORIES.map((cat) => {
                    const selected = category === cat.id;
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          setCategory(cat.id);
                        }}
                        style={[
                          styles.categoryBtn,
                          {
                            backgroundColor: selected ? colors.primary : colors.card,
                            borderColor: selected ? colors.primary : colors.border,
                          },
                        ]}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        accessibilityLabel={cat.label}
                      >
                        <Ionicons
                          name={cat.icon as any}
                          size={24}
                          color={selected ? colors.primaryForeground : colors.primary}
                        />
                        <Text
                          style={[
                            styles.categoryLabel,
                            { color: selected ? colors.primaryForeground : colors.foreground },
                          ]}
                        >
                          {cat.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.formLabel, { color: colors.foreground, marginTop: 24 }]}>
                  Describe what happened
                </Text>
                <TextInput
                  value={reportText}
                  onChangeText={setReportText}
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      color: colors.foreground,
                    },
                  ]}
                  placeholder="Tell us what went wrong. There is no wrong answer."
                  placeholderTextColor={colors.mutedForeground}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  accessibilityLabel="Describe what happened"
                />

                <Pressable
                  onPress={submitReport}
                  disabled={!category}
                  style={({ pressed }) => [
                    styles.submitBtn,
                    {
                      backgroundColor: category ? colors.primary : colors.muted,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Submit report"
                >
                  <Text
                    style={[
                      styles.submitBtnText,
                      { color: category ? colors.primaryForeground : colors.mutedForeground },
                    ]}
                  >
                    Submit Report
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setScreen("faq")}
                  style={({ pressed }) => [
                    styles.cancelBtn,
                    { borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel and go back"
                >
                  <Ionicons name="chevron-back" size={18} color={colors.foreground} />
                  <Text style={[styles.cancelBtnText, { color: colors.foreground }]}>
                    Cancel — go back
                  </Text>
                </Pressable>
              </ScrollView>
            </>
          )}

          {/* ── Submitted confirmation screen ── */}
          {screen === "submitted" && (
            <View style={styles.submittedWrap}>
              <View style={[styles.submittedIcon, { backgroundColor: colors.success }]}>
                <Ionicons name="checkmark" size={44} color="#fff" />
              </View>
              <Text style={[styles.submittedTitle, { color: colors.foreground }]}>
                Thank you for letting us know
              </Text>
              <Text style={[styles.submittedMsg, { color: colors.mutedForeground }]}>
                We take every report seriously and will follow up if needed. Your safety and comfort in Circle matters to us.
              </Text>
              <Pressable
                onPress={closeAndReset}
                style={({ pressed }) => [
                  styles.submitBtn,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1, marginTop: 10 },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Back to Home"
              >
                <Text style={[styles.submitBtnText, { color: colors.primaryForeground }]}>
                  Back to Home
                </Text>
              </Pressable>
            </View>
          )}
        </KeyboardAvoidingView>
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
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 20, fontWeight: "700" },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    minWidth: 80,
    minHeight: 44,
  },
  backLabel: { fontSize: 17, fontWeight: "600" },
  content: { padding: 20, paddingBottom: 60 },
  faqItem: {
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  question: { fontSize: 18, fontWeight: "700", marginBottom: 8, lineHeight: 24 },
  answer: { fontSize: 16, lineHeight: 24 },
  reportBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 18,
    borderRadius: 14,
    marginTop: 24,
    minHeight: 58,
  },
  reportText: { fontSize: 17, fontWeight: "600" },
  formLabel: { fontSize: 18, fontWeight: "700", marginBottom: 12, lineHeight: 26 },
  categoryGrid: { gap: 12 },
  categoryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    minHeight: 62,
  },
  categoryLabel: { fontSize: 17, fontWeight: "600", flex: 1 },
  textArea: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    fontSize: 17,
    lineHeight: 26,
    minHeight: 150,
    marginBottom: 24,
  },
  submitBtn: {
    minHeight: 62,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  submitBtnText: { fontSize: 19, fontWeight: "700" },
  cancelBtn: {
    minHeight: 62,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  cancelBtnText: { fontSize: 19, fontWeight: "600" },
  submittedWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 20,
  },
  submittedIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
  },
  submittedTitle: { fontSize: 26, fontWeight: "800", textAlign: "center", lineHeight: 34 },
  submittedMsg: { fontSize: 18, lineHeight: 28, textAlign: "center" },
});
