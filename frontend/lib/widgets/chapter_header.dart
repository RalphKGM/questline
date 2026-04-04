import 'package:flutter/material.dart';
import '../constants/app_colors.dart';
import '../models/models.dart';

class ChapterHeaderWidget extends StatelessWidget {
  final QuestChapter chapter;
  final int index;
  final bool isActive;
  final bool isCompleted;

  const ChapterHeaderWidget({
    super.key,
    required this.chapter,
    required this.index,
    required this.isActive,
    required this.isCompleted,
  });

  @override
  Widget build(BuildContext context) {
    final color = isCompleted
        ? AppColors.teal
        : isActive
            ? AppColors.gold
            : AppColors.textMuted;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.only(bottom: 12),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Container(
          width: 30,
          height: 30,
          margin: const EdgeInsets.only(top: 2),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: Border.all(color: color, width: 1.5),
          ),
          child: Center(
            child: isCompleted
                ? const Icon(Icons.check, size: 13, color: AppColors.teal)
                : Text('${index + 1}',
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: color)),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('CHAPTER ${index + 1}',
                style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: color, letterSpacing: 1)),
            const SizedBox(height: 2),
            Text(chapter.title,
                style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: (isActive || isCompleted) ? AppColors.textPrimary : AppColors.textSecondary)),
            const SizedBox(height: 2),
            Text(chapter.description,
                style: const TextStyle(fontSize: 13, color: AppColors.textSecondary, height: 1.5)),
          ]),
        ),
      ]),
    );
  }
}
