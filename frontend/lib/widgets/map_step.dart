import 'package:flutter/material.dart';
import '../constants/app_colors.dart';

// TODO: Implement with google_maps_flutter + geolocator
// This stub shows a placeholder UI until map support is added.

class MapStepWidget extends StatelessWidget {
  final String query;
  final VoidCallback onDone;

  const MapStepWidget({super.key, required this.query, required this.onDone});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(children: [
        Container(
          height: 160,
          decoration: BoxDecoration(
            color: AppColors.surfaceElevated,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(14)),
          ),
          child: const Center(
            child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
              Icon(Icons.map, size: 40, color: AppColors.textMuted),
              SizedBox(height: 8),
              Text('Map coming soon',
                  style: TextStyle(color: AppColors.textMuted, fontSize: 14)),
            ]),
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(12),
          child: Column(children: [
            Text('Search: $query',
                style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: onDone,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.teal,
                  foregroundColor: AppColors.bg,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
                icon: const Icon(Icons.check, size: 16),
                label: const Text("I've Visited the Office",
                    style: TextStyle(fontWeight: FontWeight.w700)),
              ),
            ),
          ]),
        ),
      ]),
    );
  }
}
