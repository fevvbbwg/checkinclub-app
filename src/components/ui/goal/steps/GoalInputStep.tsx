import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import SupervisorSays from '@components/supervisor/SupervisorSays';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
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

const rise = (i: number) => FadeInDown.delay(60 + i * 60).springify().damping(18).stiffness(170);

function formatDisplayDate(date: Date | null) {
    if (!date) return '날짜를 선택하세요';
    return date.toLocaleDateString('ko-KR');
}

function Need({ required }: { required: boolean }) {
    return (
        <View style={[styles.need, required && styles.needOn]}>
            <Text style={[styles.needText, required && styles.needTextOn]}>{required ? '필수' : '선택'}</Text>
        </View>
    );
}

/** 날짜 칸 — 회색 면에 달력 동그라미. 고르기 전에는 안내 문구가 흐리게 */
function DateRow({ icon, date, onPress }: { icon: IconName; date: Date | null; onPress: () => void }) {
    return (
        <Press scale={0.98} onPress={onPress} style={styles.dateRow}>
            <View style={styles.dateIcon}>
                <Ionicons name={icon} size={16} color={V4.red} />
            </View>
            <Text style={[styles.dateText, !date && styles.dateEmpty]}>{formatDisplayDate(date)}</Text>
            <Ionicons name="chevron-forward" size={16} color={V4.ink4} />
        </Press>
    );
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
    const [focus, setFocus] = useState<'title' | 'category' | null>(null);

    return (
        <View style={styles.wrap}>
            <Animated.View entering={rise(0)}>
                <SupervisorSays
                    mood="happy"
                    title="어떤 레이스를 달릴까요?"
                    subtitle="목표를 입력하면 AI가 맞춤 코스를 설계해드려요!"
                />
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <Card padding={18} style={styles.card}>
                    <View style={styles.block}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>목표</Text>
                            <Need required />
                        </View>
                        <TextInput
                            style={[styles.input, styles.inputArea, focus === 'title' && styles.inputFocus]}
                            placeholder="예: 3개월 안에 5kg 빼기, 토익 800점..."
                            placeholderTextColor={V4.ink4}
                            value={title}
                            onChangeText={setTitle}
                            multiline
                            onFocus={() => setFocus('title')}
                            onBlur={() => setFocus(null)}
                        />
                    </View>

                    <View style={styles.block}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>카테고리</Text>
                            <Need required={false} />
                        </View>
                        {categories.length > 0 && (
                            <View style={styles.chips}>
                                {categories.map((c) => {
                                    const on = category.trim() === c;
                                    return (
                                        <Press
                                            key={c}
                                            scale={0.94}
                                            haptic="select"
                                            onPress={() => setCategory(on ? '' : c)}
                                            style={[styles.chip, on && styles.chipOn]}
                                        >
                                            {on && (
                                                <Animated.View entering={ZoomIn.springify().damping(12)}>
                                                    <Ionicons name="checkmark" size={14} color={V4.red} />
                                                </Animated.View>
                                            )}
                                            <Text style={[styles.chipText, on && styles.chipTextOn]}>{c}</Text>
                                        </Press>
                                    );
                                })}
                            </View>
                        )}
                        <TextInput
                            style={[styles.input, focus === 'category' && styles.inputFocus]}
                            placeholder="새 카테고리 입력 (예: 운동, 공부, 취미)"
                            placeholderTextColor={V4.ink4}
                            value={category}
                            onChangeText={setCategory}
                            maxLength={20}
                            onFocus={() => setFocus('category')}
                            onBlur={() => setFocus(null)}
                        />
                    </View>

                    <View style={styles.block}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>목표 시작일</Text>
                        </View>
                        <DateRow icon="calendar-outline" date={startDate} onPress={() => setShowStartDatePicker(true)} />
                        {showStartDatePicker && (
                            <DateTimePicker
                                value={startDate ?? new Date()}
                                mode="date"
                                minimumDate={new Date()}
                                onChange={(_, date) => { setShowStartDatePicker(false); if (date) setStartDate(date); }}
                            />
                        )}
                    </View>

                    <View style={[styles.block, styles.blockLast]}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>최종 마감일</Text>
                        </View>
                        <DateRow icon="flag-outline" date={targetDate} onPress={() => setShowTargetDatePicker(true)} />
                        {showTargetDatePicker && (
                            <DateTimePicker
                                value={targetDate ?? new Date()}
                                mode="date"
                                minimumDate={startDate ?? new Date()}
                                onChange={(_, date) => { setShowTargetDatePicker(false); if (date) setTargetDate(date); }}
                            />
                        )}
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={rise(2)}>
                <Button
                    label={loading ? 'AI가 목표를 점검 중...' : 'AI로 목표 점검하기 →'}
                    icon="sparkles"
                    onPress={handleNext}
                    disabled={loading}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 16 },
    card: { gap: 18 },
    block: { gap: 10 },
    blockLast: {},
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    label: { ...T.bodyB, color: V4.ink },
    need: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: R4.full, backgroundColor: V4.surface },
    needOn: { backgroundColor: V4.redSoft },
    needText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    needTextOn: { color: V4.red },

    input: {
        ...T.body, color: V4.ink,
        backgroundColor: V4.surface, borderRadius: R4.md,
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingVertical: 13,
    },
    inputArea: { minHeight: 64, textAlignVertical: 'top' },
    // 입력 중인 칸만 흰 면 위에 빨간 테두리로 떠오른다
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },

    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingHorizontal: 14, paddingVertical: 8, borderRadius: R4.full,
        backgroundColor: V4.surface, borderWidth: 1.5, borderColor: 'transparent',
    },
    chipOn: { backgroundColor: V4.redSoft, borderColor: V4.redTint },
    chipText: { ...T.small, color: V4.ink2 },
    chipTextOn: { color: V4.red, fontFamily: 'WantedSans-SemiBold' },

    dateRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: V4.surface, borderRadius: R4.md,
        paddingHorizontal: 12, paddingVertical: 10,
    },
    dateIcon: {
        width: 34, height: 34, borderRadius: 17, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    dateText: { flex: 1, ...T.body, color: V4.ink },
    dateEmpty: { color: V4.ink4 },
});
