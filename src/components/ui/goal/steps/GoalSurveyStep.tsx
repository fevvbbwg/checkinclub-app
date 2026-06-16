import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import CarSpinner from '@components/common/CarSpinner';
import { Ionicons } from '@expo/vector-icons';
import CharacterSpeechBubble from '@/components/character/CharacterSpeechBubble';
import PixelIcon from '@components/pixel/PixelIcon';
import { SURVEY_OPTIONS } from '@/hooks/goal/useCreateGoal';

const HC = {
    text: '#151A2D', sub: '#6F7588', faint: '#9A8BB5', red: '#FF3048', purple: '#7E54C9',
    card: 'rgba(255,255,255,0.86)', cardBorder: 'rgba(255,255,255,0.95)', field: '#FBF4FA', fieldBorder: '#E7DCF0',
};
const softShadow = { shadowColor: '#9A78AF', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.13, shadowRadius: 16, elevation: 3 };

const Q_ICONS = ['bell', 'timer', 'fire', 'star', 'chart', 'heart'];

function Pill({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <TouchableOpacity style={[styles.pill, selected && styles.pillOn]} onPress={onPress} activeOpacity={0.8}>
            {selected && <Ionicons name="checkmark-circle" size={14} color={HC.red} style={{ marginRight: 5 }} />}
            <Text style={[styles.pillText, selected && styles.pillTextOn]}>{label}</Text>
        </TouchableOpacity>
    );
}

function formatDisplayDate(date: Date | null) {
    if (!date) return '날짜를 선택하세요';
    return date.toLocaleDateString('ko-KR');
}

interface GoalSurveyStepProps {
    title: string;
    startDate: Date | null;
    targetDate: Date | null;
    lifestyle: string; setLifestyle: (val: string) => void;
    availableTime: string; setAvailableTime: (val: string) => void;
    hardTime: string; setHardTime: (val: string) => void;
    experienceLevel: string; setExperienceLevel: (val: string) => void;
    pastAttempt: string; setPastAttempt: (val: string) => void;
    motivation: string; setMotivation: (val: string) => void;
    userContext: string; setUserContext: (val: string) => void;
    loading: boolean;
    loadingAdditional: boolean;
    handleBack: () => void;
    handleNext: () => void;
}

