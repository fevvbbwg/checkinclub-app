import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
        <SafeAreaView style={[S.screen, { flex: 1, paddingTop: 0 }]} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => (router.canGoBack() ? router.back() : router.replace('/main/MainScreen' as any))}
                    style={styles.backBtn}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Ionicons name="chevron-back" size={20} color="#58514B" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>CHECK-IN CALENDAR</Text>
                <View style={styles.backBtn} />
            </View>

            <CheckInCalendarView {...calendarProps} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 18,
        paddingTop: 2,
        paddingBottom: 6,
    },
    headerTitle: {
        flex: 1,
        fontSize: 24,
        lineHeight: 34,
        fontFamily: 'Mona',
        color: '#635A50',
        letterSpacing: 0.6,
        textAlign: 'center',
    },
    backBtn: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
