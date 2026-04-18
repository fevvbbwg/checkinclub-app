import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

export default function RaceRecordsScreen() {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    // 임시 데이터 (나중에 API 연결)
    const totalStats = {
        totalCheckIns: 42,
        averageProgress: '78%',
        topRankCrew: '알고리즘 경주단',
        weeklyBurn: '🔥 5일 연속 달성 중'
    };

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: C.bg200 }]}>
            {/* 상단 헤더 */}
            <View style={[styles.header, { borderBottomColor: C.border100 }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={C.text100} />
                </TouchableOpacity>
                <Text style={[S.h3, { flex: 1, textAlign: 'center', marginRight: 40 }]}>내 레이스 현황</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>

                {/* 1. AI 분석 요약 (CrewAnalysisTab 스타일) */}
                <View style={[styles.card, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                    <View style={S.rowCenter}>
                        <View style={[styles.iconCircle, { backgroundColor: C.bg400 }]}>
                            <Ionicons name="sparkles" size={22} color={C.primary} />
                        </View>
                        <View style={{ flex: 1, marginLeft: Spacing.md }}>
                            <Text style={[S.body, { color: C.text100, fontWeight: '700' }]}>
                                {totalStats.weeklyBurn}
                            </Text>
                            <Text style={[S.caption, { color: C.text400, marginTop: 2 }]}>
                                승민 레이서님, 현재 모든 경주단에서 상위 10% 속도를 유지하고 있어요!
                            </Text>
                        </View>
                    </View>
                </View>

                {/* 2. 통합 대시보드 스탯 */}
                <View style={styles.statsRow}>
                    <View style={[styles.statItem, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                        <Text style={[S.caption, { color: C.text400 }]}>총 완주 랩</Text>
                        <Text style={[S.h2, { color: C.primary }]}>{totalStats.totalCheckIns}</Text>
                    </View>
                    <View style={[styles.statItem, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                        <Text style={[S.caption, { color: C.text400 }]}>평균 시속</Text>
                        <Text style={[S.h2, { color: C.text100 }]}>{totalStats.averageProgress}</Text>
                    </View>
                </View>

                {/* 3. 소속 경주단별 랭킹 현황 */}
                <Text style={[S.h4, { marginVertical: Spacing.lg }]}>경주단별 그리드 순위</Text>

                {/* 크루 리스트 예시 */}
                {['캡스톤 디자인 팀', '알고리즘 정복', '새벽 기상단'].map((crewName, index) => (
                    <View key={index} style={[styles.crewRankCard, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                        <View style={S.rowBetween}>
                            <View>
                                <Text style={[S.body, { fontWeight: '700' }]}>{crewName}</Text>
                                <Text style={[S.caption, { color: C.text400 }]}>최근 체크인: 2시간 전</Text>
                            </View>
                            <View style={[styles.rankBadge, { backgroundColor: index === 0 ? C.primary : C.bg400 }]}>
                                <Text style={[styles.rankText, { color: index === 0 ? '#fff' : C.text300 }]}>
                                    Rank #{index + 1}
                                </Text>
                            </View>
                        </View>
                        {/* 미니 게이지 바 */}
                        <View style={[S.gaugeTrack, { marginTop: Spacing.md, height: 6 }]}>
                            <View style={[S.gaugeFill, { width: `${90 - (index * 20)}%` }]} />
                        </View>
                    </View>
                ))}

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.lg,
        borderBottomWidth: 1,
    },
    backBtn: { padding: 8 },
    container: { padding: Spacing.xl, paddingBottom: 100 },
    card: {
        padding: Spacing.lg,
        borderRadius: Radius.lg,
        borderWidth: 1,
        marginBottom: Spacing.lg,
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    statItem: {
        flex: 1,
        padding: Spacing.lg,
        borderRadius: Radius.lg,
        borderWidth: 1,
        alignItems: 'center',
    },
    crewRankCard: {
        padding: Spacing.lg,
        borderRadius: Radius.md,
        borderWidth: 1,
        marginBottom: Spacing.md,
    },
    rankBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: Radius.full,
    },
    rankText: { fontSize: 11, fontWeight: '900' },
});