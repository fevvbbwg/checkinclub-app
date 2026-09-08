import React from 'react';
import Screen from '@components/v3/Screen';
import NavyHeader from '@components/v3/NavyHeader';
import BottomNav from '@components/v3/BottomNav';
import { View } from 'react-native';
import { useCheckInCalendar } from '@hooks/checkin/useCheckInCalendar';
import CheckInCalendarView from '@components/ui/checkin/CheckInCalendarView';

export default function CheckInCalendarScreen() {
    const calendarProps = useCheckInCalendar();

    return (
        <View style={{ flex: 1 }}>
            <Screen
                refreshing={calendarProps.loading}
                onRefresh={calendarProps.loadHistory}
                contentStyle={{ paddingHorizontal: 0, paddingTop: 0, gap: 0 }}
                header={
                    <NavyHeader
                        title="나의 기록"
                        subtitle="작은 실천이 쌓이고 있어요."
                        showBack
                    />
                }
            >
                <CheckInCalendarView {...calendarProps} />
            </Screen>
            <BottomNav currentTab="dashboard" />
        </View>
    );
}
