export interface CreateGoalRequest {
    title: string;
    userContext?: string;
    description?: string;
}

export const GOAL_TYPE_INFO: Record<string, { icon: string; label: string }> = {
    TYPE_A: { icon: 'flag', label: '수치 도달형' },
    TYPE_B: { icon: 'bar-chart', label: '누적 산출형' },
    TYPE_C: { icon: 'hammer', label: '프로젝트 완성형' },
    TYPE_D: { icon: 'flame', label: '습관 지속형' },
};

export interface GoalResponse {
    goalId: number;
    goalType: 'TYPE_A' | 'TYPE_B' | 'TYPE_C' | 'TYPE_D';
    title: string;
    description?: string;
    raceCourse: string;
    status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
    completionRate: number;
    typeSpecificData: Record<string, any>;
    targetDate?: string;
    progressMessage: string;
    daysRemaining: number;
    createdAt: string;
}

export interface ActionResponse {
    actionId: number;
    goalId: number;
    title: string;
    description: string;
    verificationGuide: string;
    recurrenceRule: string;
    difficultyLevel: number;
    currentStreak: number;
    successfulCheckins: number;
    completionRate: number;
    status: string;
    nextCheckinDue: string;
}

export interface CheckInRequest {
    note?: string;
    valueReported?: number;
    proofImageUrl?: string;
}

export interface CheckInResponse {
    checkInId: number;
    actionTitle: string;
    aiFeedback: string;
    currentStreak: number;
    distanceEarned: number;
    goalCompletionRate: number;
}

export interface TodayAction {
    actionId: number;
    goalId: number;
    goalTitle: string;
    actionTitle: string;
    verificationGuide: string;
    currentStreak: number;
    isDoneToday: boolean;
    difficultyLevel: number;
}

export interface DashboardResponse {
    userId: number;
    username: string;
    vehicleName: string;
    vehicleLevel: number;
    totalDistance: number;
    currentStreak: number;
    energy: number;
    activeGoals: GoalResponse[];
    todayActions: TodayAction[];
    todayCompletedCount: number;
    todayTotalCount: number;
}

export interface CheckInHistory {
    checkInId: number;
    checkinDate: string;
    note?: string;
    proofImageUrl?: string;
    aiFeedback?: string;
    status: string;
    valueReported?: number;
    distanceEarned: number;
}

export interface ActionDetail {
    actionId: number;
    goalId: number;
    goalTitle: string;
    title: string;
    description: string;
    verificationGuide: string;
    recurrenceRule: string;
    difficultyLevel: number;
    status: string;
    currentStreak: number;
    successfulCheckins: number;
    totalCheckins: number;
    completionRate: number;
    nextCheckinDue: string;
    isDoneToday: boolean;
    checkInHistory: CheckInHistory[];
}
export interface AIRecommendationResponse {
    recommendationId: number;
    interventionId: number;
    recommendedTitle: string;
    recommendedDescription: string;
    recommendedRecurrenceRule: string;
    aiReasoning: string;
    expectedSuccessRate: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    analysisContent: string;
    triggerReason: string;
    originalGoalId: number;
    originalActionId: number;

    createdAt: string;
}