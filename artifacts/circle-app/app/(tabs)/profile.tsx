import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { INTERESTS } from "@/contexts/AppContext";
import { HelpButton } from "@/components/HelpButton";
import { TabTooltip } from "@/components/TabTooltip";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, getJoinedCircles } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const joinedCount = getJoinedCircles().length;
  const attendedCount = user?.attendedCircles.length ?? 0;

  const myInterests = INTERESTS.filter((i) => user?.interests.includes(i.id));

  const handleReset = () => {
    Alert.alert(
      "Reset Profile?",
      "This will clear all your data and return you to the welcome screen.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await AsyncStorage.multiRemove(["circle_user", "circle_circles"]);
            Alert.alert("Done", "Your profile has been reset. Restart the app to see the changes.");
          },
        },
      ],
    );
  };

  if (!user) return null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="profile"
        title="Your Profile"
        message="This is your personal page. Here you can see your interests, availability, and the Circles you've attended. Tap Edit to make changes."
      />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 20, paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar / Name */}
        <View style={styles.hero}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.name, { color: colors.foreground }]}>{user.name}</Text>
          <View style={[styles.roleBadge, { backgroundColor: user.isStudent ? colors.primary : colors.secondary }]}>
            <Ionicons
              name={user.isStudent ? "school" : "person"}
              size={14}
              color={user.isStudent ? colors.primaryForeground : colors.primary}
            />
            <Text style={[styles.roleText, { color: user.isStudent ? colors.primaryForeground : colors.primary }]}>
              {user.isStudent ? "Verified Student" : "Senior"}
            </Text>
          </View>
          {user.bio ? (
            <Text style={[styles.bio, { color: colors.mutedForeground }]}>{user.bio}</Text>
          ) : null}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard label="Circles Joined" value={joinedCount} colors={colors} />
          <StatCard label="Sessions Attended" value={attendedCount} colors={colors} />
        </View>

        {/* Interests */}
        {myInterests.length > 0 && (
          <Section title="My Interests" colors={colors}>
            <View style={styles.interestWrap}>
              {myInterests.map((i) => (
                <View key={i.id} style={[styles.interestChip, { backgroundColor: colors.secondary }]}>
                  <Ionicons name={i.icon as any} size={16} color={colors.primary} />
                  <Text style={[styles.interestLabel, { color: colors.foreground }]}>{i.label}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* Availability */}
        {user.availability.length > 0 && (
          <Section title="My Availability" colors={colors}>
            <View style={styles.availRow}>
              {user.availability.map((slot) => (
                <View key={slot} style={[styles.availChip, { backgroundColor: colors.primary + "1a" }]}>
                  <Text style={[styles.availText, { color: colors.primary }]}>
                    {slot.charAt(0).toUpperCase() + slot.slice(1)}
                  </Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* Safety */}
        <Section title="Safety & Privacy" colors={colors}>
          <View style={[styles.safetyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="shield-checkmark-outline" size={24} color={colors.success} />
            <View style={styles.safetyText}>
              <Text style={[styles.safetyTitle, { color: colors.foreground }]}>Your data is private</Text>
              <Text style={[styles.safetyDesc, { color: colors.mutedForeground }]}>
                Contact info is never shared automatically. You control what others see.
              </Text>
            </View>
          </View>
        </Section>

        {/* Reset */}
        <Pressable
          onPress={handleReset}
          style={[styles.resetBtn, { borderColor: colors.border }]}
          accessibilityRole="button"
          accessibilityLabel="Reset Profile"
        >
          <Ionicons name="refresh-outline" size={18} color={colors.destructive} />
          <Text style={[styles.resetText, { color: colors.destructive }]}>Reset Profile</Text>
        </Pressable>
      </ScrollView>
      <HelpButton />
    </View>
  );
}

function StatCard({ label, value, colors }: { label: string; value: number; colors: any }) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.statNum, { color: colors.primary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function Section({ title, children, colors }: { title: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 22 },
  hero: { alignItems: "center", marginBottom: 28, gap: 10 },
  avatar: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 38, fontWeight: "800" },
  name: { fontSize: 28, fontWeight: "800" },
  roleBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  roleText: { fontSize: 14, fontWeight: "700" },
  bio: { fontSize: 16, textAlign: "center", lineHeight: 24, paddingHorizontal: 20 },
  statsRow: { flexDirection: "row", gap: 14, marginBottom: 28 },
  statCard: { flex: 1, borderRadius: 18, borderWidth: 1, padding: 18, alignItems: "center", gap: 4 },
  statNum: { fontSize: 34, fontWeight: "800" },
  statLabel: { fontSize: 14, textAlign: "center" },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  interestWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  interestChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  interestLabel: { fontSize: 15, fontWeight: "500" },
  availRow: { flexDirection: "row", gap: 10 },
  availChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14 },
  availText: { fontSize: 16, fontWeight: "600" },
  safetyCard: { flexDirection: "row", alignItems: "flex-start", gap: 14, padding: 18, borderRadius: 16, borderWidth: 1 },
  safetyText: { flex: 1 },
  safetyTitle: { fontSize: 16, fontWeight: "700", marginBottom: 4 },
  safetyDesc: { fontSize: 14, lineHeight: 20 },
  resetBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 18, borderRadius: 16, borderWidth: 1, marginTop: 8 },
  resetText: { fontSize: 17, fontWeight: "600" },
});
