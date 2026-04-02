import { View, Text, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { QuestChapter } from "../types";
import { COLORS } from "../constants";

interface Props {
  chapter: QuestChapter;
  index: number;
  isActive: boolean;
  isCompleted: boolean;
}

export function ChapterHeader({ chapter, index, isActive, isCompleted }: Props) {
  const color = isCompleted
    ? COLORS.teal
    : isActive
    ? COLORS.gold
    : COLORS.textMuted;

  return (
    <View style={styles.container}>
      <View style={[styles.numberCircle, { borderColor: color }]}>
        {isCompleted ? (
          <Feather name="check" size={13} color={COLORS.teal} />
        ) : (
          <Text style={[styles.number, { color }]}>{index + 1}</Text>
        )}
      </View>

      <View style={styles.info}>
        <Text style={[styles.chapterLabel, { color }]}>
          Chapter {index + 1}
        </Text>
        <Text style={[styles.title, !isActive && !isCompleted && styles.dimmed]}>
          {chapter.title}
        </Text>
        <Text style={styles.desc}>{chapter.description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  numberCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  number: { fontSize: 13, fontWeight: "700" },
  info: { flex: 1, gap: 2 },
  chapterLabel: { fontSize: 10, fontWeight: "600", textTransform: "uppercase", letterSpacing: 1 },
  title: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
  dimmed: { color: COLORS.textSecondary },
  desc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, marginTop: 2 },
});
