import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';


interface MemberProgressItem {
    id: number;
    name: string;
    progress: number;
    isMe: boolean;
}

interface FeedItem {
    checkInId: number;
    nickname: string;
    checkinDate: string;
}

interface CrewAnalysisTabProps {
    memberProgress: MemberProgressItem[];
    leaderboard: any[];
    feeds: FeedItem[];
}


interface BriefingLine {
    icon: string;
    color: string;
    bg: string;
    border: string;
    text: string;
}

function buildAiBriefing(
    memberProgress: MemberProgressItem[],
    feeds: FeedItem[],
): BriefingLine[] {
    if (memberProgress.length === 0) {
        return [
            {
                icon: 'information-circle-outline',
                color: '#5B8DEF',
                bg: '#0C192922',
                border: '#5B8DEF33',
                text: '아직 레이스 데이터가 쌓이는 중이에요. 첫 체크인을 해보세요!',
            },
        ];
    }

    const lines: BriefingLine[] = [];
    const sorted = [...memberProgress].sort((a, b) => b.progress - a.progress);
    const avg = Math.round(
        memberProgress.reduce((s, m) => s + m.progress, 0) / memberProgress.length,
    );
    const top = sorted[0];
    const me = memberProgress.find((m) => m.isMe);

    if (avg >= 80) {
        lines.push({
            icon: 'flame',
            color: '#F39B28',
            bg: '#2A1F0022',
            border: '#F39B2833',
            text: `크루 평균 ${avg}%! 결승선이 눈앞입니다. 전력 질주하세요!`,
        });
    } else if (avg >= 50) {
        lines.push({
            icon: 'trending-up',
            color: '#27C36A',
            bg: '#0F241922',
            border: '#27C36A33',
            text: `평균 ${avg}% 완료! 크루 전체가 중반을 넘겼어요. 꾸준히 나아가고 있네요.`,
        });
    } else if (avg >= 20) {
        lines.push({
            icon: 'footsteps-outline',
            color: '#5B8DEF',
            bg: '#0C192922',
            border: '#5B8DEF33',
            text: `크루 평균 ${avg}%. 이제 본격적인 레이스가 시작됐어요!`,
        });
    } else {
        lines.push({
            icon: 'rocket-outline',
            color: '#A78BFA',
            bg: '#1E1B4B22',
            border: '#A78BFA33',
            text: `크루가 레이스를 준비 중이에요. 오늘 첫 체크인으로 시동을 걸어보세요!`,
        });
    }

    if (top && !top.isMe) {
        lines.push({
            icon: 'trophy-outline',
            color: '#F39B28',
            bg: '#2A1F0022',
            border: '#F39B2833',
            text: `${top.name}님이 ${top.progress}%로 선두를 달리고 있어요!`,
        });
    }

    if (me) {
        const myRank = sorted.findIndex((m) => m.isMe) + 1;
        if (myRank === 1) {
            lines.push({
                icon: 'ribbon-outline',
                color: '#FF3048',
                bg: '#2A0A0A22',
                border: '#FF304833',
                text: `나(${me.progress}%)가 1위! 격차를 벌려봐요 🏁`,
            });
        } else {
            const ahead = sorted[myRank - 2];
            const gap = ahead.progress - me.progress;
            lines.push({
                icon: 'locate-outline',
                color: '#5B8DEF',
                bg: '#0C192922',
                border: '#5B8DEF33',
                text: `나는 현재 ${myRank}위(${me.progress}%). ${ahead.name}님과 ${gap}% 차이예요!`,
            });
        }
    }

    const recentCounts: Record<string, number> = {};
    feeds.forEach((f) => {
        recentCounts[f.nickname] = (recentCounts[f.nickname] ?? 0) + 1;
    });
    const mvpEntry = Object.entries(recentCounts).sort((a, b) => b[1] - a[1])[0];
    const inactiveMember = sorted.find(
        (m) => !m.isMe && (recentCounts[m.name] ?? 0) === 0,
    );

    if (mvpEntry) {
        lines.push({
            icon: 'star-outline',
            color: '#27C36A',
            bg: '#0F241922',
            border: '#27C36A33',
            text: `${mvpEntry[0]}님이 ${mvpEntry[1]}회 체크인으로 최다 활동 중!`,
        });
    }
    if (inactiveMember) {
        lines.push({
            icon: 'megaphone-outline',
            color: '#F39B28',
            bg: '#2A1F0022',
            border: '#F39B2833',
            text: `${inactiveMember.name}님이 아직 체크인이 없어요. 모두 응원 한 마디 보내보세요!`,
        });
    }

    return lines;
}


