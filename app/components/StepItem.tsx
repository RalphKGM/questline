import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { QuestStep } from "../types";
import { COLORS, STEP_TYPE_CONFIG } from "../constants";

interface Props {
  step: QuestStep;
  onPress: () => void;
}

export function StepItem({ step, onPress }: Props) {
  const typeConfig = STEP_TYPE_CONFIG[step.type];
  const isLocked = step.status === "locked";
  const isActive = step.status === "active";
  const isDone = step.status === "completed";

  const iconColor = isDone
    ? COLORS.teal
    : isLocked
    ? COLORS.textMuted
    : typeConfig.color;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isActive && styles.activeContainer,
        isDone && styles.doneContainer,
      ]}
      onPress={onPress}
      disabled={isLocked || isDone}
      activeOpacity={0.75}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconColor + "18", borderColor: iconColor + "44" }]}>
        <Feather
          name={isDone ? "check" : (typeConfig.icon as any)}
          size={16}
          color={iconColor}
        />
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, isLocked && styles.lockedText]}>{step.title}</Text>
        <Text style={[styles.desc, isLocked && styles.lockedDesc]} numberOfLines={2}>
          {step.description}
        </Text>
        <Text style={[styles.typeLabel, { color: isLocked ? COLORS.textMuted : typeConfig.color }]}>
          {typeConfig.label}
        </Text>
      </View>

      {isActive && (
        <Feather name="chevron-right" size={16} color={typeConfig.color} />
      )}
      {isLocked && (
        <Feather name="lock" size={14} color={COLORS.textMuted} />
      )}
      {isDone && (
        <Feather name="check-circle" size={16} color={COLORS.teal} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeContainer: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.goldDim + "33",
  },
  doneContainer: {
    opacity: 0.6,
    borderColor: COLORS.tealDim,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { flex: 1, gap: 2 },
  title: { fontSize: 14, fontWeight: "600", color: COLORS.textPrimary },
  lockedText: { color: COLORS.textSecondary },
  desc: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
  lockedDesc: { color: COLORS.textMuted },
  typeLabel: { fontSize: 10, fontWeight: "500", textTransform: "uppercase", letterSpacing: 0.8, marginTop: 2 },
});
