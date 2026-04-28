import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import checkInService from '@services/checkinService';
import { CheckInFeedItem } from '../../types/goal';

export const useCheckInCalendar = () => {
    const [items, setItems] = useState<CheckInFeedItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<string>(() => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    });

    const loadHistory = useCallback(async () => {
        try {
            setLoading(true);
            const data = await checkInService.getCheckInHistory();
            setItems(data);
        } catch {
            Alert.alert('오류', '체크인 기록을 불러오지 못했어요');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadHistory();
    }, [loadHistory]);

    const itemsByDate = useMemo(() => {
        const map: Record<string, CheckInFeedItem[]> = {};
        for (const item of items) {
            const date = item.checkinDate;
            if (!map[date]) map[date] = [];
            map[date].push(item);
        }
        for (const date of Object.keys(map)) {
            map[date].sort((a, b) => (a.checkinTime ?? '').localeCompare(b.checkinTime ?? ''));
        }
        return map;
    }, [items]);

    const markedDates = useMemo(() => {
        const marks: Record<string, any> = {};
        for (const date of Object.keys(itemsByDate)) {
            marks[date] = { marked: true, dotColor: '#E53935' };
        }
        if (selectedDate) {
            marks[selectedDate] = {
                ...(marks[selectedDate] ?? {}),
                selected: true,
                selectedColor: '#E53935',
            };
        }
        return marks;
    }, [itemsByDate, selectedDate]);

    const selectedItems = useMemo(
        () => itemsByDate[selectedDate] ?? [],
        [itemsByDate, selectedDate]
    );

    return {
        loading,
        loadHistory,
        markedDates,
        selectedDate,
        setSelectedDate,
        selectedItems,
        itemsByDate,
    };
};
