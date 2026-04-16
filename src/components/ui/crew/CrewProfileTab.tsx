import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface MyCrewProfileTabProps {
    crewInfo: {
        myName: string;
        myLevel: string;
    };
    myCheckIns: { id: number; imageUrl?: string }[];
}

export default function CrewProfileTab({ crewInfo, myCheckIns }: MyCrewProfileTabProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View>
            <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <View style={styles.profileRow}>
                    <View style={[styles.vehicleBox, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <Text style={{ fontSize: 30 }}>🏎️</Text>
                    </View>

                    <View style={{ marginLeft: 16 }}>
                        <Text style={[styles.profileName, { color: C.text200 }]}>{crewInfo.myName}</Text>
                        <Text style={[styles.profileLevel, { color: C.primary }]}>{crewInfo.myLevel}</Text>
                    </View>
                </View>
            </View>

            <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>나의 체크인</Text>

                <View style={styles.checkInGrid}>
                    {myCheckIns.length === 0 ? (
                        <Text style={[styles.placeholder, { color: C.text500 }]}>아직 체크인 기록이 없어요.</Text>
                    ) : (
                        myCheckIns.map((item) => (
                            <View
                                key={item.id}
                                style={[
                                    styles.checkInPhoto,
                                    { backgroundColor: C.bg400, borderColor: C.border100 },
                                ]}
                            >
                                <Ionicons name="image-outline" size={22} color={C.text400} />
                            </View>
                        ))
                    )}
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
    profileRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    vehicleBox: {
        width: 64,
        height: 64,
        borderRadius: Radius.md,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileName: {
        fontSize: 18,
        fontWeight: '700',
    },
    profileLevel: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 2,
    },
    checkInGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    checkInPhoto: {
        width: '30%',
        aspectRatio: 1,
        borderRadius: Radius.md,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholder: {
        fontSize: 14,
        textAlign: 'center',
        marginVertical: Spacing.xl,
        width: '100%',
    },
});
