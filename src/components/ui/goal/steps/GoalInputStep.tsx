import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import CharacterSpeechBubble from '@/components/character/CharacterSpeechBubble';
import PixelIcon from '@components/pixel/PixelIcon';

const HC = {
    text: '#151A2D', sub: '#6F7588', faint: '#9A8BB5', red: '#FF3048', purple: '#7E54C9',
    card: 'rgba(255,255,255,0.86)', cardBorder: 'rgba(255,255,255,0.95)', field: '#FBF4FA', fieldBorder: '#E7DCF0',
};
const softShadow = { shadowColor: '#9A78AF', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.13, shadowRadius: 16, elevation: 3 };

interface GoalInputStepProps {
    title: string;
    setTitle: (text: string) => void;
    category: string;
    setCategory: (val: string) => void;
    categories: string[];
    startDate: Date | null;
    setStartDate: (date: Date) => void;
    targetDate: Date | null;
    setTargetDate: (date: Date) => void;
    showStartDatePicker: boolean;
    setShowStartDatePicker: (show: boolean) => void;
    showTargetDatePicker: boolean;
    setShowTargetDatePicker: (show: boolean) => void;
    handleNext: () => void;
    loading?: boolean;
    onClose: () => void;
}

function formatDisplayDate(date: Date | null) {
    if (!date) return '날짜를 선택하세요';
    return date.toLocaleDateString('ko-KR');
}

export default function GoalInputStep({
    title, setTitle,
    category, setCategory, categories,
    startDate, setStartDate,
    targetDate, setTargetDate,
    showStartDatePicker, setShowStartDatePicker,
    showTargetDatePicker, setShowTargetDatePicker,
    handleNext, loading, onClose,
}: GoalInputStepProps) {
    return (
        <View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
                <Ionicons name="close" size={20} color={HC.text} />
            </TouchableOpacity>

            <CharacterSpeechBubble
                emotion="happy"
                title="어떤 레이스를 달릴까요?"
                subtitle="목표를 입력하면 AI가 맞춤 코스를 설계해드려요!"
            />

            <View style={[styles.card, softShadow]}>
                <View style={styles.fieldWrap}>
                    <View style={styles.labelRow}>
                        <PixelIcon name="flag" size={14} />
                        <Text style={styles.label}>목표</Text>
                    </View>
                    <TextInput
                        style={[styles.input, styles.inputArea]}
                        placeholder="예: 3개월 안에 5kg 빼기, 토익 800점..."
                        placeholderTextColor={HC.faint}
                        value={title}
                        onChangeText={setTitle}
                        multiline
                    />
                </View>

                <View style={styles.fieldWrap}>
                    <View style={styles.labelRow}>
                        <PixelIcon name="target" size={14} />
                        <Text style={styles.label}>카테고리 <Text style={styles.optional}>(선택)</Text></Text>
                    </View>
                    {categories.length > 0 && (
                        <View style={styles.catChips}>
                            {categories.map((c) => {
                                const on = category.trim() === c;
                                return (
                                    <TouchableOpacity
                                        key={c}
                                        style={[styles.catChip, on && styles.catChipOn]}
                                        onPress={() => setCategory(on ? '' : c)}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={[styles.catChipText, on && styles.catChipTextOn]}>{c}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    )}
                    <TextInput
                        style={styles.input}
                        placeholder="새 카테고리 입력 (예: 운동, 공부, 취미)"
                        placeholderTextColor={HC.faint}
                        value={category}
                        onChangeText={setCategory}
                        maxLength={20}
                    />
                </View>

                <View style={styles.fieldWrap}>
                    <View style={styles.labelRow}>
                        <PixelIcon name="play" size={14} />
                        <Text style={styles.label}>목표 시작일</Text>
                    </View>
                    <TouchableOpacity style={styles.dateBtn} onPress={() => setShowStartDatePicker(true)} activeOpacity={0.85}>
                        <PixelIcon name="cal" size={16} />
                        <Text style={[styles.dateText, { color: startDate ? HC.text : HC.faint }]}>{formatDisplayDate(startDate)}</Text>
                    </TouchableOpacity>
                    {showStartDatePicker && (
                        <DateTimePicker
                            value={startDate ?? new Date()}
                            mode="date"
                            minimumDate={new Date()}
                            onChange={(_, date) => { setShowStartDatePicker(false); if (date) setStartDate(date); }}
                        />
                    )}
                </View>

                <View style={[styles.fieldWrap, { marginBottom: 0 }]}>
                    <View style={styles.labelRow}>
                        <PixelIcon name="flag" size={14} />
                        <Text style={styles.label}>최종 마감일</Text>
                    </View>
                    <TouchableOpacity style={styles.dateBtn} onPress={() => setShowTargetDatePicker(true)} activeOpacity={0.85}>
                        <PixelIcon name="target" size={16} />
                        <Text style={[styles.dateText, { color: targetDate ? HC.text : HC.faint }]}>{formatDisplayDate(targetDate)}</Text>
                    </TouchableOpacity>
                    {showTargetDatePicker && (
                        <DateTimePicker
                            value={targetDate ?? new Date()}
                            mode="date"
                            minimumDate={startDate ?? new Date()}
                            onChange={(_, date) => { setShowTargetDatePicker(false); if (date) setTargetDate(date); }}
                        />
                    )}
                </View>
            </View>

            <TouchableOpacity
                style={[styles.primaryBtn, softShadow, loading && { opacity: 0.7 }]}
                onPress={handleNext}
                activeOpacity={0.88}
                disabled={loading}
            >
                {loading ? (
                    <>
                        <ActivityIndicator color="#fff" size="small" />
                        <Text style={styles.primaryBtnText}>AI가 목표를 점검 중...</Text>
                    </>
                ) : (
                    <>
                        <PixelIcon name="robot" size={20} />
                        <Text style={styles.primaryBtnText}>AI로 목표 점검하기 →</Text>
                    </>
                )}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    closeBtn: { alignSelf: 'flex-end', width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.72)', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 22, padding: 18, marginTop: 14, marginBottom: 20 },
    fieldWrap: { marginBottom: 16 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
    label: { fontSize: 13, fontFamily: 'Maru', color: HC.text },
    optional: { fontSize: 11, color: HC.faint, fontFamily: 'Maru' },
    catChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 9 },
    catChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: '#F1EBFF', borderWidth: 1, borderColor: 'transparent' },
    catChipOn: { backgroundColor: '#FFE3EC', borderColor: '#FFC0D0' },
    catChipText: { fontSize: 12.5, fontFamily: 'Maru', color: HC.purple },
    catChipTextOn: { color: HC.red },
    input: { backgroundColor: HC.field, borderWidth: 1.5, borderColor: HC.fieldBorder, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: HC.text, fontFamily: 'Maru' },
    inputArea: { minHeight: 52, textAlignVertical: 'top' },
    dateBtn: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: HC.field, borderWidth: 1.5, borderColor: HC.fieldBorder, borderRadius: 13, paddingHorizontal: 14, height: 50 },
    dateText: { fontSize: 14, fontFamily: 'Maru' },
    primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: HC.red, borderRadius: 16, paddingVertical: 15 },
    primaryBtnText: { fontSize: 15, fontFamily: 'Maru', color: '#fff' },
});
