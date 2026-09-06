import React, { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
    TextInput, ScrollView, Platform, Image
} from 'react-native';
import crewService, { TrackThemeOption } from '@/services/CrewService';
import goalService from '@services/goalService';
import CarSpinner from '@components/common/CarSpinner';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';

function formatDisplayDate(date: Date | null) {
    if (!date) return '날짜를 선택하세요';
    return date.toLocaleDateString('ko-KR');
}

export default function CreateCrewForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [trackThemes, setTrackThemes] = useState<TrackThemeOption[]>([]);
    const [loadingThemes, setLoadingThemes] = useState(true);

    useEffect(() => {
        crewService.getTrackThemes()
            .then(setTrackThemes)
            .catch(() => {})
            .finally(() => setLoadingThemes(false));
    }, []);

    const [customCategory, setCustomCategory] = useState('');

    const [validatingGoal, setValidatingGoal] = useState(false);
    const [smart, setSmart] = useState<any>(null);

    const checkCrewGoal = async () => {
        const t = (props.crewGoal ?? '').trim();
        if (!t) return;
        setValidatingGoal(true);
        try {
            setSmart(await goalService.validateGoal({ title: t }));
        } catch {
            setSmart(null);
        } finally {
            setValidatingGoal(false);
        }
    };

    const [showRecruitStart, setShowRecruitStart] = useState(false);
    const [showRecruitEnd, setShowRecruitEnd] = useState(false);
    const [showStart, setShowStart] = useState(false);
    const [showEnd, setShowEnd] = useState(false);

    const progressWidth = `${(props.currentStep / 3) * 100}%` as any;

    const DatePickerRow = ({
        label,
        value,
        onPress,
        icon,
    }: {
        label: string;
        value: Date | null;
        onPress: () => void;
        icon: any;
    }) => (
        <TouchableOpacity
            style={[S.input, styles.dateRow, { borderColor: C.border100 }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Ionicons name={icon} size={16} color={C.text400} />
            <View style={{ marginLeft: Spacing.sm, flex: 1 }}>
                <Text style={[styles.dateLabel, { color: C.text400 }]}>{label}</Text>
                <Text style={[styles.dateValue, { color: value ? C.text100 : C.text500 }]}>
                    {formatDisplayDate(value)}
                </Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={S.screen}>
            <View style={[S.rowBetween, styles.header]}>
                <TouchableOpacity onPress={props.handlePrevStep} style={styles.headerBtn}>
                    <Ionicons name="chevron-back" size={24} color={C.text300} />
                </TouchableOpacity>
                <Text style={S.h4}>새로운 크루 만들기</Text>
                <View style={styles.headerBtn} />
            </View>

            <View style={[S.rowBetween, styles.progressRow]}>
                <Text style={[styles.stepText, { color: C.text400 }]}>STEP {props.currentStep} / 3</Text>
                <Text style={[styles.stepText, { color: C.primary, fontWeight: '700' }]}>
                    {Math.round((props.currentStep / 3) * 100)}%
                </Text>
            </View>
            <View style={[styles.progressBase, { backgroundColor: C.bg500 }]}>
                <View style={[styles.progressFill, { width: progressWidth, backgroundColor: C.primary }]} />
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {props.currentStep === 1 && (
                    <View>
                        <Text style={[S.h3, { marginBottom: Spacing.sm }]}>크루를 소개해주세요</Text>
                        <Text style={[S.bodyS, { color: C.text400, marginBottom: Spacing.xxl }]}>
                            함께 달릴 크루 목표를 정해요 (목표가 곧 크루 이름이 돼요)
                        </Text>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>커버 사진 (선택)</Text>
                            <TouchableOpacity
                                style={[
                                    styles.imagePickerBadge,
                                    { backgroundColor: C.bg300, borderColor: C.border100 },
                                ]}
                                onPress={props.handleImagePick}
                                activeOpacity={0.8}
                            >
                                {props.coverImageUri ? (
                                    <Image source={{ uri: props.coverImageUri }} style={styles.coverImagePreview} />
                                ) : (
                                    <>
                                        <Ionicons name="camera-outline" size={24} color={C.text400} />
                                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                                            탭하여 이미지 등록
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>크루 목표</Text>
                            <TextInput
                                style={S.input}
                                placeholder="예: 아침 7시 기상 및 30분 유산소 이동"
                                placeholderTextColor={C.text500}
                                value={props.crewGoal}
                                onChangeText={props.setCrewGoal}
                            />

                            <TouchableOpacity
                                style={[styles.smartBtn, { borderColor: C.primary }]}
                                onPress={checkCrewGoal}
                                disabled={validatingGoal || !props.crewGoal?.trim()}
                                activeOpacity={0.85}
                            >
                                {validatingGoal ? (
                                    <CarSpinner size="small" />
                                ) : (
                                    <>
                                        <Ionicons name="sparkles" size={13} color={C.primary} />
                                        <Text style={[styles.smartBtnText, { color: C.primary }]}>AI로 목표 점검 (정량화)</Text>
                                    </>
                                )}
                            </TouchableOpacity>

                            {smart ? (
                                <View style={[styles.smartPanel, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                                    <View style={styles.smartScoreRow}>
                                        <Text style={[styles.smartLabel, { color: C.text400 }]}>SMART 점수</Text>
                                        <Text style={[styles.smartScore, { color: (smart.valid ?? smart.isValid) ? '#27C36A' : C.primary }]}>{smart.score ?? 0}점</Text>
                                    </View>
                                    {(smart.principleChecks ?? []).map((c: any) => (
                                        <View key={c.key} style={styles.smartCheckRow}>
                                            <Ionicons name={c.passed ? 'checkmark-circle' : 'close-circle'} size={14} color={c.passed ? '#27C36A' : '#E0466E'} />
                                            <Text style={[styles.smartCheckText, { color: C.text300 }]}>{c.label} · {c.reason}</Text>
                                        </View>
                                    ))}
                                    {smart.refinedGoal?.title ? (
                                        <View style={[styles.smartSuggest, { borderColor: C.border100 }]}>
                                            <Text style={[styles.smartSuggestLabel, { color: C.text400 }]}>AI 정량 목표 제안</Text>
                                            <Text style={[styles.smartSuggestText, { color: C.text100 }]}>{smart.refinedGoal.title}</Text>
                                            <TouchableOpacity
                                                style={[styles.smartApply, { backgroundColor: C.primary }]}
                                                onPress={() => props.setCrewGoal(smart.refinedGoal.title)}
                                                activeOpacity={0.85}
                                            >
                                                <Text style={styles.smartApplyText}>이 목표로 적용</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ) : null}
                                </View>
                            ) : null}
                        </View>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>카테고리 (선택)</Text>
                            {loadingThemes ? (
                                <CarSpinner size="small" />
                            ) : (
                                <View style={styles.themeRow}>
                                    {trackThemes.map((opt) => {
                                        const active = props.trackTheme === opt.key && !customCategory;
                                        return (
                                            <TouchableOpacity
                                                key={opt.key}
                                                style={[
                                                    styles.themeChip,
                                                    {
                                                        borderColor: active ? C.primary : C.border100,
                                                        backgroundColor: active ? C.primaryGlow : C.bg300,
                                                    },
                                                ]}
                                                onPress={() => {
                                                    setCustomCategory('');
                                                    props.setTrackTheme(active ? '' : opt.key);
                                                }}
                                            >
                                                <Text style={[styles.themeChipText, { color: active ? C.primary : C.text300 }]}>
                                                    {opt.label}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            )}
                            <TextInput
                                style={[S.input, { marginTop: Spacing.sm }]}
                                placeholder="직접 입력 (예: 독서, 다이어트 ...)"
                                placeholderTextColor={C.text500}
                                value={customCategory}
                                onChangeText={(text) => {
                                    setCustomCategory(text);
                                    props.setTrackTheme(text.trim());
                                }}
                            />
                        </View>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>크루 설명 (선택)</Text>
                            <TextInput
                                style={[S.input, { minHeight: 80 }]}
                                placeholder="크루를 소개하는 한마디를 적어주세요"
                                placeholderTextColor={C.text500}
                                value={props.description}
                                onChangeText={props.setDescription}
                                multiline
                            />
                        </View>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>최대 멤버 수</Text>
                            <View style={[S.rowCenter, styles.memberRow]}>
                                {[10, 20, 30, 50].map((n) => (
                                    <TouchableOpacity
                                        key={n}
                                        style={[
                                            styles.memberChip,
                                            {
                                                borderColor: props.maxMembers === n ? C.primary : C.border100,
                                                backgroundColor: props.maxMembers === n ? C.primaryGlow : C.bg300,
                                            },
                                        ]}
                                        onPress={() => props.setMaxMembers(n)}
                                    >
                                        <Text style={[styles.memberChipText, { color: props.maxMembers === n ? C.primary : C.text300 }]}>
                                            {n}명
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>
                )}

                {props.currentStep === 2 && (
                    <View>
                        <Text style={[S.h3, { marginBottom: Spacing.sm }]}>모집 기간을 설정하세요</Text>
                        <Text style={[S.bodyS, { color: C.text400, marginBottom: Spacing.xxl }]}>
                            이 기간 동안 크루에 합류할 멤버를 모집해요
                        </Text>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>모집 시작일</Text>
                            <DatePickerRow
                                label="모집 시작"
                                value={props.recruitStartDate}
                                onPress={() => setShowRecruitStart(true)}
                                icon="play-outline"
                            />
                            {showRecruitStart && (
                                <DateTimePicker
                                    value={props.recruitStartDate ?? new Date()}
                                    mode="date"
                                    minimumDate={new Date()}
                                    onChange={(_, date) => {
                                        setShowRecruitStart(false);
                                        if (date) props.setRecruitStartDate(date);
                                    }}
                                />
                            )}
                        </View>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>모집 종료일</Text>
                            <DatePickerRow
                                label="모집 마감"
                                value={props.recruitEndDate}
                                onPress={() => setShowRecruitEnd(true)}
                                icon="flag-outline"
                            />
                            {showRecruitEnd && (
                                <DateTimePicker
                                    value={props.recruitEndDate ?? props.recruitStartDate ?? new Date()}
                                    mode="date"
                                    minimumDate={props.recruitStartDate ?? new Date()}
                                    onChange={(_, date) => {
                                        setShowRecruitEnd(false);
                                        if (date) props.setRecruitEndDate(date);
                                    }}
                                />
                            )}
                        </View>

                        <View
                            style={[
                                styles.infoBox,
                                { backgroundColor: C.bg500, borderColor: C.border100 },
                            ]}
                        >
                            <Ionicons name="information-circle-outline" size={14} color={C.info} />
                            <Text style={[S.caption, { color: C.text400, marginLeft: Spacing.xs, flex: 1, lineHeight: 18 }]}>
                                모집 기간이 끝나면 자동으로 크루가 시작돼요.
                            </Text>
                        </View>
                    </View>
                )}

                {props.currentStep === 3 && (
                    <View>
                        <Text style={[S.h3, { marginBottom: Spacing.sm }]}>활동 기간을 설정하세요</Text>
                        <Text style={[S.bodyS, { color: C.text400, marginBottom: Spacing.xxl }]}>
                            크루가 함께 달릴 레이스 기간이에요
                        </Text>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>활동 시작일</Text>
                            <DatePickerRow
                                label="크루 활동 시작"
                                value={props.startDate}
                                onPress={() => setShowStart(true)}
                                icon="rocket-outline"
                            />
                            {showStart && (
                                <DateTimePicker
                                    value={props.startDate ?? props.recruitEndDate ?? new Date()}
                                    mode="date"
                                    minimumDate={props.recruitEndDate ?? new Date()}
                                    onChange={(_, date) => {
                                        setShowStart(false);
                                        if (date) props.setStartDate(date);
                                    }}
                                />
                            )}
                        </View>

                        <View style={S.inputWrapper}>
                            <Text style={S.inputLabel}>활동 종료일</Text>
                            <DatePickerRow
                                label="크루 활동 마감"
                                value={props.endDate}
                                onPress={() => setShowEnd(true)}
                                icon="trophy-outline"
                            />
                            {showEnd && (
                                <DateTimePicker
                                    value={props.endDate ?? props.startDate ?? new Date()}
                                    mode="date"
                                    minimumDate={props.startDate ?? new Date()}
                                    onChange={(_, date) => {
                                        setShowEnd(false);
                                        if (date) props.setEndDate(date);
                                    }}
                                />
                            )}
                        </View>

                        <View style={[styles.summaryCard, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                            <Text style={[S.label, { color: C.text400, marginBottom: Spacing.sm }]}>크루 요약</Text>
                            <Text style={[S.h5, { marginBottom: Spacing.xs, color: C.primary }]}>{props.crewGoal}</Text>
                            {props.trackTheme ? (() => {
                                const found = trackThemes.find((t) => t.key === props.trackTheme);
                                const label = found ? found.label : props.trackTheme;
                                return (
                                    <Text style={[S.caption, { color: C.text300, marginTop: Spacing.xs }]}>
                                        카테고리: {label}
                                    </Text>
                                );
                            })() : null}
                            {props.recruitEndDate && props.startDate && (
                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.sm }]}>
                                    모집 ~{formatDisplayDate(props.recruitEndDate)}  ·  활동 {formatDisplayDate(props.startDate)} ~
                                </Text>
                            )}
                        </View>
                    </View>
                )}

            </ScrollView>

            <View style={[styles.footer, { backgroundColor: C.bg200, borderTopColor: C.border100 }]}>
                {props.currentStep < 3 ? (
                    <TouchableOpacity
                        style={[S.btnPrimary, theme.shadows.red]}
                        onPress={props.handleNextStep}
                    >
                        <Text style={S.btnPrimaryText}>다음 단계 →</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[S.btnPrimary, theme.shadows.red]}
                        onPress={props.handleCreateCrew}
                        disabled={props.isSubmitting}
                    >
                        {props.isSubmitting ? (
                            <CarSpinner size="small" />
                        ) : (
                            <View style={S.rowCenter}>
                                <Ionicons name="flag" size={17} color="#fff" />
                                <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>크루 모집 시작!</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                )}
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
    progressRow: {
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.sm,
    },
    stepText: { fontSize: 12, fontWeight: '600' },
    progressBase: {
        height: 4,
        marginHorizontal: Spacing.xl,
        borderRadius: 2,
        overflow: 'hidden',
        marginBottom: Spacing.xl,
    },
    progressFill: { height: '100%', borderRadius: 2 },
    content: {
        paddingHorizontal: Spacing.xl,
        paddingBottom: 120,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 56,
    },
    dateLabel: { fontSize: 11 },
    dateValue: { fontSize: 15, fontWeight: '600', marginTop: 2 },
    memberRow: {
        gap: Spacing.sm,
        flexWrap: 'wrap',
    },
    themeRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    themeChip: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderRadius: Radius.full,
        borderWidth: 1.5,
    },
    themeChipText: { fontSize: 13, fontWeight: '600', fontFamily: 'Maru' },
    smartBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, marginTop: 8 },
    smartBtnText: { fontSize: 13, fontFamily: 'Maru' },
    smartPanel: { borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 10 },
    smartScoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
    smartLabel: { fontSize: 12, fontFamily: 'Maru' },
    smartScore: { fontSize: 16, fontFamily: 'Pretendard-Bold' },
    smartCheckRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    smartCheckText: { flex: 1, fontSize: 11.5, fontFamily: 'Maru' },
    smartSuggest: { borderTopWidth: 1, marginTop: 8, paddingTop: 10 },
    smartSuggestLabel: { fontSize: 11, fontFamily: 'Maru' },
    smartSuggestText: { fontSize: 14, fontFamily: 'Pretendard-SemiBold', marginTop: 4, lineHeight: 20 },
    smartApply: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, marginTop: 8 },
    smartApplyText: { fontSize: 12.5, fontFamily: 'Maru', color: '#fff' },
    memberChip: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderRadius: Radius.full,
        borderWidth: 1.5,
    },
    memberChipText: { fontSize: 14, fontWeight: '600' },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderRadius: Radius.md,
        borderWidth: 1,
        padding: Spacing.md,
        marginTop: Spacing.sm,
    },
    summaryCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.lg,
        marginTop: Spacing.xl,
    },
    footer: {
        padding: Spacing.xl,
        borderTopWidth: 1,
    },
    imagePickerBadge: {
        width: '100%',
        height: 140,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    coverImagePreview: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
});
