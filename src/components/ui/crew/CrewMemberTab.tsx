import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface CrewMemberItem {
    id: number;
    name: string;
    role: string;
    profileImageUrl?: string | null;
}

interface CrewMemberTabProps {
    members: CrewMemberItem[];
    getFullImageUrl: (url?: string) => string | null;
}

export default function CrewMemberTab({ members, getFullImageUrl }: CrewMemberTabProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
            <View style={[S.rowBetween, { marginBottom: Spacing.lg }]}>
                <Text style={[S.h4, { color: C.text200 }]}>멤버 ({members.length})</Text>
            </View>

            <View style={styles.memberGrid}>
                {members.length === 0 ? (
                    <Text style={[styles.placeholder, { color: C.text500 }]}>아직 멤버 정보가 없어요.</Text>
                ) : (
                    members.map((member) => (
                        <View key={member.id} style={styles.memberItem}>
                            <View style={[styles.avatarLarge, { backgroundColor: C.bg400, overflow: 'hidden' }]}>
                                {member.profileImageUrl ? (
                                    <Image
                                        source={{ uri: getFullImageUrl(member.profileImageUrl) || undefined }}
                                        style={{ width: '100%', height: '100%' }}
                                    />
                                ) : (
                                    <Text style={[styles.memberAvatarText, { color: C.text300 }]}>
                                        {member.name?.slice(0, 1) ?? '?'}
                                    </Text>
                                )}
                            </View>
                            <View style={[S.rowCenter, { marginTop: 8 }]}>
                                <Text style={[styles.memberName, { color: C.text200 }]} numberOfLines={1}>{member.name}</Text>
                                {member.role === 'LEADER' && (
                                    <View style={[styles.roleBadgeSmall, { backgroundColor: C.primary }]}>
                                        <Text style={styles.roleTextSmall}>L</Text>
                                    </View>
                                )}
                            </View>
                            <Text style={[S.caption, { color: C.text400 }]}>{member.role === 'LEADER' ? '캡틴' : '레이서'}</Text>
                        </View>
                    ))
                )}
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
    memberGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    memberItem: {
        width: '29%',
        alignItems: 'center',
    },
    avatarLarge: {
        width: 68,
        height: 68,
        borderRadius: 34,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    memberAvatarText: {
        fontSize: 20,
        fontWeight: '700',
    },
    memberName: {
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
    },
    roleBadgeSmall: {
        marginLeft: 4,
        width: 14,
        height: 14,
        borderRadius: 7,
        justifyContent: 'center',
        alignItems: 'center',
    },
    roleTextSmall: {
        color: '#fff',
        fontSize: 8,
        fontWeight: '900',
    },
    placeholder: {
        fontSize: 14,
        textAlign: 'center',
        marginVertical: Spacing.xl,
    },
});
