import 'package:flutter/material.dart';

class AppColors {
  static const bg = Color(0xFF0a0c10);
  static const surface = Color(0xFF12151c);
  static const surfaceElevated = Color(0xFF1a1e28);
  static const border = Color(0xFF2a2f3d);
  static const borderLight = Color(0xFF3a4155);

  static const gold = Color(0xFFc89b3c);
  static const goldLight = Color(0xFFe8c06a);
  static const goldDim = Color(0xFF7a5e22);

  static const blue = Color(0xFF4d9be6);
  static const blueDim = Color(0xFF1e3d5c);

  static const teal = Color(0xFF2bb5a0);
  static const tealDim = Color(0xFF0d3d37);

  static const red = Color(0xFFe05c5c);
  static const redDim = Color(0xFF4a1c1c);

  static const purple = Color(0xFF9d7de6);
  static const purpleDim = Color(0xFF2d1f4a);

  static const textPrimary = Color(0xFFe8ecf4);
  static const textSecondary = Color(0xFF8892a4);
  static const textMuted = Color(0xFF4a5168);

  static const locked = Color(0xFF2a2f3d);
  static const lockedText = Color(0xFF4a5168);
}

class TierConfig {
  final String label;
  final Color color;
  final Color dimColor;
  final IconData icon;
  final String description;

  const TierConfig({
    required this.label,
    required this.color,
    required this.dimColor,
    required this.icon,
    required this.description,
  });
}

const tierConfigs = {
  'archon': TierConfig(
    label: 'Archon Quest',
    color: AppColors.gold,
    dimColor: AppColors.goldDim,
    icon: Icons.star,
    description: 'Major life document',
  ),
  'story': TierConfig(
    label: 'Story Quest',
    color: AppColors.blue,
    dimColor: AppColors.blueDim,
    icon: Icons.book,
    description: 'Important ID or clearance',
  ),
  'world': TierConfig(
    label: 'World Quest',
    color: AppColors.teal,
    dimColor: AppColors.tealDim,
    icon: Icons.language,
    description: 'Supporting document',
  ),
  'daily': TierConfig(
    label: 'Daily Commission',
    color: AppColors.textSecondary,
    dimColor: AppColors.locked,
    icon: Icons.check_circle,
    description: 'Routine task',
  ),
};

class StepTypeConfig {
  final IconData icon;
  final String label;
  final Color color;

  const StepTypeConfig({
    required this.icon,
    required this.label,
    required this.color,
  });
}

const stepTypeConfigs = {
  'visit_url': StepTypeConfig(icon: Icons.open_in_new, label: 'Online Task', color: AppColors.blue),
  'fill_form': StepTypeConfig(icon: Icons.edit, label: 'Fill Form', color: AppColors.purple),
  'visit_office': StepTypeConfig(icon: Icons.location_on, label: 'Visit Office', color: AppColors.teal),
  'wait': StepTypeConfig(icon: Icons.access_time, label: 'Wait', color: AppColors.gold),
  'prepare_docs': StepTypeConfig(icon: Icons.description, label: 'Prepare Docs', color: AppColors.textSecondary),
  'complete': StepTypeConfig(icon: Icons.check_circle, label: 'Complete', color: AppColors.teal),
};
