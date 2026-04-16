import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface CrewHeaderProps {
    crewInfo: {
        title: string;
        description: string;
        rule: string;
        consecutiveDays: number;
        coverImageUrl?: string;
    };
    memberCount: number;
    actionCount: number;
    handleGoToSettings: () => void;
    handleGoToNewAction?: () => void;
    getFullImageUrl: (url?: string) => string | null;
}

export default function CrewHeader({
                                       crewInfo,
                                       memberCount,
                                       actionCount,
                                       handleGoToSettings,
                                       handleGoToNewAction,
                                       getFullImageUrl,
                                   }: CrewHeaderProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View>
            <View style={[styles.coverArea, { backgroundColor: C.bg300 }]}>
                {crewInfo.coverImageUrl && (
                    <>
                        <Image
                            source={{ uri: getFullImageUrl(crewInfo.coverImageUrl) || undefined }}
                            style={StyleSheet.absoluteFill}
                            resizeMode="cover"
                        />
                        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.4)' }]} />
                    </>
                )}
                <View style={styles.topButtonRow}>
                    <TouchableOpacity
                        style={[styles.iconBtn, { backgroundColor: 'rgba(26, 33, 45, 0.6)', borderColor: 'rgba(255,255,255,0.1)' }]}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="chevron-back" size={18} color="#fff" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.iconBtn, { backgroundColor: 'rgba(26, 33, 45, 0.6)', borderColor: 'rgba(255,255,255,0.1)' }]}
                        onPress={handleGoToSettings}
                    >
                        <Ionicons name="settings-outline" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>

                {!crewInfo.coverImageUrl && (
                    <>
                        <View style={[styles.coverAccentLeft, { backgroundColor: C.primary }]} />
                        <View style={[styles.coverAccentRight, { backgroundColor: C.bg400 }]} />
                    </>
                )}
            </View>

            <View style={styles.profileCardWrapper}>
                <View
                    style={[
                        styles.profileCard,
                        { backgroundColor: C.bg100, borderColor: C.border100 },
                        theme.shadows.card,
                    ]}
                >
                    <View style={[styles.crewAvatar, { backgroundColor: C.primary, overflow: 'hidden' }]}>
                        {crewInfo.coverImageUrl ? (
                            <Image
                                source={{ uri: getFullImageUrl(crewInfo.coverImageUrl) || undefined }}
                                style={{ width: '100%', height: '100%' }}
                            />
                        ) : (
                            <Text style={styles.crewAvatarText}>{crewInfo.title?.slice(0, 1) ?? 'C'}</Text>
                        )}
                    </View>

                    <Text style={[styles.crewName, { color: C.text200 }]}>{crewInfo.title}</Text>
                    <Text style={[styles.crewDescription, { color: C.text400 }]}>
                        {crewInfo.description}
                    </Text>

                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: C.text200 }]}>{crewInfo.consecutiveDays}</Text>
                            <Text style={[styles.statLabel, { color: C.text500 }]}>연속일</Text>
                        </View>

                        <View style={styles.statDivider} />

                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: C.text200 }]}>{memberCount}</Text>
                            <Text style={[styles.statLabel, { color: C.text500 }]}>멤버</Text>
                        </View>

                        <View style={styles.statDivider} />

                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: C.text200 }]}>{actionCount}</Text>
                            <Text style={[styles.statLabel, { color: C.text500 }]}>액션</Text>
                        </View>
                    </View>

                    <View style={styles.profileButtonRow}>
                        <TouchableOpacity
                            style={[S.btnPrimary, styles.mainActionBtn, theme.shadows.red]}
                            onPress={handleGoToNewAction}
                        >
                            <Text style={S.btnPrimaryText}>새 Action</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.secondaryBtn,
                                { backgroundColor: C.bg300, borderColor: C.border100 },
                            ]}
                            onPress={handleGoToSettings}
                        >
                            <Text style={[styles.secondaryBtnText, { color: C.text300 }]}>설정</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <View style={styles.infoCardWrapper}>
                <View style={[styles.infoCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                    <Text style={[styles.infoTitle, { color: C.text300 }]}>경주단 규칙</Text>
                    <Text style={[styles.infoText, { color: C.text400 }]}>{crewInfo.rule}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    coverArea: {
        height: 220,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.lg,
        position: 'relative',
        overflow: 'hidden',
    },
    topButtonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        zIndex: 2,
    },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
    },
    coverAccentLeft: {
        position: 'absolute',
        width: 180,
        height: 180,
        borderRadius: 30,
        left: -40,
        bottom: -30,
        opacity: 0.15,
        transform: [{ rotate: '18deg' }],
    },
    coverAccentRight: {
        position: 'absolute',
        width: 150,
        height: 150,
        borderRadius: 999,
        right: -20,
        top: 40,
        opacity: 0.5,
    },
    profileCardWrapper: {
        marginTop: -54,
        paddingHorizontal: Spacing.xl,
        zIndex: 5,
    },
    profileCard: {
        borderRadius: 28,
        borderWidth: 1,
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        paddingTop: 22,
        paddingBottom: 20,
    },
    crewAvatar: {
        width: 82,
        height: 82,
        borderRadius: 41,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 14,
    },
    crewAvatarText: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '700',
    },
    crewName: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    crewDescription: {
        fontSize: 14,
        lineHeight: 21,
        textAlign: 'center',
        marginBottom: 18,
        paddingHorizontal: 6,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
    },
    statItem: {
        minWidth: 72,
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    statValue: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        fontWeight: '500',
    },
    statDivider: {
        width: 1,
        height: 28,
        backgroundColor: '#E5E7EB',
    },
    profileButtonRow: {
        flexDirection: 'row',
        width: '100%',
        gap: 10,
    },
    mainActionBtn: {
        flex: 1,
        height: 48,
    },
    secondaryBtn: {
        flex: 1,
        height: 48,
        borderRadius: 999,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryBtnText: {
        fontSize: 15,
        fontWeight: '700',
    },
    infoCardWrapper: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.lg,
    },
    infoCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    infoTitle: {
        fontSize: 13,
        fontWeight: '700',
        marginBottom: 6,
    },
    infoText: {
        fontSize: 13,
        lineHeight: 20,
    },
});