export default function GoalSurveyStep(props: GoalSurveyStepProps) {
    const {
        title, startDate, targetDate,
        lifestyle, setLifestyle, availableTime, setAvailableTime,
        hardTime, setHardTime, experienceLevel, setExperienceLevel,
        pastAttempt, setPastAttempt, motivation, setMotivation,
        userContext, setUserContext, loading, loadingAdditional, handleBack, handleNext,
    } = props;

    const questions = [
        { q: 'Q1. 어떤 상황인가요?', opts: SURVEY_OPTIONS.lifestyle, val: lifestyle, set: setLifestyle },
        { q: 'Q2. 하루에 쓸 수 있는 시간은?', opts: SURVEY_OPTIONS.availableTime, val: availableTime, set: setAvailableTime },
        { q: 'Q3. 가장 힘든 시간대는?', opts: SURVEY_OPTIONS.hardTime, val: hardTime, set: setHardTime },
        { q: 'Q4. 관련 경험은?', opts: SURVEY_OPTIONS.experienceLevel, val: experienceLevel, set: setExperienceLevel },
        { q: 'Q5. 비슷한 목표를 시도한 적 있나요?', opts: SURVEY_OPTIONS.pastAttempt, val: pastAttempt, set: setPastAttempt },
        { q: 'Q6. 주요 동기는 무엇인가요?', opts: SURVEY_OPTIONS.motivation, val: motivation, set: setMotivation },
    ];

    return (
        <View>
            <TouchableOpacity style={styles.backRow} onPress={handleBack} activeOpacity={0.8}>
                <Ionicons name="chevron-back" size={18} color={HC.red} />
                <Text style={styles.backText}>목표 수정</Text>
            </TouchableOpacity>

            <CharacterSpeechBubble
                emotion="instruct"
                title="나의 상황을 알려주세요!"
                subtitle="더 잘 맞는 코스를 설계하려면 몇 가지를 알아야 해요."
            />

            <View style={[styles.goalCard, softShadow]}>
                <View style={styles.labelRow}>
                    <PixelIcon name="flag" size={14} />
                    <Text style={styles.goalCardLabel}>설계할 목표</Text>
                </View>
                <Text style={styles.goalTitle}>{title}</Text>
                <Text style={styles.goalDate}>시작 {formatDisplayDate(startDate)} · 마감 {formatDisplayDate(targetDate)}</Text>
            </View>

            {questions.map((item, i) => (
                <View key={i} style={styles.section}>
                    <View style={styles.qHead}>
                        <View style={styles.qDisc}><PixelIcon name={Q_ICONS[i % Q_ICONS.length]} size={15} /></View>
                        <Text style={styles.qText}>{item.q}</Text>
                    </View>
                    <View style={styles.pills}>
                        {item.opts.map((opt: any) => (
                            <Pill key={opt.value} label={opt.label} selected={item.val === opt.value} onPress={() => item.set(opt.value)} />
                        ))}
                    </View>
                </View>
            ))}

            <View style={styles.section}>
                <View style={styles.labelRow}>
                    <PixelIcon name="bulb" size={14} />
                    <Text style={styles.label}>추가로 알려줄 것 (선택)</Text>
                </View>
                <TextInput
                    style={[styles.input, { minHeight: 64, textAlignVertical: 'top' }]}
                    placeholder="예: 무릎이 안 좋아요, 야근이 많아요..."
                    placeholderTextColor={HC.faint}
                    value={userContext}
                    onChangeText={setUserContext}
                    multiline
                    editable={!loading}
                />
            </View>

            <TouchableOpacity
                style={[styles.primaryBtn, (loading || loadingAdditional) ? styles.primaryBtnOff : softShadow]}
                onPress={handleNext}
                disabled={loading || loadingAdditional}
                activeOpacity={0.88}
            >
                {loadingAdditional ? (
                    <View style={styles.btnRow}><CarSpinner size="small" /><Text style={styles.primaryBtnText}>AI가 추가 질문 생성 중...</Text></View>
                ) : (
                    <View style={styles.btnRow}><PixelIcon name="car" size={20} /><Text style={styles.primaryBtnText}>다음 →</Text></View>
                )}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    backRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 14 },
    backText: { fontSize: 13, fontFamily: 'SUIT-SemiBold', color: HC.red },

    goalCard: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, padding: 16, marginTop: 14, marginBottom: 22 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
    goalCardLabel: { fontSize: 11, fontFamily: 'SUIT-Bold', color: HC.red },
    goalTitle: { fontSize: 16, fontFamily: 'SUIT-Bold', color: HC.text, marginTop: 2 },
    goalDate: { fontSize: 11.5, fontFamily: 'SUIT', color: HC.faint, marginTop: 6 },

    section: { marginBottom: 22 },
    qHead: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 11 },
    qDisc: { width: 30, height: 30, borderRadius: 10, backgroundColor: '#F1EBFF', alignItems: 'center', justifyContent: 'center' },
    qText: { flex: 1, fontSize: 14.5, fontFamily: 'SUIT-Bold', color: HC.text },
    pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.82)', borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
    pillOn: { backgroundColor: '#FFE3EC', borderColor: '#FFC0D0' },
    pillText: { fontSize: 13, fontFamily: 'SUIT-SemiBold', color: HC.sub },
    pillTextOn: { color: HC.red, fontFamily: 'SUIT-Bold' },

    label: { fontSize: 13, fontFamily: 'SUIT-Bold', color: HC.text },
    input: { backgroundColor: HC.field, borderWidth: 1.5, borderColor: HC.fieldBorder, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: HC.text, fontFamily: 'SUIT' },

    primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: HC.red, borderRadius: 16, paddingVertical: 15, marginTop: 4 },
    primaryBtnOff: { backgroundColor: '#C9BEDA' },
    btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    primaryBtnText: { fontSize: 15, fontFamily: 'SUIT-Bold', color: '#fff' },
});
