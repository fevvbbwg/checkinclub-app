import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

export default function CrewAnalysisTab() {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View>
            <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <View style={styles.analysisTop}>
                    <View style={[styles.analysisIconBox, { backgroundColor: C.bg400 }]}>
                        <Ionicons name="sparkles-outline" size={22} color={C.primary} />
                    </View>

                    <View style={[styles.analysisBubble, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <Text style={[styles.analysisText, { color: C.text200 }]}>
                            이번 주도 꾸준히 달리고 있네요! 조금만 더 힘내봐요 🏁
                        </Text>
                    </View>
                </View>
            </View>

            <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>주간 진행 상황</Text>

                <View style={[styles.chartPlaceholder, { backgroundColor: C.bg400 }]}>
                    <Ionicons name="bar-chart-outline" size={28} color={C.text400} />
                    <Text style={[styles.chartText, { color: C.text500 }]}>차트 영역</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    contentCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        marginBottom: Spacing.lg,
    },
    analysisTop: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    analysisIconBox: {
        width: 54,
        height: 54,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    analysisBubble: {
        flex: 1,
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.md,
    },
    analysisText: {
        fontSize: 14,
        lineHeight: 20,
    },
    chartPlaceholder: {
        height: 200,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    chartText: {
        marginTop: 8,
        fontSize: 12,
    },
});
