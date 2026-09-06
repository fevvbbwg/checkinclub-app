import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import { GoalValidationResponse } from '@/types/goal';

const HC = {
    text: '#151A2D', sub: '#6F7588', faint: '#9A8BB5', red: '#FF3048', purple: '#7E54C9',
    green: '#27C36A', card: 'rgba(255,255,255,0.86)', cardBorder: 'rgba(255,255,255,0.95)',
    field: '#FBF4FA', fieldBorder: '#E7DCF0',
};
const softShadow = { shadowColor: '#9A78AF', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.13, shadowRadius: 16, elevation: 3 };

interface Props {
    validation: GoalValidationResponse;
    title: string;
    setTitle: (v: string) => void;
    applyRefinedGoal: () => void;
    handleBack: () => void;
    handleNext: () => void;
}

export default function GoalValidateStep({ validation, title, setTitle, applyRefinedGoal, handleBack, handleNext }: Props) {
    const valid = validation.valid ?? validation.isValid ?? false;
    const checks = validation.principleChecks ?? [];
    const refined = validation.refinedGoal;
    const score = validation.score ?? 0;

    return (
        <View>
            <View style={styles.headRow}>
                <View style={styles.coachDisc}><PixelIcon name="robot" size={34} /></View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.headTitle}>AI 감독관 목표 점검</Text>
                    <Text style={styles.headSub}>
                        {valid ? '좋아요! 객관적으로 측정 가능한 목표예요.' : '조금 더 구체적으로 다듬으면 완주 확률이 올라가요.'}
                    </Text>
                </View>
            </View>

            <View style={[styles.card, softShadow]}>
                <View style={styles.scoreRow}>
                    <Text style={styles.scoreLabel}>SMART 점수</Text>
                    <Text style={[styles.scoreValue, { color: valid ? HC.green : HC.red }]}>{score}점</Text>
                </View>
                <View style={styles.scoreTrack}>
                    <View style={[styles.scoreFill, { width: `${Math.max(0, Math.min(100, score))}%`, backgroundColor: valid ? HC.green : HC.red }]} />
                </View>

                {checks.map((c) => (
                    <View key={c.key} style={styles.checkRow}>
                        <Ionicons
                            name={c.passed ? 'checkmark-circle' : 'close-circle'}
                            size={18}
                            color={c.passed ? HC.green : '#E0466E'}
                            style={{ marginTop: 1 }}
                        />
                        <View style={{ flex: 1, marginLeft: 8 }}>
                            <Text style={styles.checkLabel}>{c.label}</Text>
                            <Text style={styles.checkReason}>{c.reason}</Text>
                        </View>
                    </View>
                ))}
            </View>

            {refined ? (
                <View style={[styles.card, softShadow]}>
                    <View style={styles.refinedHead}>
                        <PixelIcon name="flag" size={16} />
                        <Text style={styles.refinedTitle}>AI가 제안한 구체적인 목표</Text>
                    </View>

                    <TextInput
                        style={styles.input}
                        value={title}
                        onChangeText={setTitle}
                        placeholder="목표를 입력하세요"
                        placeholderTextColor={HC.faint}
                        multiline
                    />

                    <View style={styles.chipRow}>
                        {refined.metric ? <View style={styles.chip}><Text style={styles.chipText}>지표 · {refined.metric}</Text></View> : null}
                        {refined.targetValue != null ? (
                            <View style={styles.chip}><Text style={styles.chipText}>목표 · {refined.targetValue}{refined.unit ?? ''}</Text></View>
                        ) : null}
                        {refined.durationDays != null ? <View style={styles.chip}><Text style={styles.chipText}>기간 · {refined.durationDays}일</Text></View> : null}
                    </View>

                    {refined.rationale ? <Text style={styles.rationale}>{refined.rationale}</Text> : null}

                    <TouchableOpacity style={styles.applyBtn} onPress={applyRefinedGoal} activeOpacity={0.85}>
                        <Ionicons name="sparkles" size={14} color="#fff" />
                        <Text style={styles.applyText}>AI 제안 적용하기</Text>
                    </TouchableOpacity>
                </View>
            ) : null}

            {validation.clarifyingQuestion ? (
                <View style={styles.noteBox}>
                    <PixelIcon name="bulb" size={14} />
                    <Text style={styles.noteText}>{validation.clarifyingQuestion}</Text>
                </View>
            ) : null}

            <View style={styles.btnRow}>
                <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.8}>
                    <Text style={styles.backText}>이전</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
                    <Text style={styles.nextText}>이 목표로 계속</Text>
                    <Ionicons name="chevron-forward" size={16} color="#fff" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    headRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
    coachDisc: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#ECE4FF', alignItems: 'center', justifyContent: 'center' },
    headTitle: { fontSize: 18, fontFamily: 'Pretendard-Bold', color: HC.text },
    headSub: { fontSize: 12.5, fontFamily: 'Maru', color: HC.sub, marginTop: 3, lineHeight: 18 },

    card: { backgroundColor: HC.card, borderRadius: 20, borderWidth: 1, borderColor: HC.cardBorder, padding: 16, marginBottom: 14 },

    scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
    scoreLabel: { fontSize: 13, fontFamily: 'Maru', color: HC.sub },
    scoreValue: { fontSize: 18, fontFamily: 'Pretendard-Bold' },
    scoreTrack: { height: 8, borderRadius: 999, backgroundColor: '#F0E8F6', overflow: 'hidden', marginBottom: 14 },
    scoreFill: { height: '100%', borderRadius: 999 },

    checkRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 7, borderTopWidth: 1, borderTopColor: '#F0E8F6' },
    checkLabel: { fontSize: 13.5, fontFamily: 'Pretendard-SemiBold', color: HC.text },
    checkReason: { fontSize: 12, fontFamily: 'Maru', color: HC.sub, marginTop: 2, lineHeight: 17 },

    refinedHead: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
    refinedTitle: { fontSize: 14, fontFamily: 'Pretendard-SemiBold', color: HC.purple },
    input: { backgroundColor: HC.field, borderWidth: 1, borderColor: HC.fieldBorder, borderRadius: 14, padding: 13, fontSize: 15, fontFamily: 'Pretendard-SemiBold', color: HC.text, minHeight: 52, textAlignVertical: 'top' },

    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 10 },
    chip: { backgroundColor: '#ECE4FF', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
    chipText: { fontSize: 11.5, fontFamily: 'Maru', color: HC.purple },

    rationale: { fontSize: 12, fontFamily: 'Maru', color: HC.sub, marginTop: 10, lineHeight: 18 },

    applyBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: HC.purple, borderRadius: 13, paddingVertical: 11, marginTop: 13 },
    applyText: { color: '#fff', fontSize: 13.5, fontFamily: 'Pretendard-SemiBold' },

    noteBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF7E6', borderRadius: 13, padding: 12, marginBottom: 14 },
    noteText: { flex: 1, fontSize: 12.5, fontFamily: 'Maru', color: '#9A7B3A', lineHeight: 18 },

    btnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
    backBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 14, backgroundColor: '#F0E8F6' },
    backText: { fontSize: 14, fontFamily: 'Pretendard-SemiBold', color: HC.sub },
    nextBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 14, borderRadius: 14, backgroundColor: HC.red },
    nextText: { fontSize: 14.5, fontFamily: 'Pretendard-Bold', color: '#fff' },
});
