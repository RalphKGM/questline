import { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuestStore } from "../../store/questStore";
import { QuestCard } from "../../components/QuestCard";
import { COLORS } from "../../constants";
import { Quest } from "../../types";

export default function HomeScreen() {
  const router = useRouter();
  const { quests, isLoading, fetchQuests } = useQuestStore();

  useEffect(() => { fetchQuests(); }, []);

  const activeQuests = quests.filter((q) => !q.is_completed);
  const completedQuests = quests.filter((q) => q.is_completed);

  const handleQuestPress = (quest: Quest) => {
    router.push(`/quest/${quest.id}`);
  };

  if (isLoading && quests.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.gold} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSub}>Adventure Log</Text>
          <Text style={styles.headerTitle}>Your Quests</Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{activeQuests.length} Active</Text>
        </View>
      </View>

      <FlatList
        data={activeQuests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchQuests}
            tintColor={COLORS.gold}
          />
        }
        ListHeaderComponent={
          activeQuests.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="book-open" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No Active Quests</Text>
              <Text style={styles.emptySub}>
                Tap "Add Quest" to begin your first adventure
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <QuestCard quest={item} onPress={() => handleQuestPress(item)} />
        )}
        ListFooterComponent={
          completedQuests.length > 0 ? (
            <View>
              <Text style={styles.sectionLabel}>Completed</Text>
              {completedQuests.map((q) => (
                <QuestCard
                  key={q.id}
                  quest={q}
                  onPress={() => handleQuestPress(q)}
                  dimmed
                />
              ))}
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerSub: { fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, textTransform: "uppercase" },
  headerTitle: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary, marginTop: 2 },
  headerBadge: {
    backgroundColor: COLORS.goldDim,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  headerBadgeText: { color: COLORS.gold, fontSize: 12, fontWeight: "600" },
  list: { padding: 16, gap: 12, paddingBottom: 32 },
  sectionLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyState: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "600", color: COLORS.textSecondary },
  emptySub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", maxWidth: 240 },
});
