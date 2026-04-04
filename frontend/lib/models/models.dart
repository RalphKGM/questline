class QuestStep {
  final String id;
  final String chapterId;
  final String questId;
  final int order;
  final String type;
  final String title;
  final String description;
  final String details;
  final String actionLabel;
  final String? actionUrl;
  final String? officeQuery;
  final int? waitDaysMin;
  final int? waitDaysMax;
  final List<String> documents;
  final List<String> formFields;
  final String status;

  const QuestStep({
    required this.id,
    required this.chapterId,
    required this.questId,
    required this.order,
    required this.type,
    required this.title,
    required this.description,
    required this.details,
    required this.actionLabel,
    this.actionUrl,
    this.officeQuery,
    this.waitDaysMin,
    this.waitDaysMax,
    required this.documents,
    required this.formFields,
    required this.status,
  });

  factory QuestStep.fromJson(Map<String, dynamic> json) => QuestStep(
        id: json['id'],
        chapterId: json['chapter_id'],
        questId: json['quest_id'],
        order: json['order'],
        type: json['type'],
        title: json['title'],
        description: json['description'],
        details: json['details'],
        actionLabel: json['action_label'],
        actionUrl: json['action_url'],
        officeQuery: json['office_query'],
        waitDaysMin: json['wait_days_min'],
        waitDaysMax: json['wait_days_max'],
        documents: List<String>.from(json['documents'] ?? []),
        formFields: List<String>.from(json['form_fields'] ?? []),
        status: json['status'],
      );
}

class QuestChapter {
  final String id;
  final String questId;
  final int order;
  final String title;
  final String description;
  final List<QuestStep> questSteps;

  const QuestChapter({
    required this.id,
    required this.questId,
    required this.order,
    required this.title,
    required this.description,
    required this.questSteps,
  });

  factory QuestChapter.fromJson(Map<String, dynamic> json) => QuestChapter(
        id: json['id'],
        questId: json['quest_id'],
        order: json['order'],
        title: json['title'],
        description: json['description'],
        questSteps: (json['quest_steps'] as List? ?? [])
            .map((s) => QuestStep.fromJson(s))
            .toList(),
      );
}

class QuestReward {
  final String id;
  final String questId;
  final String title;
  final String description;
  final String icon;
  final String type;

  const QuestReward({
    required this.id,
    required this.questId,
    required this.title,
    required this.description,
    required this.icon,
    required this.type,
  });

  factory QuestReward.fromJson(Map<String, dynamic> json) => QuestReward(
        id: json['id'],
        questId: json['quest_id'],
        title: json['title'],
        description: json['description'],
        icon: json['icon'],
        type: json['type'],
      );
}

class Quest {
  final String id;
  final String userId;
  final String tier;
  final String category;
  final String title;
  final String description;
  final String lore;
  final int totalSteps;
  final int completedSteps;
  final bool isCompleted;
  final List<QuestChapter> questChapters;
  final List<QuestReward> questRewards;
  final String createdAt;
  final String updatedAt;

  const Quest({
    required this.id,
    required this.userId,
    required this.tier,
    required this.category,
    required this.title,
    required this.description,
    required this.lore,
    required this.totalSteps,
    required this.completedSteps,
    required this.isCompleted,
    required this.questChapters,
    required this.questRewards,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Quest.fromJson(Map<String, dynamic> json) => Quest(
        id: json['id'],
        userId: json['user_id'],
        tier: json['tier'],
        category: json['category'],
        title: json['title'],
        description: json['description'],
        lore: json['lore'],
        totalSteps: json['total_steps'],
        completedSteps: json['completed_steps'],
        isCompleted: json['is_completed'],
        questChapters: (json['quest_chapters'] as List? ?? [])
            .map((c) => QuestChapter.fromJson(c))
            .toList(),
        questRewards: (json['quest_rewards'] as List? ?? [])
            .map((r) => QuestReward.fromJson(r))
            .toList(),
        createdAt: json['created_at'],
        updatedAt: json['updated_at'],
      );
}

class UserProgress {
  final String id;
  final String userId;
  final String questId;
  final String? currentStepId;
  final String? currentChapterId;
  final List<String> completedStepIds;
  final String? waitUntil;
  final String startedAt;
  final String? completedAt;

  const UserProgress({
    required this.id,
    required this.userId,
    required this.questId,
    this.currentStepId,
    this.currentChapterId,
    required this.completedStepIds,
    this.waitUntil,
    required this.startedAt,
    this.completedAt,
  });

  factory UserProgress.fromJson(Map<String, dynamic> json) => UserProgress(
        id: json['id'],
        userId: json['user_id'],
        questId: json['quest_id'],
        currentStepId: json['current_step_id'],
        currentChapterId: json['current_chapter_id'],
        completedStepIds: List<String>.from(json['completed_step_ids'] ?? []),
        waitUntil: json['wait_until'],
        startedAt: json['started_at'],
        completedAt: json['completed_at'],
      );
}

class NearbyPlace {
  final String placeId;
  final String name;
  final String address;
  final double lat;
  final double lng;
  final double? rating;
  final bool? openNow;

  const NearbyPlace({
    required this.placeId,
    required this.name,
    required this.address,
    required this.lat,
    required this.lng,
    this.rating,
    this.openNow,
  });

  factory NearbyPlace.fromJson(Map<String, dynamic> json) => NearbyPlace(
        placeId: json['place_id'],
        name: json['name'],
        address: json['address'],
        lat: (json['lat'] as num).toDouble(),
        lng: (json['lng'] as num).toDouble(),
        rating: json['rating'] != null ? (json['rating'] as num).toDouble() : null,
        openNow: json['opening_hours']?['open_now'],
      );
}

class AvailableProcess {
  final String id;
  final String title;
  final String agency;
  final String tier;
  final String category;
  final String description;
  final int estimatedDays;
  final List<String> keywords;

  const AvailableProcess({
    required this.id,
    required this.title,
    required this.agency,
    required this.tier,
    required this.category,
    required this.description,
    required this.estimatedDays,
    required this.keywords,
  });

  factory AvailableProcess.fromJson(Map<String, dynamic> json) => AvailableProcess(
        id: json['id'],
        title: json['title'],
        agency: json['agency'],
        tier: json['tier'],
        category: json['category'],
        description: json['description'],
        estimatedDays: json['estimated_days'],
        keywords: List<String>.from(json['keywords'] ?? []),
      );
}

class CompleteStepResult {
  final String completedStepId;
  final String? nextStepId;
  final String? nextChapterId;
  final bool isQuestComplete;
  final int totalCompleted;
  final int totalSteps;

  const CompleteStepResult({
    required this.completedStepId,
    this.nextStepId,
    this.nextChapterId,
    required this.isQuestComplete,
    required this.totalCompleted,
    required this.totalSteps,
  });

  factory CompleteStepResult.fromJson(Map<String, dynamic> json) => CompleteStepResult(
        completedStepId: json['completed_step_id'],
        nextStepId: json['next_step_id'],
        nextChapterId: json['next_chapter_id'],
        isQuestComplete: json['is_quest_complete'],
        totalCompleted: json['total_completed'],
        totalSteps: json['total_steps'],
      );
}
