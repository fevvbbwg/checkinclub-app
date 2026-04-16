import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';

interface MainHeaderProps {
    currentDate: string;
    username?: string;
}

export default function MainHeader({ currentDate, username }: MainHeaderProps) {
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

            <View style={[styles.profileCircle, { backgroundColor: C.primary }]}>
                <Text style={[styles.profileText, { color: C.text100 }]}>
                    {username?.charAt(0)?.toUpperCase() ?? 'R'}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        marginBottom: Spacing.xl,
    },
    appName: {
        fontSize: 20,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    profileCircle: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});
