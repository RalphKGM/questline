import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Quest } from "../types";
import { COLORS, TIER_CONFIG } from "../constants";

interface Props {
  quest: Quest;
  onPress: () => void;
  dimmed?: boolean;
}

export function QuestCard({ quest, onPress, dimmed = false }: Props) {
  const tier = TIER_CONFIG[quest.tier];
  const pct = quest.total_steps > 0
    ? Math.round((quest.completed_steps / quest.total_steps) * 100)
    : 0;

  return (
    <TouchableOpacity
      style={[styles.card, dimmed && styles.dimmed]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.topRow}>
        <View style={[styles.tierPill, { borderColor: dimmed ? COLORS.textMuted : tier.color }]}>
          <Text style={[styles.tierLabel, { color: dimmed ? COLORS.textMuted : tier.color }]}>
            {tier.label}
          </Text>
        </View>
        {quest.is_completed && (
          <View style={styles.completedBadge}>
            <Feather name="check-circle" size={12} color={COLORS.teal} />
            <Text style={styles.completedText}>Complete</Text>
          </View>
        )}
      </View>

      <Text style={[styles.title, dimmed && styles.dimmedText]}>{quest.title}</Text>
      <Text style={styles.desc} numberOfLines={2}>{quest.description}</Text>

      <View style={styles.bottomRow}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${pct}%`, backgroundColor: dimmed ? COLORS.textMuted : tier.color },
            ]}
          />
        </View>
        <Text style={[styles.pctText, { color: dimmed ? COLORS.textMuted : tier.color }]}>
          {pct}%
        </Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>
          {quest.completed_steps}/{quest.total_steps} steps
        </Text>
        <Feather name="chevron-right" size={14} color={COLORS.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  dimmed: { opacity: 0.6 },
  dimmedText: { color: COLORS.textSecondary },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  tierPill: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tierLabel: { fontSize: 10, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.8 },
  completedBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  completedText: { fontSize: 11, color: COLORS.teal, fontWeight: "500" },
  title: { fontSize: 17, fontWeight: "700", color: COLORS.textPrimary, lineHeight: 24 },
  desc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
  progressTrack: {
    flex: 1,
    height: 3,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 2 },
  bottomRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  pctText: { fontSize: 12, fontWeight: "600", minWidth: 34, textAlign: "right" },
  metaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  meta: { fontSize: 12, color: COLORS.textMuted },
});
