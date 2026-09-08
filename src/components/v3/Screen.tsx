import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { V3, V3Layout } from '@/constants/v3';

/**
 * v3 화면 껍데기 — 아이스 블루 바탕 + 헤더(스크롤과 함께 올라감) + 좌우 16 여백 본문.
 * 헤더가 스크롤에 붙어 있어야 네이비 밴드가 상단 세이프에어리어를 채운다.
 */
export default function Screen({
    header,
    children,
    refreshing,
    onRefresh,
    contentStyle,
    backdrop,
}: {
    header?: React.ReactNode;
    children?: React.ReactNode;
    refreshing?: boolean;
    onRefresh?: () => void;
    contentStyle?: ViewStyle;
    /** 본문 뒤에 아주 흐릿하게 깔리는 픽셀 워터마크 */
    backdrop?: React.ReactNode;
}) {
    return (
        <View style={styles.root}>
            {backdrop}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scroll}
                refreshControl={
                    onRefresh
                        ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={V3.navy700} />
                        : undefined
                }
            >
                {header}
                <View style={[styles.body, contentStyle]}>{children}</View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V3.bg },
    scroll: { flexGrow: 1, paddingBottom: V3Layout.scrollBottom },
    body: { paddingHorizontal: V3Layout.pad, paddingTop: 12, gap: 12 },
});
