import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import CarSpinner from '@components/common/CarSpinner';
import { Ionicons } from '@expo/vector-icons';
import CharacterSpeechBubble from '@/components/character/CharacterSpeechBubble';
import PixelIcon from '@components/pixel/PixelIcon';
import GlassView from '@components/common/GlassView';

const HC = {
    text: '#101B36', sub: '#6B7897', faint: '#9AA5BD', red: '#E8192C', purple: '#1E3F94',
    card: 'rgba(255, 255, 255, 0.24)', cardBorder: 'rgba(255,255,255,0.95)', field: '#F5F7FC', fieldBorder: '#D6E0F6',
};
const softShadow = { shadowColor: '#13285F', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.13, shadowRadius: 16, elevation: 3 };

function Pill({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <TouchableOpacity style={[styles.pill, selected && styles.pillOn]} onPress={onPress} activeOpacity={0.8}>
            {selected && <Ionicons name="checkmark-circle" size={14} color={HC.red} style={{ marginRight: 5 }} />}
            <Text style={[styles.pillText, selected && styles.pillTextOn]}>{label}</Text>
        </TouchableOpacity>
    );
}

interface GoalAdditionalStepProps {
    title: string;
    additionalQuestions: any[];
    additionalAnswers: Record<string, string>;
    handleSelectAnswer: (id: string, opt: string) => void;
    loading: boolean;
    loadingAdditional: boolean;
    handleBack: () => void;
    handleCreate: () => void;
}

export default function GoalAdditionalStep({
    title, additionalQuestions, additionalAnswers, handleSelectAnswer,
    loading, loadingAdditional, handleBack, handleCreate,
}: GoalAdditionalStepProps) {
    const [customTexts, setCustomTexts] = useState<Record<string, string>>({});

    const handleChipPress = (id: string, opt: string) => {
        setCustomTexts((prev) => ({ ...prev, [id]: '' }));
        handleSelectAnswer(id, opt);
    };
    const handleCustomInput = (id: string, text: string) => {
        setCustomTexts((prev) => ({ ...prev, [id]: text }));
        handleSelectAnswer(id, text);
    };

    return (
        <View>
            <TouchableOpacity style={styles.backRow} onPress={handleBack} activeOpacity={0.8}>
                <Ionicons name="chevron-back" size={18} color={HC.red} />
                <Text style={styles.backText}>이전으로</Text>
            </TouchableOpacity>

            <CharacterSpeechBubble
                emotion="instruct"
                title="조금만 더 알려주세요!"
                subtitle={'더 정확한 코스 설계를 위해\n몇 가지만 더 물어볼게요!'}
            />

            <GlassView style={[styles.goalCard, softShadow]}>
                <View style={styles.labelRow}>
                    <PixelIcon name="flag" size={14} />
                    <Text style={styles.goalCardLabel}>설계할 목표</Text>
                </View>
                <Text style={styles.goalTitle}>{title}</Text>
            </GlassView>

            {additionalQuestions.map((q, idx) => (
                <View key={q.id} style={styles.section}>
                    <View style={styles.qHead}>
                        <View style={styles.qDisc}><PixelIcon name="aiBuddy" size={22} /></View>
                        <Text style={styles.qText}>Q{idx + 1}. {q.question}</Text>
                    </View>
                    <View style={styles.pills}>
                        {q.options.map((opt: string) => (
                            <Pill
                                key={opt}
                                label={opt}
                                selected={additionalAnswers[q.id] === opt && !customTexts[q.id]}
                                onPress={() => handleChipPress(q.id, opt)}
                            />
                        ))}
                    </View>
                    {q.allowCustomInput && (
                        <TextInput
                            style={[styles.input, { marginTop: 9 }]}
                            placeholder="직접 입력..."
                            placeholderTextColor={HC.faint}
                            value={customTexts[q.id] ?? ''}
                            onChangeText={(text) => handleCustomInput(q.id, text)}
                        />
                    )}
                </View>
            ))}

            <TouchableOpacity
                style={[styles.primaryBtn, (loading || loadingAdditional) ? styles.primaryBtnOff : softShadow]}
                onPress={handleCreate}
                disabled={loading || loadingAdditional}
                activeOpacity={0.88}
            >
                {loading ? (
                    <View style={styles.btnRow}><CarSpinner size="small" /><Text style={styles.primaryBtnText}>AI 감독관이 코스 설계 중...</Text></View>
                ) : (
                    <View style={styles.btnRow}><PixelIcon name="coach" size={20} /><Text style={styles.primaryBtnText}>AI 코스 설계 시작!</Text></View>
                )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.skipBtn} onPress={handleCreate} disabled={loading} activeOpacity={0.7}>
                <Text style={styles.skipText}>건너뛰고 바로 설계하기</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    backRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 14 },
    backText: { fontSize: 12, fontFamily: 'Mona', color: HC.red },

    goalCard: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, padding: 16, marginTop: 14, marginBottom: 22 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
    goalCardLabel: { fontSize: 12, fontFamily: 'Mona', color: HC.red },
    goalTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginTop: 2 },

    section: { marginBottom: 22 },
    qHead: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 11 },
    qDisc: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    qText: { flex: 1, fontSize: 12.5, fontFamily: 'Mona', color: HC.text },
    pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.24)', borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
    pillOn: { backgroundColor: '#FFECEE', borderColor: 'rgba(232, 25, 44, 0.35)' },
    pillText: { fontSize: 12, fontFamily: 'Mona', color: HC.sub },
    pillTextOn: { color: HC.red, fontFamily: 'Mona' },
    input: { backgroundColor: HC.field, borderWidth: 1.5, borderColor: HC.fieldBorder, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12, fontSize: 12, color: HC.text, fontFamily: 'Mona' },

    primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: HC.red, borderRadius: 20, paddingVertical: 15, marginTop: 4 },
    primaryBtnOff: { backgroundColor: '#9AA5BD' },
    btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    primaryBtnText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },
    skipBtn: { alignItems: 'center', marginTop: 14 },
    skipText: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint, textDecorationLine: 'underline' },
});