function getEmotionFromProgress(avg: number): 'overjoyed' | 'happy' | 'instruct' | 'sad' {
    if (avg >= 80) return 'overjoyed';
    if (avg >= 50) return 'happy';
    if (avg >= 20) return 'instruct';
    return 'sad';
}

function AiBriefingCard({
    memberProgress,
    feeds,
    C,
    shadows,
}: {
    memberProgress: MemberProgressItem[];
    feeds: FeedItem[];
    C: any;
    shadows: any;
}) {
    const briefing = useMemo(
        () => buildAiBriefing(memberProgress, feeds),
        [memberProgress, feeds],
    );

    const avg = memberProgress.length
        ? Math.round(memberProgress.reduce((s, m) => s + m.progress, 0) / memberProgress.length)
        : 0;
    const emotion = getEmotionFromProgress(avg);

    return (
        <View
            style={[
                styles.card,
                { backgroundColor: C.bg300, borderColor: C.border100 },
                shadows.card,
            ]}
        >
            <View style={styles.briefingHeader}>
                <CheckinCarCharacter emotion={emotion} width={64} height={64} />
                <View style={[styles.briefingSpeechBubble, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                    <View style={[styles.bubbleTail, { borderRightColor: C.border100 }]} />
                    <View style={[styles.bubbleTailInner, { borderRightColor: C.bg400 }]} />
                    <View style={styles.briefingTitleRow}>
                        <Ionicons name="sparkles" size={13} color={C.primary} />
                        <Text style={[styles.briefingTitle, { color: C.text100 }]}>
                            AI 크루 브리핑
                        </Text>
                    </View>
                    <Text style={[styles.briefingSubtitle, { color: C.text500 }]}>
                        현재 크루 상황 종합 분석
                    </Text>
                </View>
            </View>

            <View style={styles.briefingLines}>
                {briefing.map((line, idx) => (
                    <View
                        key={idx}
                        style={[
                            styles.briefingLine,
                            {
                                backgroundColor: line.bg,
                                borderColor: line.border,
                            },
                        ]}
                    >
                        <Ionicons
                            name={line.icon as any}
                            size={14}
                            color={line.color}
                            style={{ marginTop: 1 }}
                        />
                        <Text
                            style={[
                                styles.briefingLineText,
                                { color: C.text200 },
                            ]}
                        >
                            {line.text}
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
}


const MEDALS = ['🥇', '🥈', '🥉'];

export default function CrewAnalysisTab({
    memberProgress,
    leaderboard,
    feeds,
}: CrewAnalysisTabProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const avgProgress = useMemo(() => {
        if (!memberProgress.length) return 0;
        return Math.round(
            memberProgress.reduce((acc, m) => acc + (m.progress ?? 0), 0) /
                memberProgress.length,
        );
    }, [memberProgress]);

    const sortedProgress = useMemo(
        () => [...memberProgress].sort((a, b) => b.progress - a.progress),
        [memberProgress],
    );

    const checkInCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        feeds.forEach((f) => {
            counts[f.nickname] = (counts[f.nickname] ?? 0) + 1;
        });
        return Object.entries(counts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    }, [feeds]);

    const maxCheckIns = checkInCounts[0]?.count ?? 1;

    const rankList =
        leaderboard.length > 0
            ? leaderboard
            : sortedProgress.map((m, i) => ({
                  rank: i + 1,
                  nickname: m.name,
                  totalDistance: m.progress,
                  isMe: m.isMe,
              }));

    return (
        <View>
            <AiBriefingCard
                memberProgress={memberProgress}
                feeds={feeds}
                C={C}
                shadows={theme.shadows}
            />

            {memberProgress.length > 0 && (
                <View
                    style={[
                        styles.card,
                        { backgroundColor: C.bg300, borderColor: C.border100 },
                        theme.shadows.card,
                    ]}
                >
                    <Text style={[styles.sectionTitle, { color: C.text200 }]}>
                        크루 평균 진행률
                    </Text>
                    <View
                        style={[
                            styles.avgRow,
                            {
                                backgroundColor: C.primaryGlow,
                                borderColor: C.primaryBorder,
                            },
                        ]}
                    >
                        <View style={styles.avgLeft}>
                            <Text
                                style={[styles.avgValue, { color: C.primary }]}
                            >
                                {avgProgress}%
                            </Text>
                            <Text
                                style={[styles.avgLabel, { color: C.text400 }]}
                            >
                                전체 평균
                            </Text>
                        </View>
                        <View
                            style={[
                                styles.avgBarBg,
                                { backgroundColor: C.bg400 },
                            ]}
                        >
                            <View
                                style={[
                                    styles.avgBarFill,
                                    {
                                        width: `${avgProgress}%`,
                                        backgroundColor: C.primary,
                                    },
                                ]}
                            />
                        </View>
                    </View>
                </View>
            )}

            <View
                style={[
                    styles.card,
                    { backgroundColor: C.bg300, borderColor: C.border100 },
                    theme.shadows.card,
                ]}
            >
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>
                    멤버 진행률
                </Text>

                {sortedProgress.length === 0 ? (
                    <Text
                        style={[styles.placeholder, { color: C.text500 }]}
                    >
                        아직 진행 데이터가 없어요.
                    </Text>
                ) : (
                    sortedProgress.map((member, idx) => (
                        <View key={member.id} style={styles.barRow}>
                            <View style={styles.barLabelRow}>
                                <View style={S.rowCenter}>
                                    <Text
                                        style={[
                                            styles.rankMini,
                                            {
                                                color:
                                                    idx < 3
                                                        ? '#F39B28'
                                                        : C.text500,
                                            },
                                        ]}
                                    >
                                        {idx < 3 ? MEDALS[idx] : `${idx + 1}`}
                                    </Text>
                                    <Text
                                        style={[
                                            styles.barName,
                                            {
                                                color: member.isMe
                                                    ? C.primary
                                                    : C.text200,
                                            },
                                        ]}
                                    >
                                        {member.name}
                                        {member.isMe ? ' (나)' : ''}
                                    </Text>
                                </View>
                                <Text
                                    style={[
                                        styles.barPercent,
                                        { color: C.text400 },
                                    ]}
                                >
                                    {member.progress}%
                                </Text>
                            </View>
                            <View
                                style={[
                                    styles.barBg,
                                    { backgroundColor: C.bg400 },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.barFill,
                                        {
                                            width: `${member.progress}%`,
                                            backgroundColor: member.isMe
                                                ? C.primary
                                                : idx === 0
                                                ? '#F39B28'
                                                : C.text300,
                                        },
                                    ]}
                                />
                            </View>
                        </View>
                    ))
                )}
            </View>

            {checkInCounts.length > 0 && (
                <View
                    style={[
                        styles.card,
                        { backgroundColor: C.bg300, borderColor: C.border100 },
                        theme.shadows.card,
                    ]}
                >
                    <Text style={[styles.sectionTitle, { color: C.text200 }]}>
                        체크인 활동 횟수
                    </Text>
                    {checkInCounts.map((item, idx) => (
                        <View key={item.name} style={styles.barRow}>
                            <View style={styles.barLabelRow}>
                                <Text
                                    style={[
                                        styles.barName,
                                        { color: C.text200 },
                                    ]}
                                >
                                    {MEDALS[idx] ?? `${idx + 1}.`} {item.name}
                                </Text>
                                <Text
                                    style={[
                                        styles.barPercent,
                                        { color: C.text400 },
                                    ]}
                                >
                                    {item.count}회
                                </Text>
                            </View>
                            <View
                                style={[
                                    styles.barBg,
                                    { backgroundColor: C.bg400 },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.barFill,
                                        {
                                            width: `${Math.round(
                                                (item.count / maxCheckIns) *
                                                    100,
                                            )}%`,
                                            backgroundColor:
                                                idx === 0
                                                    ? '#F39B28'
                                                    : C.text300,
                                        },
                                    ]}
                                />
                            </View>
                        </View>
                    ))}
                </View>
            )}

            <View
                style={[
                    styles.card,
                    { backgroundColor: C.bg300, borderColor: C.border100 },
                    theme.shadows.card,
                ]}
            >
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>
                    종합 순위
                </Text>
                {rankList.length === 0 ? (
                    <Text
                        style={[styles.placeholder, { color: C.text500 }]}
                    >
                        순위 데이터가 없어요.
                    </Text>
                ) : (
                    rankList.slice(0, 5).map((entry: any, idx: number) => {
                        const rank = entry.rank ?? idx + 1;
                        const name = entry.nickname ?? entry.name;
                        const score =
                            entry.totalDistance ?? entry.progress ?? 0;
                        const isMe = entry.isMe ?? false;
                        return (
                            <View
                                key={idx}
                                style={[
                                    styles.rankRow,
                                    { borderBottomColor: C.border200 },
                                    isMe && {
                                        backgroundColor: C.primaryGlow,
                                        borderRadius: Radius.sm,
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.rankNum,
                                        {
                                            color:
                                                rank <= 3
                                                    ? '#F39B28'
                                                    : C.text400,
                                        },
                                    ]}
                                >
                                    {MEDALS[rank - 1] ?? `${rank}`}
                                </Text>
                                <Text
                                    style={[
                                        styles.rankName,
                                        {
                                            color: isMe
                                                ? C.primary
                                                : C.text200,
                                        },
                                    ]}
                                >
                                    {name}
                                    {isMe ? ' (나)' : ''}
                                </Text>
                                <Text
                                    style={[
                                        styles.rankScore,
                                        { color: C.text400 },
                                    ]}
                                >
                                    {typeof score === 'number'
                                        ? `${score}%`
                                        : score}
                                </Text>
                            </View>
                        );
                    })
                )}
            </View>
        </View>
    );
}


const styles = StyleSheet.create({
    card: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        marginBottom: Spacing.lg,
        fontFamily: 'SUIT-Bold',
    },
    placeholder: {
        fontSize: 14,
        textAlign: 'center',
        marginVertical: Spacing.xl,
        fontFamily: 'SUIT',
    },

    briefingHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
    briefingSpeechBubble: {
        flex: 1,
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        position: 'relative',
        marginLeft: 6,
    },
    bubbleTail: {
        position: 'absolute',
        left: -8,
        top: 16,
        width: 0,
        height: 0,
        borderTopWidth: 7,
        borderBottomWidth: 7,
        borderRightWidth: 8,
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
    },
    bubbleTailInner: {
        position: 'absolute',
        left: -6,
        top: 17,
        width: 0,
        height: 0,
        borderTopWidth: 6,
        borderBottomWidth: 6,
        borderRightWidth: 7,
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
    },
    briefingTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    briefingTitle: {
        fontSize: 15,
        fontWeight: '800',
        fontFamily: 'SUIT-Bold',
    },
    briefingSubtitle: {
        fontSize: 11,
        fontWeight: '500',
        marginTop: 2,
        fontFamily: 'SUIT',
    },
    briefingLines: {
        gap: Spacing.sm,
    },
    briefingLine: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.sm,
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    briefingLineText: {
        fontSize: 13,
        lineHeight: 19,
        flex: 1,
        fontFamily: 'SUIT',
    },

    avgRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.md,
        gap: Spacing.md,
    },
    avgLeft: {
        alignItems: 'center',
        width: 56,
    },
    avgValue: {
        fontSize: 20,
        fontWeight: '900',
        fontFamily: 'SUIT-Bold',
    },
    avgLabel: {
        fontSize: 10,
        fontWeight: '600',
        fontFamily: 'SUIT',
    },
    avgBarBg: {
        flex: 1,
        height: 10,
        borderRadius: 5,
        overflow: 'hidden',
    },
    avgBarFill: {
        height: '100%',
        borderRadius: 5,
    },

    barRow: {
        marginBottom: Spacing.md,
    },
    barLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    rankMini: {
        fontSize: 13,
        width: 22,
        fontFamily: 'SUIT',
    },
    barName: {
        fontSize: 13,
        fontWeight: '600',
        fontFamily: 'SUIT',
    },
    barPercent: {
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'SUIT',
    },
    barBg: {
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        borderRadius: 4,
    },

    rankRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.xs,
        borderBottomWidth: 1,
    },
    rankNum: {
        fontSize: 16,
        fontWeight: '700',
        width: 36,
        fontFamily: 'SUIT-Bold',
    },
    rankName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'SUIT',
    },
    rankScore: {
        fontSize: 13,
        fontWeight: '600',
        fontFamily: 'SUIT',
    },
});
