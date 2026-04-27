import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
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
import { useApp, INTERESTS, Credential } from "@/contexts/AppContext";
import { useFontScale } from "@/contexts/FontSizeContext";
import { HelpButton } from "@/components/HelpButton";
import { TabTooltip } from "@/components/TabTooltip";

// ── Mini bar chart ───────────────────────────────────────────
function MonthBar({ label, value, maxVal, colors }: { label: string; value: number; maxVal: number; colors: any }) {
  const pct = maxVal > 0 ? value / maxVal : 0;
  return (
    <View style={{ alignItems: "center", gap: 4 }}>
      <Text style={{ fontSize: 12, color: colors.foreground, fontWeight: "600" }}>{value > 0 ? value.toFixed(0) : ""}</Text>
      <View style={{ width: 28, height: 80, backgroundColor: colors.border, borderRadius: 6, overflow: "hidden", justifyContent: "flex-end" }}>
        <View style={{ width: "100%", height: `${Math.max(pct * 100, 4)}%`, backgroundColor: colors.primary, borderRadius: 6 }} />
      </View>
      <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{label}</Text>
    </View>
  );
}

function buildMonthlyActivity(attendedCircles: string[], circles: any[]) {
  const now = new Date();
  const months: { label: string; key: string; hours: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short" });
    months.push({ label, key, hours: 0 });
  }
  attendedCircles.forEach((cid) => {
    const c = circles.find((x: any) => x.id === cid);
    if (!c) return;
    const monthKey = c.date?.substring(0, 7);
    const bucket = months.find((m) => m.key === monthKey);
    if (bucket) bucket.hours += (c.duration ?? 60) / 60;
  });
  return months;
}

