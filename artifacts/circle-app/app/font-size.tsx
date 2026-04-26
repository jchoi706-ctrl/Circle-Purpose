import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { FontSizeLevel } from "@/contexts/AppContext";

const SIZE_OPTIONS: { id: FontSizeLevel; label: string; bodySize: number; headingSize: number; preview: string }[] = [
  { id: "default", label: "Default", bodySize: 17, headingSize: 24, preview: "A" },
  { id: "large", label: "Larger", bodySize: 20, headingSize: 28, preview: "A" },
  { id: "largest", label: "Largest", bodySize: 24, headingSize: 34, preview: "A" },
];

export default function FontSizeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateFontSizeLevel } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const current = user?.fontSizeLevel ?? "default";

  const select = (level: FontSizeLevel) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateFontSizeLevel(level);
  };

  const currentOption = SIZE_OPTIONS.find((o) => o.id === current) ?? SIZE_OPTIONS[0];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={26} color={colors.foreground} />
          <Text style={[styles.backLabel, { color: colors.foreground }]}>Back</Text>
        </Pressable>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Text Size</Text>
        <View style={{ width: 80 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 40 }]}>
        <Text style={[styles.intro, { color: colors.foreground, fontSize: 22, lineHeight: 32 }]}>
          Choose how large you want the text to appear throughout the app.
        </Text>
        <Text style={[styles.introSub, { color: colors.mutedForeground, fontSize: 17 }]}>
          The preview below updates as you tap each option.
        </Text>

        {/* Options */}
        <View style={styles.options}>
          {SIZE_OPTIONS.map((opt) => {
            const selected = current === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => select(opt.id)}
                style={[
                  styles.optionBtn,
                  {
                    backgroundColor: selected ? colors.primary : colors.card,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${opt.label} text size`}
              >
                <Text style={[styles.optionLetter, { color: selected ? colors.primaryForeground : colors.foreground, fontSize: opt.bodySize + 8 }]}>
                  {opt.preview}
                </Text>
                <Text style={[styles.optionLabel, { color: selected ? colors.primaryForeground : colors.foreground, fontSize: 17 }]}>
                  {opt.label}
                </Text>
                {selected && (
                  <Ionicons name="checkmark-circle" size={24} color={colors.primaryForeground} style={styles.check} />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Live preview */}
        <View style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.previewLabel, { color: colors.mutedForeground }]}>Live preview</Text>
          <Text style={[styles.previewHeading, { color: colors.foreground, fontSize: currentOption.headingSize }]}>
            Morning Watercolor
          </Text>
          <Text style={[styles.previewBody, { color: colors.mutedForeground, fontSize: currentOption.bodySize }]}>
            This is what your text will look like across the app. Choose the size that feels most comfortable to read.
          </Text>
          <View style={[styles.previewChip, { backgroundColor: colors.primary }]}>
            <Text style={[{ color: colors.primaryForeground, fontSize: currentOption.bodySize - 2, fontWeight: "700" }]}>
              Join Circle
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.saveBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          accessibilityRole="button" accessibilityLabel="Save and go back"
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save & Go Back</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 14, paddingBottom: 14, borderBottomWidth: 1,
  },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 4, minWidth: 80, minHeight: 48 },
  backLabel: { fontSize: 17, fontWeight: "600" },
  screenTitle: { fontSize: 20, fontWeight: "700" },
  scroll: { paddingHorizontal: 22, paddingTop: 24 },
  intro: { fontWeight: "700", marginBottom: 8 },
  introSub: { marginBottom: 28 },
  options: { gap: 14, marginBottom: 28 },
  optionBtn: {
    flexDirection: "row", alignItems: "center", gap: 16,
    padding: 22, borderRadius: 18, borderWidth: 2, minHeight: 76,
  },
  optionLetter: { fontWeight: "900", width: 44, textAlign: "center" },
  optionLabel: { fontWeight: "600", flex: 1 },
  check: { marginLeft: "auto" },
  previewCard: {
    borderRadius: 18, borderWidth: 1, padding: 22,
    gap: 12, marginBottom: 28,
  },
  previewLabel: { fontSize: 13, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5 },
  previewHeading: { fontWeight: "800", lineHeight: 38 },
  previewBody: { lineHeight: 30 },
  previewChip: { alignSelf: "flex-start", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16 },
  saveBtn: { minHeight: 62, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  saveBtnText: { fontSize: 20, fontWeight: "700" },
});
