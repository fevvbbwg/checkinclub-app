import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface FeedItem {
    id: number;
    name: string;
    action: string;
    time: string;
    type: 'complete' | 'milestone' | 'proof';
}

interface CrewFeedTabProps {
    feeds: FeedItem[];
}

export default function CrewFeedTab({ feeds }: CrewFeedTabProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
            <Text style={[styles.sectionTitle, { color: C.text200 }]}>크루 피드</Text>

            {feeds.length === 0 ? (
                <Text style={[styles.placeholder, { color: C.text500 }]}>아직 피드가 없어요.</Text>
            ) : (
                feeds.map((feed) => (
                    <View key={feed.id} style={styles.feedItem}>
                        <View style={[styles.avatarSmall, { backgroundColor: C.primary }]}>
                            <Text style={styles.avatarText}>{feed.name?.slice(0, 1) ?? '?'}</Text>
                        </View>

                        <View style={[styles.feedBubble, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                            <Text style={[styles.feedTime, { color: C.text500 }]}>{feed.time}</Text>
                            <Text style={[styles.feedText, { color: C.text100 }]}>
                                <Text style={styles.feedName}>{feed.name}</Text>님이 <Text style={{ color: C.primary, fontWeight: '700' }}>{feed.action}</Text>을 완료했어요!
                            </Text>
                        </View>
                    </View>
                ))
            )}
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
    placeholder: {
        fontSize: 14,
        textAlign: 'center',
        marginVertical: Spacing.xl,
    },
    feedItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: Spacing.md,
    },
    avatarSmall: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '700',
    },
    feedBubble: {
        flex: 1,
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.md,
    },
    feedTime: {
        fontSize: 11,
        marginBottom: 4,
    },
    feedText: {
        fontSize: 14,
        lineHeight: 20,
    },
    feedName: {
        fontWeight: '700',
    },
});