// ── Credential modal ─────────────────────────────────────────
function AddCredentialModal({ visible, onClose, onAdd, colors }: { visible: boolean; onClose: () => void; onAdd: (c: Omit<Credential, "id">) => void; colors: any }) {
  const [title, setTitle] = useState("");
  const [org, setOrg] = useState("");
  const [expiry, setExpiry] = useState("");

  const submit = () => {
    if (!title.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAdd({ title: title.trim(), org: org.trim() || undefined, expiry: expiry.trim() || undefined });
    setTitle(""); setOrg(""); setExpiry("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.modalRoot, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
          <Pressable onPress={onClose} style={styles.modalCancel}><Text style={[styles.modalCancelText, { color: colors.primary }]}>Cancel</Text></Pressable>
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add Credential</Text>
          <Pressable onPress={submit} style={[styles.modalSave, { backgroundColor: colors.primary }]}>
            <Text style={[styles.modalSaveText, { color: colors.primaryForeground }]}>Add</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 22, gap: 16 }}>
          <View>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Credential Title *</Text>
            <TextInput
              value={title} onChangeText={setTitle} placeholder="e.g. Yoga Instructor, CPR Certified"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            />
          </View>
          <View>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Issuing Organization (optional)</Text>
            <TextInput
              value={org} onChangeText={setOrg} placeholder="e.g. American Red Cross"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            />
          </View>
          <View>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Expiry Date (optional)</Text>
            <TextInput
              value={expiry} onChangeText={setExpiry} placeholder="e.g. Dec 2027"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            />
          </View>
          <Text style={[{ fontSize: 13, color: colors.mutedForeground, lineHeight: 18 }]}>
            Credentials are self-reported and not verified by Circle.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

// ── Main component ───────────────────────────────────────────
export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const fs = useFontScale();
  const { user, getJoinedCircles, circles, getVolunteerHours, getAttendanceHistory, addCredential, removeCredential } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [showAddCred, setShowAddCred] = useState(false);

  const joinedCount = getJoinedCircles().length;
  const attendedCount = user?.attendedCircles.length ?? 0;
  const myInterests = INTERESTS.filter((i) => user?.interests.includes(i.id));
  const isStudent = user?.isStudent ?? false;

  // Analytics
  const totalHours = parseFloat(getVolunteerHours().toFixed(1));
  const history = getAttendanceHistory();
  const monthlyData = user ? buildMonthlyActivity(user.attendedCircles, circles) : [];
  const maxMonthHours = Math.max(...monthlyData.map((m) => m.hours), 1);
  // Unique participants: estimate from attended circles
  const uniquePeople = history.reduce((sum, r) => sum + (r.circle?.currentParticipants ?? 0), 0);

  const handleReset = () => {
    Alert.alert("Reset Profile?", "This will clear all your data and return you to the welcome screen.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset", style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await AsyncStorage.multiRemove(["circle_user", "circle_circles"]);
          Alert.alert("Done", "Your profile has been reset. Restart the app to see the changes.");
        },
      },
    ]);
  };

  if (!user) return null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <TabTooltip
        tooltipId="profile"
        title="Your Profile"
        message="This is your personal page. Here you can see your interests, credentials, and activity. Tap Edit to make changes."
      />
      <AddCredentialModal visible={showAddCred} onClose={() => setShowAddCred(false)} onAdd={addCredential} colors={colors} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 20, paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar / Name */}
        <View style={styles.hero}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.name, { color: colors.foreground, fontSize: 26 * fs }]}>{user.name}</Text>
          <View style={[styles.roleBadge, { backgroundColor: isStudent ? colors.primary : colors.secondary }]}>
            <Ionicons name={isStudent ? "school" : "person"} size={14} color={isStudent ? colors.primaryForeground : colors.primary} />
            <Text style={[styles.roleText, { color: isStudent ? colors.primaryForeground : colors.primary }]}>
              {isStudent ? "Verified Student" : "Senior"}
            </Text>
          </View>
          {/* Language badges */}
          {user.languages?.length > 0 && (
            <View style={styles.langRow}>
              {user.languages.map((l) => (
                <View key={l} style={[styles.langPill, { backgroundColor: colors.secondary }]}>
                  <Ionicons name="chatbubble-ellipses-outline" size={12} color={colors.primary} />
                  <Text style={[styles.langText, { color: colors.primary }]}>{l}</Text>
                </View>
              ))}
            </View>
          )}
          {user.bio ? <Text style={[styles.bio, { color: colors.mutedForeground, fontSize: 16 * fs }]}>{user.bio}</Text> : null}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard label="Circles Joined" value={joinedCount} colors={colors} />
          <StatCard label="Sessions Attended" value={attendedCount} colors={colors} />
        </View>

        {/* Impact / Activity */}
        <Section title={isStudent ? "My Impact" : "My Activity"} colors={colors}>
          <View style={[styles.impactCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.impactRow}>
              <View style={styles.impactStat}>
                <Text style={[styles.impactNum, { color: colors.primary }]}>{totalHours}</Text>
                <Text style={[styles.impactLabel, { color: colors.mutedForeground }]}>
                  {isStudent ? "Hours volunteered" : "Hours with others"}
                </Text>
              </View>
              <View style={[styles.impactDivider, { backgroundColor: colors.border }]} />
              <View style={styles.impactStat}>
                <Text style={[styles.impactNum, { color: colors.primary }]}>{uniquePeople}</Text>
                <Text style={[styles.impactLabel, { color: colors.mutedForeground }]}>
                  {isStudent ? "Seniors reached" : "People you've met"}
                </Text>
              </View>
            </View>
            <View style={[{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 14, marginTop: 4 }]}>
              <Text style={[styles.chartTitle, { color: colors.mutedForeground }]}>
                {isStudent ? "Volunteer activity" : "Social activity"} by month
              </Text>
              <View style={styles.barChart}>
                {monthlyData.map((m) => (
                  <MonthBar key={m.key} label={m.label} value={m.hours} maxVal={maxMonthHours} colors={colors} />
                ))}
              </View>
            </View>
          </View>
          {isStudent && (
            <Pressable
              onPress={() => router.push("/hours-log")}
              style={[styles.hoursLogBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              accessibilityRole="button" accessibilityLabel="View your full hours log"
            >
              <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              <Text style={[styles.hoursLogText, { color: colors.primary }]}>View Full Hours Log</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.primary} style={{ marginLeft: "auto" }} />
            </Pressable>
          )}
        </Section>

        {/* Credentials (students only) */}
        {isStudent && (
          <Section title="My Credentials" colors={colors}>
            <View style={styles.credWrap}>
              {(user.credentials ?? []).map((c) => (
                <View key={c.id} style={[styles.credBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Ionicons name="ribbon-outline" size={18} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.credTitle, { color: colors.foreground }]}>{c.title}</Text>
                    {c.org ? <Text style={[styles.credSub, { color: colors.mutedForeground }]}>{c.org}{c.expiry ? ` · Exp: ${c.expiry}` : ""}</Text> : null}
                  </View>
                  <Pressable onPress={() => removeCredential(c.id)} accessibilityRole="button" accessibilityLabel={`Remove ${c.title}`} style={{ padding: 4 }}>
                    <Ionicons name="close-circle-outline" size={20} color={colors.mutedForeground} />
                  </Pressable>
                </View>
              ))}
            </View>
            <Pressable
              onPress={() => setShowAddCred(true)}
              style={[styles.addCredBtn, { borderColor: colors.primary }]}
              accessibilityRole="button" accessibilityLabel="Add credential"
            >
              <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
              <Text style={[styles.addCredText, { color: colors.primary }]}>Add Credential</Text>
            </Pressable>
            <Text style={[styles.credDisclaimer, { color: colors.mutedForeground }]}>
              Credentials are self-reported and not verified by Circle.
            </Text>
          </Section>
        )}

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

        {/* Create a New Circle — seniors only */}
        {!isStudent && (
          <Section title="Host an Activity" colors={colors}>
            <Pressable
              onPress={() => router.push({ pathname: "/create-circle", params: { source: "circles" } })}
              style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              accessibilityRole="button"
              accessibilityLabel="Create a New Circle"
            >
              <View style={[styles.createCircleIcon, { backgroundColor: colors.primary + "18" }]}>
                <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.settingTitle, { color: colors.foreground, fontSize: 17 * fs }]}>Create a New Circle</Text>
                <Text style={[styles.settingSub, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
                  Host an activity and invite others to join
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.mutedForeground} />
            </Pressable>
          </Section>
        )}

        {/* Settings (seniors: font size) */}
        {!isStudent && (
          <Section title="Accessibility" colors={colors}>
            <Pressable
              onPress={() => router.push("/font-size")}
              style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              accessibilityRole="button" accessibilityLabel="Change text size"
            >
              <Ionicons name="text-outline" size={22} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.settingTitle, { color: colors.foreground }]}>Text Size</Text>
                <Text style={[styles.settingSub, { color: colors.mutedForeground }]}>
                  {user.fontSizeLevel === "default" ? "Default" : user.fontSizeLevel === "large" ? "Larger" : "Largest"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.mutedForeground} />
            </Pressable>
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
          accessibilityRole="button" accessibilityLabel="Reset Profile"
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
  langRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  langPill: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16 },
  langText: { fontSize: 13, fontWeight: "600" },
  bio: { fontSize: 16, textAlign: "center", lineHeight: 24, paddingHorizontal: 20 },
  statsRow: { flexDirection: "row", gap: 14, marginBottom: 28 },
  statCard: { flex: 1, borderRadius: 18, borderWidth: 1, padding: 18, alignItems: "center", gap: 4 },
  statNum: { fontSize: 34, fontWeight: "800" },
  statLabel: { fontSize: 14, textAlign: "center" },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  // Impact
  impactCard: { borderRadius: 18, borderWidth: 1, padding: 18, gap: 0 },
  impactRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  impactStat: { flex: 1, alignItems: "center", gap: 4 },
  impactNum: { fontSize: 42, fontWeight: "900" },
  impactLabel: { fontSize: 13, textAlign: "center", lineHeight: 18 },
  impactDivider: { width: 1, height: 48, marginHorizontal: 12 },
  chartTitle: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  barChart: { flexDirection: "row", gap: 12, alignItems: "flex-end", justifyContent: "center" },
  hoursLogBtn: {
    flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12,
    padding: 16, borderRadius: 16, borderWidth: 1,
  },
  hoursLogText: { fontSize: 16, fontWeight: "700" },
  // Credentials
  credWrap: { gap: 10 },
  credBadge: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  credTitle: { fontSize: 15, fontWeight: "700" },
  credSub: { fontSize: 12, marginTop: 2 },
  addCredBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 14, borderWidth: 1.5, borderStyle: "dashed", marginTop: 10 },
  addCredText: { fontSize: 15, fontWeight: "700" },
  credDisclaimer: { fontSize: 12, marginTop: 10, lineHeight: 18, textAlign: "center" },
  // Settings
  settingRow: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 16, borderWidth: 1 },
  createCircleIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  settingTitle: { fontSize: 16, fontWeight: "700" },
  settingSub: { fontSize: 13, marginTop: 2 },
  // Interests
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
  // Modal
  modalRoot: { flex: 1 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 18, borderBottomWidth: 1 },
  modalCancel: { minWidth: 60, minHeight: 44, justifyContent: "center" },
  modalCancelText: { fontSize: 17, fontWeight: "600" },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  modalSave: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, minHeight: 44, justifyContent: "center" },
  modalSaveText: { fontSize: 17, fontWeight: "700" },
  fieldLabel: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  input: { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 16, minHeight: 52 },
});
