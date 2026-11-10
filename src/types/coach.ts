export type BriefingPick = {
    taskId: number;
    title: string;
    goalTitle?: string | null;
    rationale?: string | null;
    estimatedMinutes?: number | null;
};

export type BriefingReason = {
    title: string;
    body: string;
    evidence: string;
    source: string;
};

export type Briefing = {
    date: string;
    headline: string;
    pendingCount: number;
    pickLimit: number;
    picks: BriefingPick[];
    reasons: BriefingReason[];
    advice: string;
    aiGenerated: boolean;
    conditionScore?: number | null;
    situations: { type: string; label: string; endDate: string }[];
    calendarConnected: boolean;
    heavyDay: boolean;
    busyMinutes: number;
    currentStreak: number;
    eventId?: number | null;
};

export type DailyCondition = { date: string; score: number; note?: string | null };

export type SituationType = 'EXAM' | 'BUSY' | 'TRAVEL' | 'REST' | 'OTHER';

export type Situation = {
    situationId: number;
    type: SituationType;
    label: string;
    startDate: string;
    endDate: string;
    note?: string | null;
    active: boolean;
};

export type CoachStyle = 'WARM' | 'FIRM' | 'DATA';

export type AiConsent = { trainingConsent: boolean; consentedAt?: string | null };
