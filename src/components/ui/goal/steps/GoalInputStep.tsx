import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';

interface GoalInputStepProps {
    title: string;
    setTitle: (text: string) => void;
    startDate: Date | null;
    setStartDate: (date: Date) => void;
    targetDate: Date | null;
    setTargetDate: (date: Date) => void;
    showStartDatePicker: boolean;
    setShowStartDatePicker: (show: boolean) => void;
    showTargetDatePicker: boolean;
    setShowTargetDatePicker: (show: boolean) => void;
    handleNext: () => void;
    onClose: () => void;
}

function formatDisplayDate(date: Date | null) {
    if (!date) return '날짜를 선택하세요';
    return date.toLocaleDateString('ko-KR');
}

export default function GoalInputStep({
                                           title,
                                           setTitle,
                                           startDate,
                                           setStartDate,
                                           targetDate,
                                           setTargetDate,
                                           showStartDatePicker,
                                           setShowStartDatePicker,
                                           showTargetDatePicker,
                                           setShowTargetDatePicker,
                                           handleNext,
                                           onClose,
                                       }: GoalInputStepProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View>
            <TouchableOpacity
                style={{
                    alignSelf: 'flex-end',
                    padding: Spacing.sm,
                    marginBottom: Spacing.sm,
                }}
                onPress={onClose}
            >
                <Ionicons name="close" size={24} color={C.text400} />
            </TouchableOpacity>

            <View style={{ alignItems: 'center', marginBottom: Spacing.xxxl }}>
                <View
                    style={[
                        styles.iconCircle,
                        { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder },
                    ]}
                >
                    <Ionicons name="car-sport" size={36} color={C.primary} />
                </View>
                <Text style={[S.h2, { marginTop: Spacing.lg, textAlign: 'center' }]}>
                    어떤 레이스를 달릴까요?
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
                    목표를 입력하면 AI가 맞춤 코스를 설계해드려요
                </Text>
            </View>

            <View style={[S.card, { marginBottom: Spacing.xxl }]}>
                <View style={S.inputWrapper}>
                    <Text style={S.inputLabel}>목표</Text>
                    <TextInput
                        style={[S.input, { minHeight: 50 }]}
                        placeholder="예: 3개월 안에 5kg 빼기, 토익 800점..."
                        placeholderTextColor={C.text500}
                        value={title}
                        onChangeText={setTitle}
                        multiline
                    />
                </View>

                <View style={S.inputWrapper}>
                    <Text style={S.inputLabel}>목표 시작일</Text>
                    <TouchableOpacity
                        style={[S.input, S.rowCenter, { minHeight: 50 }]}
                        onPress={() => setShowStartDatePicker(true)}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="play-outline" size={18} color={C.text400} />
                        <Text
                            style={[
                                S.bodyS,
                                {
                                    marginLeft: Spacing.sm,
                                    color: startDate ? C.text100 : C.text500,
                                },
                            ]}
                        >
                            {formatDisplayDate(startDate)}
                        </Text>
                    </TouchableOpacity>

                    {showStartDatePicker && (
                        <DateTimePicker
                            value={startDate ?? new Date()}
                            mode="date"
                            minimumDate={new Date()}
                            onChange={(_, date) => {
                                setShowStartDatePicker(false);
                                if (date) setStartDate(date);
                            }}
                        />
                    )}
                </View>

                <View style={S.inputWrapper}>
                    <Text style={S.inputLabel}>최종 마감일</Text>
                    <TouchableOpacity
                        style={[S.input, S.rowCenter, { minHeight: 50 }]}
                        onPress={() => setShowTargetDatePicker(true)}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="flag-outline" size={18} color={C.text400} />
                        <Text
                            style={[
                                S.bodyS,
                                {
                                    marginLeft: Spacing.sm,
                                    color: targetDate ? C.text100 : C.text500,
                                },
                            ]}
                        >
                            {formatDisplayDate(targetDate)}
                        </Text>
                    </TouchableOpacity>

                    {showTargetDatePicker && (
                        <DateTimePicker
                            value={targetDate ?? new Date()}
                            mode="date"
                            minimumDate={startDate ?? new Date()}
                            onChange={(_, date) => {
                                setShowTargetDatePicker(false);
                                if (date) setTargetDate(date);
                            }}
                        />
                    )}
                </View>
            </View>

            <TouchableOpacity
                style={[S.btnPrimary, theme.shadows.red]}
                onPress={handleNext}
                activeOpacity={0.85}
            >
                <Text style={S.btnPrimaryText}>맞춤 코스 설계하기 →</Text>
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
});
