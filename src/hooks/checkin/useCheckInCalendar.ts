import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import checkInService from '@services/checkinService';
import { CheckInFeedItem } from '../../types/goal';

export const useCheckInCalendar = () => {
    const [items, setItems] = useState<CheckInFeedItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<string>(() => {
        // toISOString 은 UTC 라 KST 오전에는 어제가 잡힌다. 로컬 기준으로 만든다.
        const d = new Date();
        const p2 = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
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
            marks[date] = { marked: true, dotColor: '#E8192C' };
        }
        if (selectedDate) {
            marks[selectedDate] = {
                ...(marks[selectedDate] ?? {}),
                selected: true,
                selectedColor: '#E8192C',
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
