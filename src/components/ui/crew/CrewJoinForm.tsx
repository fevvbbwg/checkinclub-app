import React from 'react';
import {
    View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
    ScrollView, ActivityIndicator, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';
import { SURVEY_OPTIONS } from '@hooks/goal/useCreateGoal';

function SurveyChip({
    label,
    selected,
    onPress,
}: {
    label: string;
    selected: boolean;
    onPress: () => void;
}) {
    const { theme } = useTheme();
    const C = theme.colors;
    return (
        <TouchableOpacity
            style={[
                styles.chip,
                {
                    borderColor: selected ? C.primary : C.border100,
                    backgroundColor: selected ? C.primaryGlow : C.bg300,
                },
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {selected && (
                <Ionicons name="checkmark-circle" size={13} color={C.primary} style={{ marginRight: 4 }} />
            )}
            <Text style={[styles.chipText, { color: selected ? C.primary : C.text300, fontWeight: selected ? '700' : '500' }]}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

export default function CrewJoinForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    if (props.loading) {
        return (
            <SafeAreaView style={S.screen}>
                <ActivityIndicator color={C.primary} style={{ marginTop: 40 }} />
            </SafeAreaView>
        );
    }

    if (props.step === 'done' && props.joinResult) {
        const { actions, crewStartDate } = props.joinResult;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const crewStart = crewStartDate ? new Date(crewStartDate) : null;
        const isLocked = crewStart && crewStart > today;

        return (
            <SafeAreaView style={S.screen}>
                <View style={[S.rowBetween, styles.header]}>
                    <View style={styles.headerBtn} />
                    <Text style={S.h4}>크루 합류 완료!</Text>
                    <View style={styles.headerBtn} />
                </View>

                <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                    <View style={{ alignItems: 'center', marginBottom: Spacing.xxxl }}>
                        <View style={[styles.iconCircle, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                            <Ionicons name="people" size={36} color={C.primary} />
                        </View>
                        <Text style={[S.h3, { marginTop: Spacing.lg, textAlign: 'center' }]}>
                            {props.crewInfo.title}
                        </Text>
                        <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm, textAlign: 'center' }]}>
                            AI가 나만의 레이스 코스를 설계했어요
                        </Text>
                    </View>

                    {isLocked && crewStart && (
                        <View style={[styles.lockBanner, { backgroundColor: C.bg300, borderColor: C.primaryBorder }]}>
                            <Text style={{ fontSize: 24 }}>🔒</Text>
                            <Text style={[S.bodyS, { color: C.text300, flex: 1, marginLeft: Spacing.sm, lineHeight: 18 }]}>
                                크루가 시작되면 체크인할 수 있어요!{'\n'}
                                <Text style={{ color: C.primary, fontWeight: '400' }}>
                                    D-DAY: {crewStart.toLocaleDateString('ko-KR')}
                                </Text>
                            </Text>
                        </View>
                    )}

                    <View style={[S.rowCenter, { marginBottom: Spacing.lg }]}>
                        <Ionicons name="flash" size={18} color={C.text100} />
                        <Text style={[S.h4, { marginLeft: Spacing.sm }]}>나만의 레이스 코스</Text>
                    </View>

                    {(actions ?? []).map((action: any, index: number) => (
                        <View
                            key={action.actionId}
                            style={[styles.actionCard, { backgroundColor: C.bg300, borderColor: C.border100 }]}
                        >
                            <View style={[S.rowCenter, { marginBottom: Spacing.sm }]}>
                                <View style={[styles.indexBadge, { backgroundColor: C.primary }]}>
                                    <Text style={[S.caption, { color: '#fff', fontWeight: '400' }]}>{index + 1}</Text>
                                </View>
                                <Text style={[S.h5, { flex: 1 }]}>{action.title}</Text>
                                {isLocked && (
                                    <Ionicons name="lock-closed" size={16} color={C.text400} />
                                )}
                            </View>

                            <View style={[S.rowCenter, { marginTop: Spacing.xs }]}>
                                <Ionicons name="calendar-outline" size={13} color={C.text400} />
                                <Text style={[S.caption, { color: C.text400, marginLeft: Spacing.xs }]}>
                                    {isLocked
                                        ? `크루 시작일(${crewStart?.toLocaleDateString('ko-KR')})부터 체크인 가능`
                                        : `다음 체크인: ${new Date(action.nextCheckinDue).toLocaleDateString('ko-KR')}`
                                    }
                                </Text>
                            </View>
                        </View>
                    ))}

                    <TouchableOpacity
                        style={[S.btnPrimary, theme.shadows.red, { marginTop: Spacing.xl }]}
                        onPress={props.handleGoToMyCrew}
                        activeOpacity={0.85}
                    >
                        <View style={S.rowCenter}>
                            <Ionicons name="people-circle" size={17} color="#fff" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>크루 대시보드 가기</Text>
                        </View>
                    </TouchableOpacity>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <View style={[S.rowBetween, styles.header]}>
                <TouchableOpacity onPress={props.handleBack} style={styles.headerBtn}>
                    <Ionicons name="chevron-back" size={24} color={C.text300} />
                </TouchableOpacity>
                <Text style={S.h4}>크루 가입하기</Text>
                <View style={styles.headerBtn} />
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={[styles.crewCard, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                    {props.crewInfo.coverImageUrl ? (
                        <Image source={{ uri: props.crewInfo.coverImageUrl }} style={styles.crewImage} />
                    ) : (
                        <View style={[styles.crewImagePlaceholder, { backgroundColor: C.bg500 }]}>
                            <Text style={{ fontSize: 36 }}>🏁</Text>
                        </View>
                    )}
                    <View style={styles.crewCardBody}>
                        <Text style={[S.h4, { marginBottom: Spacing.xs }]}>{props.crewInfo.title}</Text>
                        {props.crewInfo.crewGoal ? (
                            <View style={S.rowCenter}>
                                <Ionicons name="flag" size={13} color={C.primary} />
                                <Text style={[S.bodyS, { color: C.primary, fontWeight: '400', marginLeft: Spacing.xs }]}>
                                    {props.crewInfo.crewGoal}
                                </Text>
                            </View>
                        ) : null}
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.sm }]}>
                            {props.crewInfo.memberCount} / {props.crewInfo.maxMembers}명 참여 중
                        </Text>
                    </View>
                </View>

                <Text style={[S.h4, { marginBottom: Spacing.sm }]}>나의 상황을 알려주세요</Text>
                <Text style={[S.bodyS, { color: C.text400, marginBottom: Spacing.xxl }]}>
                    크루 목표에 맞게 AI가 나만의 코스를 설계해드려요
                </Text>

                <View style={styles.surveySection}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q1. 어떤 상황인가요?</Text>
                    <View style={styles.chipRow}>
                        {SURVEY_OPTIONS.lifestyle.map((opt) => (
                            <SurveyChip
                                key={opt.value}
                                label={opt.label}
                                selected={props.lifestyle === opt.value}
                                onPress={() => props.setLifestyle(opt.value)}
                            />
                        ))}
                    </View>
                </View>

                <View style={styles.surveySection}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q2. 하루에 쓸 수 있는 시간은?</Text>
                    <View style={styles.chipRow}>
                        {SURVEY_OPTIONS.availableTime.map((opt) => (
                            <SurveyChip
                                key={opt.value}
                                label={opt.label}
                                selected={props.availableTime === opt.value}
                                onPress={() => props.setAvailableTime(opt.value)}
                            />
                        ))}
                    </View>
                </View>

                <View style={styles.surveySection}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q3. 가장 힘든 시간대는?</Text>
                    <View style={styles.chipRow}>
                        {SURVEY_OPTIONS.hardTime.map((opt) => (
                            <SurveyChip
                                key={opt.value}
                                label={opt.label}
                                selected={props.hardTime === opt.value}
                                onPress={() => props.setHardTime(opt.value)}
                            />
                        ))}
                    </View>
                </View>

                <View style={styles.surveySection}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q4. 관련 경험은?</Text>
                    <View style={styles.chipRow}>
                        {SURVEY_OPTIONS.experienceLevel.map((opt) => (
                            <SurveyChip
                                key={opt.value}
                                label={opt.label}
                                selected={props.experienceLevel === opt.value}
                                onPress={() => props.setExperienceLevel(opt.value)}
                            />
                        ))}
                    </View>
                </View>

                <View style={styles.surveySection}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q5. 비슷한 목표를 시도한 적 있나요?</Text>
                    <View style={styles.chipRow}>
                        {SURVEY_OPTIONS.pastAttempt.map((opt) => (
                            <SurveyChip
                                key={opt.value}
                                label={opt.label}
                                selected={props.pastAttempt === opt.value}
                                onPress={() => props.setPastAttempt(opt.value)}
                            />
                        ))}
                    </View>
                </View>

                <View style={styles.surveySection}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q6. 주요 동기는 무엇인가요?</Text>
                    <View style={styles.chipRow}>
                        {SURVEY_OPTIONS.motivation.map((opt) => (
                            <SurveyChip
                                key={opt.value}
                                label={opt.label}
                                selected={props.motivation === opt.value}
                                onPress={() => props.setMotivation(opt.value)}
                            />
                        ))}
                    </View>
                </View>
            </ScrollView>

            <View style={[styles.footer, { backgroundColor: C.bg200, borderTopColor: C.border100 }]}>
                <TouchableOpacity
                    style={[S.btnPrimary, props.submitting && { opacity: 0.6 }, theme.shadows.red]}
                    onPress={props.handleJoinSubmit}
                    disabled={props.submitting}
                    activeOpacity={0.85}
                >
                    {props.submitting ? (
                        <View style={S.rowCenter}>
                            <ActivityIndicator color="#fff" size="small" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>AI  설계 중...</Text>
                        </View>
                    ) : (
                        <View style={S.rowCenter}>
                            <Ionicons name="people-circle" size={17} color="#fff" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>크루 합류하기</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
    },
    headerBtn: { width: 40 },
    content: {
        paddingHorizontal: Spacing.xl,
        paddingBottom: 120,
    },
    crewCard: {
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        marginBottom: Spacing.xxl,
        overflow: 'hidden',
    },
    crewImage: { width: '100%', height: 120 },
    crewImagePlaceholder: {
        width: '100%',
        height: 100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    crewCardBody: { padding: Spacing.lg },
    surveySection: { marginBottom: Spacing.xxl },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderRadius: Radius.full,
        borderWidth: 1.5,
    },
    chipText: { fontSize: 12 },
    footer: {
        padding: Spacing.xl,
        borderTopWidth: 1.5,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    lockBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: Radius.md,
        borderWidth: 1.5,
        padding: Spacing.lg,
        marginBottom: Spacing.xxl,
    },
    actionCard: {
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
    },
    indexBadge: {
        width: 26,
        height: 26,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
});
