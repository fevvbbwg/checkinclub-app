export type TabType = 'dashboard' | 'feed' | 'member' | 'analysis' | 'profile';

export interface CrewInfo {
    title: string;
    description: string;
    rule: string;
    myName: string;
    myLevel: string;
    consecutiveDays: number;
}

export interface MemberProgressItem {
    id: number;
    name: string;
    progress: number;
    isMe: boolean;
}

export interface MyActionItem {
    id: number;
    title: string;
    desc: string;
}

export interface CrewMemberItem {
    id: number;
    name: string;
}

export interface FeedItem {
    id: number;
    name: string;
    action: string;
    time: string;
    type: 'complete' | 'milestone' | 'proof';
}

export interface CheckInPhotoItem {
    id: number;
    imageUrl?: string;
}

export interface MyCrewDetailResponse {
    crewInfo: CrewInfo;
    memberProgress: MemberProgressItem[];
    myActions: MyActionItem[];
    members: CrewMemberItem[];
    feeds: FeedItem[];
    myCheckIns: CheckInPhotoItem[];
}