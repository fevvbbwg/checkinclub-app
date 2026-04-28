import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import { useCheckInCalendar } from '@hooks/checkin/useCheckInCalendar';
import CheckInCalendarView from '@components/ui/checkin/CheckInCalendarView';

export default function CheckInCalendarScreen() {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;
    const calendarProps = useCheckInCalendar();

    return (
        <View style={[S.screen, { flex: 1 }]}>
            <View style={[styles.header, { borderBottomColor: C.border100, backgroundColor: C.bg200 }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
                    <Ionicons name="chevron-back" size={24} color={C.text100} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: C.text100 }]}>체크인 캘린더</Text>
                <View style={styles.backBtn} />
            </View>

            <CheckInCalendarView {...calendarProps} />
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    backBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
