import React from 'react';
import { View } from 'react-native';
import Screen from '@components/v4/Screen';
import MainBottomNav from '@components/common/MainButtonNav';
import { useCheckInCalendar } from '@hooks/checkin/useCheckInCalendar';
import CheckInCalendarView from '@components/ui/checkin/CheckInCalendarView';

export default function CheckInCalendarScreen() {
    const calendarProps = useCheckInCalendar();

    return (
        <View style={{ flex: 1 }}>
            <Screen
                showBack
                aura
                title="나의 기록"
                subtitle="작은 실천이 쌓이고 있어요."
                refreshing={calendarProps.loading}
                onRefresh={calendarProps.loadHistory}
            >
                <CheckInCalendarView {...calendarProps} />
            </Screen>
            <MainBottomNav currentTab="dashboard" />
        </View>
    );
}
