import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface MemberProgressItem {
    id: number;
    name: string;
    progress: number;
    isMe: boolean;
}

interface MyActionItem {
    id: number;
    title: string;
    desc: string;
}

interface CrewDashboardTabProps {
    memberProgress: MemberProgressItem[];
    myActions: MyActionItem[];
    handleGoToCheckIn?: (actionId: number) => void;
}

export default function CrewDashboardTab({
                                              memberProgress,
                                              myActions,
                                              handleGoToCheckIn,
                                          }: CrewDashboardTabProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View>
            <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>경주단 현황</Text>

                {memberProgress.length === 0 ? (
                    <Text style={[styles.placeholder, { color: C.text500 }]}>아직 진행 데이터가 없어요.</Text>
                ) : (
                    memberProgress.map((member) => (
                        <View key={member.id} style={styles.progressRow}>
                            <View
                                style={[
                                    styles.avatarSmall,
                                    { backgroundColor: member.isMe ? C.primary : C.bg400 },
                                ]}
                            >
                                <Text style={styles.avatarText}>{member.name?.slice(0, 1) ?? '?'}</Text>
                            </View>

                            <View style={{ flex: 1 }}>
                                <View style={styles.progressTopRow}>
                                    <Text style={[styles.progressName, { color: C.text200 }]}>{member.name}</Text>
                                    <Text style={[styles.progressPercent, { color: C.text400 }]}>{member.progress}%</Text>
                                </View>

                                <View style={[styles.progressBarBg, { backgroundColor: C.bg400 }]}>
                                    <View
                                        style={[
                                            styles.progressBarFill,
                                            {
                                                width: `${member.progress}%`,
                                                backgroundColor: member.isMe ? C.primary : C.text300,
                                            },
                                        ]}
                                    />
                                </View>
                            </View>
                        </View>
                    ))
                )}
            </View>

            <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>진행중인 내 Action</Text>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {myActions.length === 0 ? (
                        <Text style={[styles.placeholder, { color: C.text500 }]}>진행 중인 액션이 없어요.</Text>
                    ) : (
                        myActions.map((action) => (
                            <View
                                key={action.id}
                                style={[
                                    styles.actionCard,
                                    { backgroundColor: C.bg400, borderColor: C.border100 },
                                ]}
                            >
                                <Text style={[styles.actionTitle, { color: C.text200 }]}>{action.title}</Text>
                                <Text style={[styles.actionDesc, { color: C.text400 }]}>{action.desc}</Text>

                                <TouchableOpacity
                                    style={[S.btnPrimary, styles.actionButton, theme.shadows.red]}
                                    onPress={() => handleGoToCheckIn?.(action.id)}
                                >
                                    <Text style={S.btnPrimaryText}>Check-In</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    )}
                </ScrollView>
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
    placeholder: {
        fontSize: 14,
        textAlign: 'center',
        marginVertical: Spacing.xl,
    },
    progressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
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
    progressTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    progressName: {
        fontSize: 14,
        fontWeight: '600',
    },
    progressPercent: {
        fontSize: 12,
        fontWeight: '600',
    },
    progressBarBg: {
        height: 10,
        borderRadius: 999,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 999,
    },
    actionCard: {
        width: 180,
        borderRadius: Radius.md,
        padding: Spacing.lg,
        borderWidth: 1,
        marginRight: Spacing.md,
    },
    actionTitle: {
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 6,
    },
    actionDesc: {
        fontSize: 12,
        lineHeight: 18,
        minHeight: 36,
        marginBottom: 14,
    },
    actionButton: {
        height: 44,
    },
});
