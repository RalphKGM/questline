import 'package:flutter/material.dart';
import '../constants/app_colors.dart';
import '../models/models.dart';

class QuestCard extends StatelessWidget {
  final Quest quest;
  final VoidCallback onTap;
  final bool dimmed;

  const QuestCard({super.key, required this.quest, required this.onTap, this.dimmed = false});

  @override
  Widget build(BuildContext context) {
    final tier = tierConfigs[quest.tier];
    final pct = quest.totalSteps > 0 ? quest.completedSteps / quest.totalSteps : 0.0;
    final color = dimmed ? AppColors.textMuted : (tier?.color ?? AppColors.gold);

    return GestureDetector(
      onTap: onTap,
      child: Opacity(
        opacity: dimmed ? 0.6 : 1.0,
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: color),
                ),
                child: Text((tier?.label ?? quest.tier).toUpperCase(),
                    style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: color, letterSpacing: 0.8)),
              ),
              if (quest.isCompleted)
                const Row(children: [
                  Icon(Icons.check_circle, size: 12, color: AppColors.teal),
                  SizedBox(width: 4),
                  Text('Complete', style: TextStyle(fontSize: 11, color: AppColors.teal, fontWeight: FontWeight.w500)),
                ]),
            ]),
            const SizedBox(height: 8),
            Text(quest.title,
                style: TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    color: dimmed ? AppColors.textSecondary : AppColors.textPrimary)),
            const SizedBox(height: 4),
            Text(quest.description,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontSize: 13, color: AppColors.textSecondary, height: 1.5)),
            const SizedBox(height: 10),
            Row(children: [
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(2),
                  child: LinearProgressIndicator(
                    value: pct.toDouble(),
                    backgroundColor: AppColors.border,
                    valueColor: AlwaysStoppedAnimation(color),
                    minHeight: 3,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Text('${(pct * 100).round()}%',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: color)),
            ]),
            const SizedBox(height: 6),
            Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
              Text('${quest.completedSteps}/${quest.totalSteps} steps',
                  style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
              const Icon(Icons.chevron_right, size: 14, color: AppColors.textMuted),
            ]),
          ]),
        ),
      ),
    );
  }
}
