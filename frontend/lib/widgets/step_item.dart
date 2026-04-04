import 'package:flutter/material.dart';
import '../constants/app_colors.dart';
import '../models/models.dart';

class StepItemWidget extends StatelessWidget {
  final QuestStep step;
  final VoidCallback? onTap;

  const StepItemWidget({super.key, required this.step, this.onTap});

  @override
  Widget build(BuildContext context) {
    final typeConfig = stepTypeConfigs[step.type];
    final isLocked = step.status == 'locked';
    final isActive = step.status == 'active';
    final isDone = step.status == 'completed';

    final iconColor = isDone
        ? AppColors.teal
        : isLocked
            ? AppColors.textMuted
            : (typeConfig?.color ?? AppColors.gold);

    return GestureDetector(
      onTap: isLocked || isDone ? null : onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 6),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: isActive ? AppColors.goldDim.withOpacity(0.2) : AppColors.surface,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isDone
                ? AppColors.tealDim
                : isActive
                    ? AppColors.gold
                    : AppColors.border,
          ),
        ),
        child: Row(children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: iconColor.withOpacity(0.094),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: iconColor.withOpacity(0.27)),
            ),
            child: Icon(
              isDone ? Icons.check : (typeConfig?.icon ?? Icons.circle),
              size: 16,
              color: iconColor,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(step.title,
                  style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: isLocked ? AppColors.textSecondary : AppColors.textPrimary)),
              const SizedBox(height: 2),
              Text(step.description,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                      fontSize: 12,
                      color: isLocked ? AppColors.textMuted : AppColors.textSecondary,
                      height: 1.5)),
              const SizedBox(height: 2),
              Text((typeConfig?.label ?? step.type).toUpperCase(),
                  style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w500,
                      letterSpacing: 0.8,
                      color: isLocked ? AppColors.textMuted : iconColor)),
            ]),
          ),
          const SizedBox(width: 8),
          if (isActive) Icon(Icons.chevron_right, size: 16, color: typeConfig?.color ?? AppColors.gold),
          if (isLocked) const Icon(Icons.lock, size: 14, color: AppColors.textMuted),
          if (isDone) const Icon(Icons.check_circle, size: 16, color: AppColors.teal),
        ]),
      ),
    );
  }
}
