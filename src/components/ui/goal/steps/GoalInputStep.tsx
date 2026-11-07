import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import CoachBrief from '@components/coach/CoachBrief';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
import { DEFAULT_EXAMPLES, GOAL_EXAMPLES } from '@utils/goalDraft';
import { R4, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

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

const DURATIONS = [
    { label: '1개월', months: 1 },
    { label: '3개월', months: 3 },
    { label: '6개월', months: 6 },
];

function addMonths(from: Date, months: number) {
    return new Date(from.getFullYear(), from.getMonth() + months, from.getDate());
}

function sameDay(a: Date | null, b: Date | null) {
    return !!a && !!b && a.toDateString() === b.toDateString();
}

function formatDisplayDate(date: Date | null) {
    if (!date) return '날짜를 선택하세요';
    return date.toLocaleDateString('ko-KR');
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
    return (
        <Press scale={0.96} haptic="select" onPress={onPress} style={[styles.chip, on && styles.chipOn]}>
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
        </Press>
    );
}

function DateRow({ icon, label, date, onPress }: { icon: IconName; label: string; date: Date | null; onPress: () => void }) {
    return (
        <Press scale={0.98} onPress={onPress} style={styles.dateRow}>
            <Ionicons name={icon} size={18} color={V4.ink2} />
            <Text style={styles.dateLabel}>{label}</Text>
            <Text style={[styles.dateText, !date && styles.dateEmpty]}>{formatDisplayDate(date)}</Text>
            <Ionicons name="chevron-forward" size={15} color={V4.ink4} />
        </Press>
    );
}

/**
 * 목표 한 문장을 먼저 받는다. 기간은 고르기 쉬운 칩으로, 세부 날짜와 카테고리는 필요할 때만 편다.
 */
export default function GoalInputStep({
    title, setTitle,
    category, setCategory, categories,
    startDate, setStartDate,
    targetDate, setTargetDate,
    showStartDatePicker, setShowStartDatePicker,
    showTargetDatePicker, setShowTargetDatePicker,
    handleNext, loading,
}: GoalInputStepProps) {
    const [focus, setFocus] = useState<'title' | 'category' | null>(null);
    const [more, setMore] = useState(false);

    const base = startDate ?? new Date();

    // 기간은 3개월을 기본으로 깔아 둔다 — 가장 흔한 답이고, 칩 하나로 바꿀 수 있다
    useEffect(() => {
        if (!targetDate) setTargetDate(addMonths(base, 3));
    }, []);

    const examples = GOAL_EXAMPLES[category.trim()] ?? DEFAULT_EXAMPLES;
    const presetOn = DURATIONS.some((d) => sameDay(targetDate, addMonths(base, d.months)));

    return (
        <View style={styles.wrap}>
            <View style={styles.block}>
                <TextInput
                    style={[styles.input, focus === 'title' && styles.inputFocus]}
                    placeholder="이루고 싶은 걸 한 문장으로 써 주세요"
                    placeholderTextColor={V4.ink3}
                    value={title}
                    onChangeText={setTitle}
                    multiline
                    onFocus={() => setFocus('title')}
                    onBlur={() => setFocus(null)}
                />
                {!title.trim() && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        style={styles.exampleScroll}
                        contentContainerStyle={styles.examples}
                    >
                        {examples.map((e) => (
                            <Chip key={e} label={e} on={false} onPress={() => setTitle(e)} />
                        ))}
                    </ScrollView>
                )}
            </View>

            <View style={styles.block}>
                <Text style={styles.label}>얼마 동안 달릴까요?</Text>
                <View style={styles.chips}>
                    {DURATIONS.map((d) => (
                        <Chip
                            key={d.label}
                            label={d.label}
                            on={sameDay(targetDate, addMonths(base, d.months))}
                            onPress={() => setTargetDate(addMonths(base, d.months))}
                        />
                    ))}
                    <Chip label="직접 고르기" on={!presetOn && !!targetDate} onPress={() => { setMore(true); setShowTargetDatePicker(true); }} />
                </View>
                <Text style={styles.hint}>{formatDisplayDate(targetDate)}까지</Text>
            </View>

            <Press scale={0.98} haptic="none" onPress={() => setMore((v) => !v)} hitSlop={8} style={styles.moreToggle}>
                <Text style={styles.moreText}>날짜 · 카테고리 자세히</Text>
                <Ionicons name={more ? 'chevron-up' : 'chevron-down'} size={15} color={V4.ink2} />
            </Press>

            {more && (
                <Animated.View entering={FadeIn.duration(180)} style={styles.more}>
                    <View style={styles.block}>
                        <DateRow icon="calendar-outline" label="시작일" date={startDate} onPress={() => setShowStartDatePicker(true)} />
                        {showStartDatePicker && (
                            <DateTimePicker
                                value={startDate ?? new Date()}
                                mode="date"
                                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                                accentColor={V4.red}
                                minimumDate={new Date()}
                                onChange={(_, date) => { setShowStartDatePicker(false); if (date) setStartDate(date); }}
                            />
                        )}
                        <DateRow icon="flag-outline" label="마감일" date={targetDate} onPress={() => setShowTargetDatePicker(true)} />
                        {showTargetDatePicker && (
                            <DateTimePicker
                                value={targetDate ?? new Date()}
                                mode="date"
                                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                                accentColor={V4.red}
                                minimumDate={startDate ?? new Date()}
                                onChange={(_, date) => { setShowTargetDatePicker(false); if (date) setTargetDate(date); }}
                            />
                        )}
                    </View>

                    <View style={styles.block}>
                        <Text style={styles.label}>카테고리</Text>
                        {categories.length > 0 && (
                            <View style={styles.chips}>
                                {categories.map((c) => {
                                    const on = category.trim() === c;
                                    return <Chip key={c} label={c} on={on} onPress={() => setCategory(on ? '' : c)} />;
                                })}
                            </View>
                        )}
                        <TextInput
                            style={[styles.inputSmall, focus === 'category' && styles.inputFocus]}
                            placeholder="새 카테고리 입력 (예: 운동, 공부, 취미)"
                            placeholderTextColor={V4.ink3}
                            value={category}
                            onChangeText={setCategory}
                            maxLength={20}
                            onFocus={() => setFocus('category')}
                            onBlur={() => setFocus(null)}
                        />
                    </View>
                </Animated.View>
            )}

            <CoachBrief
                compact
                line="목표를 적어 주시면 숫자로 잴 수 있는지 먼저 점검하고, 코스는 그다음에 설계해요."
                mood="happy"
            />

            <Button
                label={loading ? 'AI가 목표를 점검하는 중...' : 'AI로 목표 점검하기'}
                onPress={handleNext}
                disabled={loading || !title.trim()}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 22, marginTop: 8 },
    block: { gap: 10 },
    label: { ...T.bodyB, color: V4.ink },
    hint: { ...T.small, color: V4.ink3 },

    input: {
        ...T.h, fontFamily: 'WantedSans-Medium', color: V4.ink, minHeight: 104, textAlignVertical: 'top',
        backgroundColor: V4.bg, borderRadius: R4.md, borderCurve: 'continuous',
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14,
    },
    inputSmall: {
        ...T.body, color: V4.ink,
        backgroundColor: V4.bg, borderRadius: R4.md, borderCurve: 'continuous',
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingVertical: 13,
    },
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },

    exampleScroll: { marginHorizontal: -20 },
    examples: { gap: 8, paddingHorizontal: 20 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        minHeight: 40, justifyContent: 'center',
        paddingHorizontal: 14, borderRadius: R4.full,
        backgroundColor: V4.bg, borderWidth: 1.5, borderColor: 'transparent',
    },
    chipOn: { backgroundColor: V4.redSoft, borderColor: V4.red },
    chipText: { ...T.small, color: V4.ink2 },
    chipTextOn: { color: V4.red, fontFamily: 'WantedSans-SemiBold' },

    moreToggle: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', minHeight: 32 },
    moreText: { ...T.small, color: V4.ink2 },
    more: { gap: 20 },

    dateRow: {
        flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52,
        backgroundColor: V4.bg, borderRadius: R4.md, borderCurve: 'continuous', paddingHorizontal: 14,
    },
    dateLabel: { ...T.bodyB, color: V4.ink },
    dateText: { flex: 1, ...T.body, color: V4.ink, textAlign: 'right' },
    dateEmpty: { color: V4.ink3 },
});
