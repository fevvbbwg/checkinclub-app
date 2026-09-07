import React, { useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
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
}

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

export default function CrewFeedTab({
                                        feeds,
                                        getFullImageUrl,
                                        onToggleLike,
                                        onToggleReaction,
                                    }: CrewFeedTabProps) {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const handleCommentPress = (checkInId: number) => {
        router.push({
            pathname: '/crew/CrewComment' as any,
            params: { checkInId }
        });
    };

    return (
        <View style={styles.container}>
            <View style={S.rowBetween}>
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>실시간 레이스 피드</Text>
                <View style={[S.rowCenter, { gap: 4 }]}>
                    <Ionicons name="people-outline" size={14} color={C.text400} />
                    <Text style={[S.caption, { color: C.text400 }]}>{(feeds || []).length} posts</Text>
                </View>
            </View>

            {!feeds || feeds.length === 0 ? (
                <View style={[S.emptyBox, {
                    paddingVertical: Spacing.huge,
                    backgroundColor: C.bg300,
                    borderRadius: Radius.lg,
                    borderWidth: 1.5,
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

                        {feed.aiFeedback && (
                            <View style={[styles.aiFeedbackBox, { borderLeftColor: C.primary }]}>
                                <View style={S.rowCenter}>
                                    <Ionicons name="ribbon" size={12} color={C.primary} />
                                    <Text style={[styles.aiLabel, { color: C.primary }]}>체크인 감독관</Text>
                                </View>
                                <Text style={[styles.aiText, { color: C.text200 }]}>"{feed.aiFeedback}"</Text>
                            </View>
                        )}

                        <View style={[styles.likeBar, { borderTopColor: C.border200 }]}>
                            <LikeButton
                                checkInId={feed.checkInId}
                                likeCount={feed.likeCount ?? 0}
                                isLikedByMe={feed.isLikedByMe ?? false}
                                onToggleLike={onToggleLike}
                            />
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
    sectionTitle: { fontSize: 12, fontWeight: '400', marginBottom: Spacing.lg, fontFamily: 'Mona' },
    placeholder: { fontSize: 12, textAlign: 'center', fontFamily: 'Mona' },
    feedCard: { borderRadius: Radius.xl, borderWidth: 1.5, padding: Spacing.lg, marginBottom: Spacing.lg },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    avatarSmall: { width: 38, height: 38, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 12, overflow: 'hidden' },
    avatarImg: { width: '100%', height: '100%' },
    avatarText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    feedName: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    goalLabel: { fontSize: 12, fontWeight: '400', marginTop: 1, fontFamily: 'Mona' },
    feedTime: { fontSize: 12, alignSelf: 'flex-start', marginTop: 2, fontFamily: 'Mona' },
    cardContent: { padding: Spacing.md, gap: Spacing.sm },
    actionTitle: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, borderWidth: 1.5 },
    statusText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    feedNote: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona' },
    imageContainer: { width: '100%', aspectRatio: 4 / 3, borderRadius: Radius.md, overflow: 'hidden', marginTop: Spacing.xs },
    proofImage: { width: '100%', height: '100%' },
    aiFeedbackBox: { marginTop: Spacing.md, paddingLeft: Spacing.md, borderLeftWidth: 3, gap: 4 },
    aiLabel: { fontSize: 12, fontWeight: '400', marginLeft: 4, letterSpacing: 0.5, fontFamily: 'Mona' },
    aiText: { fontSize: 12, lineHeight: 18, fontStyle: 'italic', fontFamily: 'Mona' },
    likeBar: { marginTop: Spacing.md, paddingTop: Spacing.sm, borderTopWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 12 },
    likeBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 4 },
    commentBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 4, marginLeft: 4 },
    likeCount: { fontSize: 12, fontWeight: '400', minWidth: 14, fontFamily: 'Mona' },
    cheerBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
    cheerBtn: { borderWidth: 1.5, borderRadius: 22, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4 },
    cheerEmoji: { fontSize: 12 },
    cheerCount: { fontSize: 12, fontWeight: '400' },
});
