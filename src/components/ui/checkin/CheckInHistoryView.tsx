import React from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import CheckInFilter, { FilterType } from './CheckInFilter';
import CheckInHistoryItem from './CheckInHistoryItem';

interface CheckInHistoryFormProps {
    items: any[];
    loading: boolean;
    loadHistory: () => void;
    filter: FilterType;
    setFilter: (filter: FilterType) => void;
}

export default function CheckInHistoryView({
                                               items,
                                               loading,
                                               loadHistory,
                                               filter,
                                               setFilter,
                                           }: CheckInHistoryFormProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    if (loading && items.length === 0) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.loadingBox}>
                    <ActivityIndicator size="large" color={C.primary} />
                    <Text style={S.loadingText}>레이스 기록 불러오는 중...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={
                    <RefreshControl
                        refreshing={loading}
                        onRefresh={loadHistory}
                        tintColor={C.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                <Text style={[styles.title, { color: C.text200 }]}>CHECK-IN HISTORY</Text>

                <CheckInFilter filter={filter} onFilterChange={setFilter} />

                {items.length === 0 ? (
                    <View style={S.emptyBox}>
                        <Ionicons name="receipt-outline" size={32} color={C.text400} />
                        <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                            아직 체크인 기록이 없어요
                        </Text>
                        <Text style={S.emptySubText}>
                            오늘의 체크인을 시작하면 기록이 쌓여요
                        </Text>
                    </View>
                ) : (
                    items.map((item) => (
                        <CheckInHistoryItem key={item.checkInId} item={item} />
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.huge,
        flexGrow: 1,
    },
    title: {
        fontSize: 28,
        fontWeight: '600',
        alignSelf: 'center',
        marginBottom: Spacing.xl,
    },
    emptyBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
    },
});
