import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../constants/app_colors.dart';
import '../../store/providers.dart';
import '../../widgets/chapter_header.dart';
import '../../widgets/step_item.dart';

class QuestScreen extends ConsumerStatefulWidget {
  final String id;
  const QuestScreen({super.key, required this.id});

  @override
  ConsumerState<QuestScreen> createState() => _QuestScreenState();
}

class _QuestScreenState extends ConsumerState<QuestScreen> {
  @override
  void initState() {
    super.initState();
    Future.microtask(() {
      ref.read(questProvider.notifier).refreshQuest(widget.id);
      ref.read(progressProvider.notifier).fetchProgress(widget.id);
    });
  }

  @override
  Widget build(BuildContext context) {
    final questState = ref.watch(questProvider);
    final progressState = ref.watch(progressProvider);
    final quest = questState.quests.where((q) => q.id == widget.id).firstOrNull;
    final progress = progressState.progress[widget.id];

    if (quest == null) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator(color: AppColors.gold)),
      );
    }

    final tier = tierConfigs[quest.tier];
    final pct = quest.totalSteps > 0
        ? (quest.completedSteps / quest.totalSteps * 100).round()
        : 0;

    return Scaffold(
      body: SafeArea(
        child: Column(children: [
          // Top bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                IconButton(
                  onPressed: () => context.pop(),
                  icon: const Icon(Icons.arrow_back, color: AppColors.textPrimary),
                  padding: EdgeInsets.zero,
                  constraints: const BoxConstraints(),
                ),
                if (tier != null)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: tier.color),
                    ),
                    child: Text(tier.label,
                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: tier.color)),
                  ),
              ],
            ),
          ),

          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(quest.title,
                    style: const TextStyle(
                        fontSize: 26, fontWeight: FontWeight.w700, color: AppColors.textPrimary, height: 1.2)),
                const SizedBox(height: 8),
                Text(quest.lore,
                    style: const TextStyle(
                        fontSize: 13, color: AppColors.gold, fontStyle: FontStyle.italic, height: 1.5)),
                const SizedBox(height: 10),
                Text(quest.description,
                    style: const TextStyle(fontSize: 14, color: AppColors.textSecondary, height: 1.6)),
                const SizedBox(height: 16),

                // Progress bar
                Row(children: [
                  Expanded(
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(2),
                      child: LinearProgressIndicator(
                        value: quest.totalSteps > 0 ? quest.completedSteps / quest.totalSteps : 0,
                        backgroundColor: AppColors.border,
                        valueColor: AlwaysStoppedAnimation(tier?.color ?? AppColors.gold),
                        minHeight: 4,
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Text('${quest.completedSteps}/${quest.totalSteps}',
                      style: TextStyle(
                          fontSize: 12, fontWeight: FontWeight.w600, color: tier?.color ?? AppColors.gold)),
                ]),
                const SizedBox(height: 28),

                // Chapters
                ...quest.questChapters.toList()
                  ..sort((a, b) => a.order.compareTo(b.order))
                  ..asMap().entries.map((e) {
                    final chapter = e.value;
                    final idx = e.key;
                    final isCurrent = progress?.currentChapterId == chapter.id;
                    final isDone = chapter.questSteps.every((s) => s.status == 'completed');

                    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      ChapterHeaderWidget(
                          chapter: chapter, index: idx, isActive: isCurrent, isCompleted: isDone),
                      ...(chapter.questSteps.toList()..sort((a, b) => a.order.compareTo(b.order)))
                          .map((step) => StepItemWidget(
                                step: step,
                                onTap: step.status == 'active'
                                    ? () => context.push('/step/${step.id}?questId=${quest.id}')
                                    : null,
                              )),
                      const SizedBox(height: 24),
                    ]);
                  }),

                // Reward preview
                if (quest.questRewards.isNotEmpty)
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.goldDim,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.gold),
                    ),
                    child: Row(children: [
                      const Icon(Icons.card_giftcard, color: AppColors.gold, size: 16),
                      const SizedBox(width: 8),
                      const Text('QUEST REWARD',
                          style: TextStyle(
                              fontSize: 11, color: AppColors.gold, letterSpacing: 1)),
                      const Spacer(),
                      Text(quest.questRewards.first.title,
                          style: const TextStyle(
                              fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.goldLight)),
                    ]),
                  ),

                const SizedBox(height: 24),
              ]),
            ),
          ),
        ]),
      ),
    );
  }
}
