    import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface MainHeaderProps {
    currentDate: string;
    username?: string;
}

export default function MainHeader({ currentDate }: MainHeaderProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={[S.rowBetween, styles.header]}>
            <View>
                <Text style={[styles.appName, { color: C.text100 }]}>
                    <Text style={{ color: C.primary }}>CHECK-IN</Text> CLUB
                </Text>
                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                    {currentDate}
                </Text>
            </View>

            <TouchableOpacity
                style={[styles.notifBtn, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                activeOpacity={0.75}
                onPress={() => router.push('/notification/NotificationScreen' as any)}
            >
                <Ionicons name="notifications-outline" size={20} color={C.text300} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        marginBottom: Spacing.xl,
    },
    appName: {
        fontSize: 24,
        fontWeight: '400',
        letterSpacing: 0.5,
    },
    notifBtn: {
        width: 38,
        height: 38,
        borderRadius: Radius.full,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
