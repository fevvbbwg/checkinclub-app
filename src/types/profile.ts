export interface ProfileStatItem {
    value: string;
    label: string;
}

export interface ProfileCrew {
    crewId: number;
    crewName: string;
    role: string;
    currentMembersCount: number;
    maxMembers: number;
    totalTeamDistance: number;
    progress: string;
}

export interface ProfileMostActiveCrew {
    crewId: number;
    crewName: string;
    recentCheckins: string;
    stats: ProfileStatItem[];
}

export interface ProfileResponse {
    userId: number;
    username: string;
    nickname: string;
    email: string;
    profileImageUrl?: string | null;
    userHandle: string;
    vehicleLevel: number;
    vehicleName: string;
    totalDistance: number;
    currentStreak: number;
    longestStreak: number;
    energy: number;
    currentXp: number;
    maxXp: number;
    completedCheckinsCount: number;
    activeGoalsCount: number;
    completedGoalsCount: number;
    stats: ProfileStatItem[];
    crews: ProfileCrew[];
    mostActiveCrew?: ProfileMostActiveCrew | null;
}

export interface FeedActivity {
    checkInId: number;
    goalTitle: string;
    actionTitle: string;
    note?: string | null;
    proofImageUrl?: string | null;
    checkinDate: string;
}
