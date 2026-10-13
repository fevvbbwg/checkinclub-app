import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

/**
 * AccountSettingsScreen
 * 이제 주요 액션(로그아웃, 탈퇴)은 ProfileView에서 담당하므로,
 * 여기서는 계정 정보 확인 및 세부 설정만 관리합니다.
 */
export default function AccountSettingsScreen() {
    return (
        <Screen showBack aura title="계정 관리" subtitle="계정 설정 및 연동">
            <Animated.View entering={rise(0)}>
                <Text style={styles.section}>기본 정보</Text>
                <Card padding={0}>
                    <View style={styles.row}>
                        <View style={styles.iconTile}>
                            <Ionicons name="person-outline" size={18} color={V4.ink} />
                        </View>
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>user@gmail.com</Text>
                            <Text style={styles.rowSub}>계정 이메일</Text>
                        </View>
                        <View style={styles.badge}>
                            <Ionicons name="checkmark-circle" size={13} color={V4.ok} />
                            <Text style={styles.badgeText}>인증됨</Text>
                        </View>
                    </View>
                </Card>
            </Animated.View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    section: { ...T.caption, color: V4.ink3, marginBottom: 8, marginLeft: 4 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    iconTile: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    rowTitle: { ...T.bodyB, color: V4.ink },
    rowSub: { ...T.small, color: V4.ink3, marginTop: 1 },

    badge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.surface, borderRadius: R4.full,
        paddingHorizontal: 10, paddingVertical: 5,
    },
    badgeText: { ...T.caption, fontSize: 11, color: V4.ink2 },
});
