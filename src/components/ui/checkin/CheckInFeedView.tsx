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
import CheckInPostItem from './CheckInPostItem';

interface CheckInFeedFormProps {
    items: any[];
    loading: boolean;
    loadFeed: (filter: FilterType) => void;
    filter: FilterType;
    setFilter: (filter: FilterType) => void;
}

export default function CheckInFeedView({
                                            items,
                                            loading,
                                            loadFeed,
                                            filter,
                                            setFilter,
                                        }: CheckInFeedFormProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    if (loading && items.length === 0) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.loadingBox}>
                    <ActivityIndicator size="large" color={C.primary} />
                    <Text style={S.loadingText}>체크인 피드를 불러오는 중...</Text>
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
                        onRefresh={() => loadFeed(filter)}
                        tintColor={C.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                <Text style={[styles.title, { color: C.text200 }]}>CHECK-IN FEED</Text>
                <Text style={[S.bodyS, { color: C.text400, textAlign: 'center', marginBottom: Spacing.xl }]}>
                    오늘까지 쌓인 인증 기록들이 게시글처럼 모여 있어요
                </Text>

                <CheckInFilter filter={filter} onFilterChange={setFilter} />

                {items.length === 0 ? (
                    <View style={S.emptyBox}>
                        <Ionicons name="images-outline" size={34} color={C.text400} />
                        <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                            아직 올라온 인증 게시글이 없어요
                        </Text>
                        <Text style={S.emptySubText}>
                            체크인을 시작하면 이곳에 게시글처럼 쌓여요
                        </Text>
                    </View>
                ) : (
                    items.map((item) => (
                        <CheckInPostItem key={item.checkInId} item={item} />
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
        fontWeight: '700',
        alignSelf: 'center',
        marginBottom: Spacing.sm,
    },
    emptyBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
    },
});
