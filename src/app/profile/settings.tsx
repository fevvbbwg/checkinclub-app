import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

export default function SettingsScreen() {
    const router = useRouter();

    return (
        <Screen showBack aura title="설정" subtitle="알림 · 개인정보 · 캘린더 · 계정 · 앱 환경">
            <Animated.View entering={rise(0)}>
                <Card padding={0}>
                    <SettingItem
                        icon="notifications-outline"
                        title="알림설정"
                        subTitle="푸시 알림 관리"
                        onPress={() => router.push('/profile/notification-settings')}
                    />
                    <SettingItem
                        icon="shield-checkmark-outline"
                        title="개인정보 설정"
                        subTitle="프라이버시 관리"
                        divider
                        onPress={() => router.push('/profile/privacy-settings')}
                    />
                    <SettingItem
                        icon="calendar-outline"
                        title="캘린더 연동"
                        subTitle="Google 캘린더 연결 및 일정 등록"
                        divider
                        onPress={() => router.push('/profile/calendar-settings')}
                    />
                    <SettingItem
                        icon="person-outline"
                        title="계정 관리"
                        subTitle="계정 설정 및 연동"
                        divider
                        onPress={() => router.push('/profile/account-settings')}
                    />
                    <SettingItem
                        icon="phone-portrait-outline"
                        title="앱 설정"
                        subTitle="앱 환경 설정"
                        divider
                        onPress={() => router.push('/profile/app-settings')}
                    />
                </Card>
            </Animated.View>

            {/* 앱 정보 — 눌러서 할 일이 없으니 카드가 아니라 회색 면으로 물러나 있는다 */}
            <Animated.View entering={rise(1)} style={styles.info}>
                <Text style={styles.infoTitle}>체크인클럽</Text>
                <Text style={styles.infoSub}>버전 1.0.0</Text>
                <Text style={styles.copyright}>© 2026 CheckInClub. All rights reserved.</Text>
            </Animated.View>
        </Screen>
    );
}

function SettingItem({
    icon,
    title,
    subTitle,
    divider,
    onPress,
}: {
    icon: IconName;
    title: string;
    subTitle?: string;
    divider?: boolean;
    onPress?: () => void;
}) {
    return (
        <Press scale={0.98} onPress={onPress} style={[styles.row, divider && styles.divider]}>
            <View style={styles.iconTile}>
                <Ionicons name={icon} size={18} color={V4.ink} />
            </View>
            <View style={styles.flex}>
                <Text style={styles.rowTitle}>{title}</Text>
                {!!subTitle && <Text style={styles.rowSub}>{subTitle}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={18} color={V4.ink4} />
        </Press>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    iconTile: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    rowTitle: { ...T.bodyB, color: V4.ink },
    rowSub: { ...T.small, color: V4.ink3, marginTop: 1 },

    info: {
        alignItems: 'center', gap: 4, marginTop: 6,
        backgroundColor: V4.surface, borderRadius: R4.card, paddingVertical: 24,
    },
    infoTitle: { ...T.bodyB, color: V4.ink },
    infoSub: { ...T.small, color: V4.ink3 },
    copyright: { ...T.caption, color: V4.ink4, marginTop: 10 },
});
