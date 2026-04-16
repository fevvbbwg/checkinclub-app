import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius, RacingTheme } from '@/constants/theme';
import { GOAL_TYPE_INFO } from '@/types/goal';

interface GoalResultStepProps {
    goal: any;
    actions: any[];
    handleConfirm: () => void;
    handleBack: () => void;
}

export default function GoalResultStep({
                                            goal,
                                            actions,
                                            handleConfirm,
                                            handleBack,
                                        }: GoalResultStepProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const typeInfo = GOAL_TYPE_INFO[goal.goalType] ?? { icon: 'flag', label: '목표' };
    const typeColor = RacingTheme.goalTypeColors[goal.goalType as keyof typeof RacingTheme.goalTypeColors];

    return (
        <View>
            <View style={{ alignItems: 'center', marginBottom: Spacing.xxxl }}>
                <View
                    style={[
                        styles.iconCircle,
                        { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder },
                    ]}
                >
                    <Ionicons name={typeInfo.icon as any} size={36} color={C.primary} />
                </View>
                <Text style={[S.h2, { marginTop: Spacing.lg, textAlign: 'center' }]}>
                    레이스 코스 설계 완료!
                </Text>
                <Text
                    style={[
                        S.bodyS,
                        {
                            color: C.text400,
                            marginTop: Spacing.sm,
                            textAlign: 'center',
                        },
                    ]}
                >
                    AI 감독관이 최적의 코스를 준비했어요
                </Text>
            </View>

            <View style={[S.cardRed, theme.shadows.red, { marginBottom: Spacing.xxl }]}>
                <View style={[styles.goalTypeBadge, { backgroundColor: typeColor?.bg }]}>
                    <Text
                        style={[
                            S.caption,
                            { color: typeColor?.color, fontWeight: '600' },
                        ]}
                    >
                        {typeInfo.label}
                    </Text>
                </View>

                <Text style={[S.h3, { marginBottom: Spacing.sm }]}>{goal.title}</Text>

                <View style={S.rowCenter}>
                    <Ionicons name="car-sport" size={14} color={C.primary} />
                    <Text
                        style={[
                            S.bodyS,
                            {
                                color: C.primary,
                                marginLeft: Spacing.xs,
                                fontWeight: '600',
                            },
                        ]}
                    >
                        {goal.raceCourse}
                    </Text>
                </View>

                <View style={[S.rowCenter, { marginTop: Spacing.sm }]}>
                    <Ionicons name="play-outline" size={13} color={C.info} />
                    <Text
                        style={[
                            S.caption,
                            {
                                color: C.info,
                                marginLeft: Spacing.xs,
                                fontWeight: '700',
                            },
                        ]}
                    >
                        시작일: {goal.startDate}
                    </Text>
                </View>

                {goal.dDayLabel && (
                    <View style={[S.rowCenter, { marginTop: Spacing.sm }]}>
                        <Ionicons name="flag-outline" size={13} color={C.warning} />
                        <Text
                            style={[
                                S.caption,
                                {
                                    color: C.warning,
                                    marginLeft: Spacing.xs,
                                    fontWeight: '700',
                                },
                            ]}
                        >
                            {goal.dDayLabel} · 마감일: {goal.targetDate}
                        </Text>
                    </View>
                )}
            </View>

            <View style={[S.rowCenter, { marginBottom: Spacing.lg }]}>
                <Ionicons name="flash" size={18} color={C.text100} />
                <Text style={[S.h4, { marginLeft: Spacing.sm }]}>
                    매일 수행할 액션 코스
                </Text>
            </View>

            {actions.map((action, index) => (
                <View
                    key={action.actionId}
                    style={[
                        styles.actionCard,
                        { backgroundColor: C.bg300, borderColor: C.border100 },
                    ]}
                >
                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                        <View style={[styles.indexBadge, { backgroundColor: C.primary }]}>
                            <Text
                                style={[
                                    S.caption,
                                    { color: '#fff', fontWeight: '700' },
                                ]}
                            >
                                {index + 1}
                            </Text>
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={[S.h5, { marginBottom: Spacing.xs }]}>
                                {action.title}
                            </Text>
                            <View style={S.rowCenter}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Ionicons
                                        key={i}
                                        name="star"
                                        size={11}
                                        color={
                                            i < action.difficultyLevel
                                                ? C.warning
                                                : C.border100
                                        }
                                    />
                                ))}
                            </View>
                        </View>

                        <View
                            style={[
                                styles.kindBadge,
                                {
                                    backgroundColor:
                                        action.kind === 'MEASUREMENT'
                                            ? C.infoBg
                                            : C.successBg,
                                    borderColor:
                                        action.kind === 'MEASUREMENT'
                                            ? C.infoBorder
                                            : C.successBorder,
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    S.caption,
                                    {
                                        color:
                                            action.kind === 'MEASUREMENT'
                                                ? C.info
                                                : C.success,
                                        fontWeight: '700',
                                    },
                                ]}
                            >
                                {action.kind === 'MEASUREMENT' ? '측정형' : '수행형'}
                            </Text>
                        </View>
                    </View>

                    <Text style={[S.bodyS, { marginBottom: Spacing.md }]}>
                        {action.description}
                    </Text>

                    <View
                        style={[
                            styles.verifyBox,
                            { backgroundColor: C.bg500, borderColor: C.infoBorder },
                        ]}
                    >
                        <Text
                            style={[
                                S.label,
                                { color: C.text400, marginBottom: Spacing.xs },
                            ]}
                        >
                            인증 방법
                        </Text>
                        <View style={S.rowCenter}>
                            <Ionicons name="camera-outline" size={13} color={C.info} />
                            <Text
                                style={[
                                    S.caption,
                                    { color: C.info, marginLeft: Spacing.xs },
                                ]}
                            >
                                {action.verificationGuide}
                            </Text>
                        </View>
                    </View>
                </View>
            ))}

            <TouchableOpacity
                style={[S.btnPrimary, theme.shadows.red, { marginTop: Spacing.sm }]}
                onPress={handleConfirm}
                activeOpacity={0.85}
            >
                <View style={S.rowCenter}>
                    <Ionicons name="flag" size={17} color="#fff" />
                    <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                        이 코스로 레이스 시작!
                    </Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                style={[S.btnOutline, { marginTop: Spacing.md }]}
                onPress={handleBack}
            >
                <Text style={S.btnOutlineText}>다시 설계하기</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    goalTypeBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: Radius.sm,
        marginBottom: Spacing.sm,
    },
    actionCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
    },
    indexBadge: {
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    kindBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: Radius.sm,
        borderWidth: 1,
    },
    verifyBox: {
        borderRadius: Radius.sm,
        borderWidth: 1,
        padding: Spacing.sm,
    },
});
