import React, { useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'; // 🛠️ 내비게이션을 위해 추가
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface FeedItem {
    checkInId: number;
    nickname: string;
    profileImageUrl: string | null;
    goalTitle: string;
    actionTitle: string;
    proofImageUrl: string | null;
    aiFeedback: string | null;
    note: string | null;
    checkinDate: string;
    likeCount: number;
    isLikedByMe: boolean;
    commentCount: number;
    reactionCounts: Record<string, number>;
    myReactions: string[];
}

interface CrewFeedTabProps {
    feeds: FeedItem[];
    getFullImageUrl: (url?: string) => string | null;
    onToggleLike: (checkInId: number, isLiked: boolean) => void;
    onToggleReaction: (checkInId: number, emoji: string) => void;
    onOpenComments: (checkInId: number) => void;
}

/**
 * 좋아요 버튼 컴포넌트
 */
function LikeButton({
                        checkInId,
                        likeCount,
                        isLikedByMe,
                        onToggleLike,
                    }: {
    checkInId: number;
    likeCount: number;
    isLikedByMe: boolean;
    onToggleLike: (id: number, liked: boolean) => void;
}) {
    const { theme } = useTheme();
    const C = theme.colors;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePress = () => {
        Animated.sequence([
            Animated.timing(scaleAnim, { toValue: 1.4, duration: 100, useNativeDriver: true }),
            Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        ]).start();
        onToggleLike(checkInId, isLikedByMe);
    };

    return (
        <TouchableOpacity onPress={handlePress} style={styles.likeBtn} activeOpacity={0.7}>
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Ionicons
                    name={isLikedByMe ? 'heart' : 'heart-outline'}
                    size={18}
                    color={isLikedByMe ? '#FF3048' : C.text400}
                />
            </Animated.View>
            <Text style={[styles.likeCount, { color: isLikedByMe ? '#FF3048' : C.text400 }]}>
                {likeCount > 0 ? likeCount : ''}
            </Text>
        </TouchableOpacity>
    );
}

const CHEER_EMOJIS = ['🔥', '💪', '👏', '🏆', '⚡'] as const;

function CheerBar({
                      checkInId,
                      reactionCounts,
                      myReactions,
                      onToggleReaction
                  }: {
    checkInId: number;
    reactionCounts: Record<string, number>;
    myReactions: string[];
    onToggleReaction: (id: number, emoji: string) => void;
}) {
    const { theme } = useTheme();
    const C = theme.colors;

    return (
        <View style={styles.cheerBar}>
            {CHEER_EMOJIS.map((emoji) => {
                const active = myReactions?.includes(emoji);
                const count = reactionCounts[emoji] || 0;

                return (
                    <TouchableOpacity
                        key={emoji}
                        onPress={() => onToggleReaction(checkInId, emoji)}
                        style={[
                            styles.cheerBtn,
                            {
                                backgroundColor: active ? C.primaryGlow : C.bg400,
                                borderColor: active ? C.primaryBorder : C.border200,
                            },
                        ]}
                        activeOpacity={0.75}
                    >
                        <Text style={styles.cheerEmoji}>{emoji}</Text>
                        {count > 0 && (
                            <Text style={[styles.cheerCount, { color: active ? C.primary : C.text400 }]}>
                                {count}
                            </Text>
                        )}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

/**
 * 메인 크루 피드 탭 컴포넌트
 */
export default function CrewFeedTab({
                                        feeds,
                                        getFullImageUrl,
                                        onToggleLike,
                                        onToggleReaction,
                                        onOpenComments
                                    }: CrewFeedTabProps) {
    const { theme } = useTheme();
    const router = useRouter(); // 🛠️ 라우터 초기화
    const S = createStyles(theme.colors);
    const C = theme.colors;

    // 🛠️ 댓글 화면으로 이동하는 핸들러
    const handleCommentPress = (checkInId: number) => {
        // 1. 필요한 경우 부모의 콜백 실행
        onOpenComments(checkInId);

        // 2. 댓글 상세 화면으로 이동 (파라미터로 checkInId 전달)
        router.push({
            pathname: '/social/comments' as any,
            params: { checkInId }
        });
    };

    return (
        <View style={styles.container}>
            {/* 헤더 섹션 */}
            <View style={S.rowBetween}>
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>실시간 레이스 피드</Text>
                <View style={[S.rowCenter, { gap: 4 }]}>
                    <Ionicons name="people-outline" size={14} color={C.text400} />
                    <Text style={[S.caption, { color: C.text400 }]}>{(feeds || []).length} posts</Text>
                </View>
            </View>

            {/* 피드 목록 */}
            {!feeds || feeds.length === 0 ? (
                <View style={[S.emptyBox, {
                    paddingVertical: Spacing.huge,
                    backgroundColor: C.bg300,
                    borderRadius: Radius.lg,
                    borderWidth: 1,
                    borderColor: C.border100
                }]}>
                    <Ionicons name="chatbubbles-outline" size={32} color={C.text400} />
                    <Text style={[styles.placeholder, { color: C.text500, marginTop: Spacing.md }]}>
                        아직 크루원들의 소식이 없어요.
                    </Text>
                </View>
            ) : (
                feeds.map((feed) => (
                    <View
                        key={feed.checkInId}
                        style={[
                            styles.feedCard,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                            theme.shadows.card,
                        ]}
                    >
                        {/* 카드 헤더: 아바타 및 정보 */}
                        <View style={styles.cardHeader}>
                            <View style={[styles.avatarSmall, { backgroundColor: C.bg400 }]}>
                                {feed.profileImageUrl ? (
                                    <Image source={{ uri: getFullImageUrl(feed.profileImageUrl) || undefined }} style={styles.avatarImg} />
                                ) : (
                                    <Text style={[styles.avatarText, { color: C.text300 }]}>
                                        {feed.nickname?.slice(0, 1) ?? '?'}
                                    </Text>
                                )}
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.feedName, { color: C.text100 }]}>
                                    {feed.nickname} <Text style={[S.caption, { color: C.text400, fontWeight: '400' }]}>님이 레이스 중</Text>
                                </Text>
                                <Text style={[styles.goalLabel, { color: C.primary }]} numberOfLines={1}>
                                    {feed.goalTitle}
                                </Text>
                            </View>
                            <Text style={[styles.feedTime, { color: C.text500 }]}>{feed.checkinDate}</Text>
                        </View>

                        {/* 카드 몸체: 체크인 내용 */}
                        <View style={[styles.cardContent, { backgroundColor: C.bg400, borderRadius: Radius.md }]}>
                            <View style={S.rowBetween}>
                                <Text style={[styles.actionTitle, { color: C.text100 }]}>{feed.actionTitle}</Text>
                                <View style={[styles.statusBadge, { backgroundColor: C.successBg, borderColor: C.successBorder }]}>
                                    <Text style={[styles.statusText, { color: C.success }]}>완주 완료</Text>
                                </View>
                            </View>
                            {!!feed.note && <Text style={[styles.feedNote, { color: C.text200 }]}>{feed.note}</Text>}
                            {feed.proofImageUrl && (
                                <View style={styles.imageContainer}>
                                    <Image source={{ uri: getFullImageUrl(feed.proofImageUrl) || undefined }} style={styles.proofImage} resizeMode="cover" />
                                </View>
                            )}
                        </View>

                        {/* AI 피드백 섹션 */}
                        {feed.aiFeedback && (
                            <View style={[styles.aiFeedbackBox, { borderLeftColor: C.primary }]}>
                                <View style={S.rowCenter}>
                                    <Ionicons name="ribbon" size={12} color={C.primary} />
                                    <Text style={[styles.aiLabel, { color: C.primary }]}>체크인 감독관</Text>
                                </View>
                                <Text style={[styles.aiText, { color: C.text200 }]}>"{feed.aiFeedback}"</Text>
                            </View>
                        )}

                        {/* 하단 액션 바: 좋아요 및 댓글 */}
                        <View style={[styles.likeBar, { borderTopColor: C.border200 }]}>
                            <LikeButton
                                checkInId={feed.checkInId}
                                likeCount={feed.likeCount ?? 0}
                                isLikedByMe={feed.isLikedByMe ?? false}
                                onToggleLike={onToggleLike}
                            />

                            {/* 🛠️ 댓글 버튼 클릭 시 handleCommentPress 실행 */}
                            <TouchableOpacity
                                style={styles.commentBtn}
                                onPress={() => handleCommentPress(feed.checkInId)}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="chatbubble-outline" size={17} color={C.text400} />
                                <Text style={[styles.likeCount, { color: C.text400 }]}>
                                    {feed.commentCount > 0 ? feed.commentCount : '댓글 달기'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* 응원 이모지 바 */}
                        <CheerBar
                            checkInId={feed.checkInId}
                            reactionCounts={feed.reactionCounts || {}}
                            myReactions={feed.myReactions || []}
                            onToggleReaction={onToggleReaction}
                        />
                    </View>
                ))
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: Spacing.huge },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: Spacing.lg, fontFamily: 'SUIT-Bold' },
    placeholder: { fontSize: 14, textAlign: 'center', fontFamily: 'SUIT' },
    feedCard: { borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.lg },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    avatarSmall: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center', marginRight: 12, overflow: 'hidden' },
    avatarImg: { width: '100%', height: '100%' },
    avatarText: { fontSize: 14, fontWeight: '700', fontFamily: 'SUIT' },
    feedName: { fontSize: 14, fontWeight: '700', fontFamily: 'SUIT' },
    goalLabel: { fontSize: 11, fontWeight: '600', marginTop: 1, fontFamily: 'SUIT' },
    feedTime: { fontSize: 10, alignSelf: 'flex-start', marginTop: 2, fontFamily: 'SUIT' },
    cardContent: { padding: Spacing.md, gap: Spacing.sm },
    actionTitle: { fontSize: 15, fontWeight: '800', fontFamily: 'SUIT-Bold' },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, borderWidth: 1 },
    statusText: { fontSize: 10, fontWeight: '700', fontFamily: 'SUIT' },
    feedNote: { fontSize: 13, lineHeight: 18, fontFamily: 'SUIT' },
    imageContainer: { width: '100%', aspectRatio: 4 / 3, borderRadius: Radius.md, overflow: 'hidden', marginTop: Spacing.xs },
    proofImage: { width: '100%', height: '100%' },
    aiFeedbackBox: { marginTop: Spacing.md, paddingLeft: Spacing.md, borderLeftWidth: 3, gap: 4 },
    aiLabel: { fontSize: 10, fontWeight: '900', marginLeft: 4, letterSpacing: 0.5, fontFamily: 'SUIT' },
    aiText: { fontSize: 12, lineHeight: 18, fontStyle: 'italic', fontFamily: 'SUIT' },
    likeBar: { marginTop: Spacing.md, paddingTop: Spacing.sm, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
    likeBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 4 },
    commentBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 4, marginLeft: 4 },
    likeCount: { fontSize: 13, fontWeight: '600', minWidth: 14, fontFamily: 'SUIT' },
    cheerBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
    cheerBtn: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4 },
    cheerEmoji: { fontSize: 14 },
    cheerCount: { fontSize: 11, fontWeight: '700' },
});
