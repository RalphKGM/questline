import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "../../api/supabase";
import { useQuestStore } from "../../store/questStore";
import { COLORS, TIER_CONFIG } from "../../constants";

export default function ProfileScreen() {
  const router = useRouter();
  const { quests } = useQuestStore();

  const completed = quests.filter((q) => q.is_completed).length;
  const active = quests.filter((q) => !q.is_completed).length;
  const totalSteps = quests.reduce((a, q) => a + q.completed_steps, 0);

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerSub}>Adventurer Profile</Text>
        <Text style={styles.headerTitle}>Your Stats</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: COLORS.gold }]}>{active}</Text>
          <Text style={styles.statLabel}>Active Quests</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: COLORS.teal }]}>{completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: COLORS.blue }]}>{totalSteps}</Text>
          <Text style={styles.statLabel}>Steps Done</Text>
        </View>
      </View>

      {completed > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Rewards Earned</Text>
          {quests
            .filter((q) => q.is_completed && q.quest_rewards[0])
            .map((q) => (
              <View key={q.id} style={styles.rewardRow}>
                <View style={[styles.rewardDot, { backgroundColor: TIER_CONFIG[q.tier].color }]} />
                <Text style={styles.rewardTitle}>{q.quest_rewards[0].title}</Text>
                <Feather name="check-circle" size={14} color={COLORS.teal} />
              </View>
            ))}
        </View>
      )}

      <View style={styles.section}>
        <TouchableOpacity style={styles.menuItem} onPress={handleSignOut}>
          <Feather name="log-out" size={16} color={COLORS.red} />
          <Text style={[styles.menuText, { color: COLORS.red }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerSub: { fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, textTransform: "uppercase" },
  headerTitle: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary, marginTop: 2 },
  statsGrid: { flexDirection: "row", gap: 10, padding: 20 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  statValue: { fontSize: 28, fontWeight: "700" },
  statLabel: { fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 0.8 },
  section: {
    paddingHorizontal: 20,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
    paddingVertical: 14,
  },
  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rewardDot: { width: 8, height: 8, borderRadius: 4 },
  rewardTitle: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 16 },
  menuText: { fontSize: 15, fontWeight: "500" },
});
