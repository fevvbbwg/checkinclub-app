import React, { useEffect, useState } from 'react';
import {
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    FadeInRight,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { CourseAction } from '@/types/crew';


function MemberDetailSheet({
    member,
    crewId,
    getFullImageUrl,
    onClose,
}: {
    member: any | null;
    crewId?: number;
    getFullImageUrl: (url?: string) => string | null;
    onClose: () => void;
}) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const sheetY = useSharedValue(600);

    useEffect(() => {
        sheetY.value = member
            ? withSpring(0, { damping: 20, stiffness: 160 })
            : withTiming(600, { duration: 250 });
    }, [member]);

    const sheetStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: sheetY.value }],
    }));

    if (!member) return null;

    const sortedActions: CourseAction[] = [...(member.courseActions ?? [])].sort(
        (a: CourseAction, b: CourseAction) => a.sequenceOrder - b.sequenceOrder,
    );
    const completedCount = sortedActions.filter((a) => a.isCompleted).length;
    const profileUri = getFullImageUrl(member.profileImageUrl);

    return (
        <Modal visible={!!member} transparent animationType="none" onRequestClose={onClose}>
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={[styles.sheetOverlay, { backgroundColor: C.overlay }]}>
                    <TouchableWithoutFeedback>
                        <Animated.View
                            style={[
                                styles.sheetPanel,
                                { backgroundColor: C.bg300, borderColor: C.border100 },
                                sheetStyle,
                            ]}
                        >
                            <View style={[styles.sheetHandle, { backgroundColor: C.border200 }]} />

                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.sheetProfileRow}>
                                    <View style={[styles.sheetAvatar, { backgroundColor: C.bg400 }]}>
                                        {profileUri ? (
                                            <Image source={{ uri: profileUri }} style={{ width: '100%', height: '100%' }} />
                                        ) : (
                                            <Text style={[styles.sheetAvatarText, { color: C.text300 }]}>
                                                {member.name?.slice(0, 1) ?? '?'}
                                            </Text>
                                        )}
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                                            <Text style={[styles.sheetName, { color: C.text100 }]}>{member.name}</Text>
                                            {member.role === 'LEADER' && (
                                                <View style={[styles.leaderBadge, { backgroundColor: C.primary }]}>
                                                    <Text style={styles.leaderBadgeText}>캡틴</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={[styles.sheetRole, { color: C.text400 }]}>
                                            {member.role === 'LEADER' ? '레이스 캡틴' : '레이서'}
                                        </Text>
                                        <View style={[styles.progressBadge, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                                            <Text style={[styles.progressBadgeText, { color: C.primary }]}>
                                                오늘 {completedCount}/{sortedActions.length} 완료
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                {sortedActions.length > 0 ? (
                                    <View style={[styles.courseCard, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                                        <Text style={[styles.sectionLabel, { color: C.text400 }]}>체크인 코스</Text>
                                        {sortedActions.map((action, idx) => {
                                            const isLast = idx === sortedActions.length - 1;
                                            return (
                                                <View key={action.sequenceOrder}>
                                                    <View style={styles.actionRow}>
                                                        <View style={[
                                                            styles.orderBadge,
                                                            {
                                                                backgroundColor: action.isCompleted ? C.primaryGlow : C.bg300,
                                                                borderColor: action.isCompleted ? C.primaryBorder : C.border200,
                                                            },
                                                        ]}>
                                                            <Text style={[styles.orderText, { color: action.isCompleted ? C.primary : C.text400 }]}>
                                                                {action.sequenceOrder}
                                                            </Text>
                                                        </View>

                                                        <Text
                                                            style={[
                                                                styles.actionName,
                                                                {
                                                                    color: action.isCompleted ? C.text300 : C.text100,
                                                                    textDecorationLine: action.isCompleted ? 'line-through' : 'none',
                                                                    flex: 1,
                                                                },
                                                            ]}
                                                            numberOfLines={2}
                                                        >
                                                            {action.milestoneName}
                                                        </Text>

                                                        <Ionicons
                                                            name={action.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
                                                            size={20}
                                                            color={action.isCompleted ? C.success : C.border200}
                                                        />
                                                    </View>
                                                    {!isLast && (
                                                        <View style={[styles.actionDivider, { backgroundColor: C.border100 }]} />
                                                    )}
                                                </View>
                                            );
                                        })}
                                    </View>
                                ) : (
                                    <View style={[S.emptyBox, { paddingVertical: Spacing.xl }]}>
                                        <Ionicons name="list-outline" size={28} color={C.text400} />
                                        <Text style={[S.emptyText, { marginTop: Spacing.sm }]}>코스가 아직 없어요</Text>
                                    </View>
                                )}

                                {crewId && (
                                    <TouchableOpacity
                                        style={[styles.sheetCta, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                                        onPress={() => {
                                            onClose();
                                            router.push({
                                                pathname: '/goal/[goalId]/GoalRaceScreen',
                                                params: {
                                                    goalId: '0',
                                                    readOnly: 'true',
                                                    viewUserId: String(member.id),
                                                    crewId: String(crewId),
                                                    viewUserName: member.name,
                                                },
                                            });
                                        }}
                                        activeOpacity={0.8}
                                    >
                                        <Ionicons name="map-outline" size={15} color={C.primary} />
                                        <Text style={[styles.sheetCtaText, { color: C.primary }]}>레이스 코스 전체 보기</Text>
                                        <Ionicons name="chevron-forward" size={14} color={C.primary} />
                                    </TouchableOpacity>
                                )}
                            </ScrollView>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}


function MemberRow({
    member,
    delay,
    getFullImageUrl,
    onPress,
}: {
    member: any;
    delay: number;
    getFullImageUrl: (url?: string) => string | null;
    onPress: (member: any) => void;
}) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const sortedActions: CourseAction[] = [...(member.courseActions ?? [])].sort(
        (a: CourseAction, b: CourseAction) => a.sequenceOrder - b.sequenceOrder,
    );
    const completedCount = sortedActions.filter((a) => a.isCompleted).length;
    const totalCount = sortedActions.length;
    const allDone = totalCount > 0 && completedCount === totalCount;

    return (
        <Animated.View entering={FadeInRight.delay(delay).duration(400)}>
            <TouchableOpacity
                onPress={() => onPress(member)}
                activeOpacity={0.75}
                style={[styles.memberRow, { borderBottomColor: C.border100 }]}
            >
                <View style={[styles.avatar, { backgroundColor: C.bg400 }]}>
                    {member.profileImageUrl ? (
                        <Image
                            source={{ uri: getFullImageUrl(member.profileImageUrl) || undefined }}
                            style={{ width: '100%', height: '100%' }}
                        />
                    ) : (
                        <Text style={[styles.avatarText, { color: C.text300 }]}>
                            {member.name?.slice(0, 1) ?? '?'}
                        </Text>
                    )}
                </View>

                <View style={{ flex: 1, marginLeft: Spacing.md }}>
                    <View style={S.rowCenter}>
                        <Text style={[styles.memberName, { color: C.text100 }]} numberOfLines={1}>
                            {member.name}
                        </Text>
                        {member.role === 'LEADER' && (
                            <View style={[styles.leaderBadge, { backgroundColor: C.primary }]}>
                                <Text style={styles.leaderBadgeText}>캡틴</Text>
                            </View>
                        )}
                    </View>
                    <Text style={[S.caption, { color: C.text400, marginTop: 2 }]}>
                        {member.role === 'LEADER' ? '레이스 캡틴' : '레이서'}
                    </Text>
                </View>

                {totalCount > 0 && (
                    <View style={[
                        styles.countBadge,
                        {
                            backgroundColor: allDone ? C.successBg : C.bg400,
                            borderColor: allDone ? C.successBorder : C.border100,
                        },
                    ]}>
                        <Ionicons
                            name={allDone ? 'checkmark-circle' : 'ellipse-outline'}
                            size={12}
                            color={allDone ? C.success : C.text400}
                        />
                        <Text style={[styles.countText, { color: allDone ? C.success : C.text400 }]}>
                            {completedCount}/{totalCount}
                        </Text>
                    </View>
                )}

                <Ionicons name="chevron-forward" size={16} color={C.text500} style={{ marginLeft: Spacing.sm }} />
            </TouchableOpacity>
        </Animated.View>
    );
}


interface CrewMemberTabProps {
    members: any[];
    crewId?: number;
    feeds?: any[];
    getFullImageUrl: (url?: string) => string | null;
}

export default function CrewMemberTab({ members, crewId, getFullImageUrl }: CrewMemberTabProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [selectedMember, setSelectedMember] = useState<any | null>(null);

    return (
        <>
            <View style={[styles.card, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <Text style={[S.h4, { color: C.text200, marginBottom: Spacing.lg }]}>
                    멤버 ({members.length})
                </Text>

                {members.length === 0 ? (
                    <Text style={[styles.placeholder, { color: C.text500 }]}>
                        아직 멤버 정보가 없어요.
                    </Text>
                ) : (
                    members.map((member, idx) => (
                        <MemberRow
                            key={member.id}
                            member={member}
                            delay={idx * 60}
                            getFullImageUrl={getFullImageUrl}
                            onPress={setSelectedMember}
                        />
                    ))
                )}
            </View>

            <MemberDetailSheet
                member={selectedMember}
                crewId={crewId}
                getFullImageUrl={getFullImageUrl}
                onClose={() => setSelectedMember(null)}
            />
        </>
    );
}


const styles = StyleSheet.create({
    card: {
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        padding: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    placeholder: {
        fontSize: 12,
        textAlign: 'center',
        marginVertical: Spacing.xl,
    },

    memberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    avatarText: { fontSize: 12, fontWeight: '400' },
    memberName: { fontSize: 12, fontWeight: '400', maxWidth: 120 },
    leaderBadge: {
        marginLeft: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: Radius.xs,
    },
    leaderBadgeText: { color: '#fff', fontSize: 12, fontWeight: '400' },
    countBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        borderWidth: 1.5,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
    },
    countText: { fontSize: 12, fontWeight: '400' },

    sheetOverlay: { flex: 1, justifyContent: 'flex-end' },
    sheetPanel: {
        borderTopLeftRadius: Radius.xxl,
        borderTopRightRadius: Radius.xxl,
        borderWidth: 1.5,
        borderBottomWidth: 0,
        padding: Spacing.xl,
        maxHeight: '80%',
    },
    sheetHandle: {
        width: 40,
        height: 4,
        borderRadius: 6,
        alignSelf: 'center',
        marginBottom: Spacing.lg,
    },
    sheetProfileRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    sheetAvatar: {
        width: 60,
        height: 60,
        borderRadius: 26,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    sheetAvatarText: { fontSize: 24, fontWeight: '400' },
    sheetName: { fontSize: 12, fontWeight: '400' },
    sheetRole: { fontSize: 12, marginTop: 2 },
    progressBadge: {
        borderWidth: 1.5,
        borderRadius: Radius.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 3,
        alignSelf: 'flex-start',
        marginTop: Spacing.sm,
    },
    progressBadgeText: { fontSize: 12, fontWeight: '400' },

    courseCard: {
        borderWidth: 1.5,
        borderRadius: Radius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        marginBottom: Spacing.md,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: Spacing.md,
    },
    orderBadge: {
        width: 26,
        height: 26,
        borderRadius: 18,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    orderText: { fontSize: 12, fontWeight: '400' },
    actionName: { fontSize: 12, fontWeight: '400', lineHeight: 18 },
    actionDivider: { height: StyleSheet.hairlineWidth, marginLeft: 42 },

    sheetCta: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        borderWidth: 1.5,
        borderRadius: Radius.lg,
        paddingVertical: Spacing.md,
        marginBottom: Spacing.lg,
    },
    sheetCtaText: { fontSize: 12, fontWeight: '400' },
});
