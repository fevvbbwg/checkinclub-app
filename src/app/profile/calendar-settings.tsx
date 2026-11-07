import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import { useCalendarConnection } from '@hooks/calendar/useCalendarConnection';
import { CalendarSummary } from '@/types/calendar';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

// 서버가 서울 시각 LocalDateTime 으로 준다 — 시간대를 붙이지 않고 글자 그대로 읽는다
const formatSyncedAt = (value: string | null) => {
    const m = value?.match(/^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!m) return '아직 동기화 전';
    return `${Number(m[1])}월 ${Number(m[2])}일 ${m[3]}:${m[4]}`;
};

const STATUS_LABEL = {
    ACTIVE: { text: '연결됨', color: V4.ok },
    ERROR: { text: '동기화 오류', color: V4.coral },
    REVOKED: { text: '권한 만료', color: V4.red },
} as const;

export default function CalendarSettingsScreen() {
    const { status, loading, busy, connect, sync, disconnect, setAutoRegister } = useCalendarConnection();
    const [allowWrites, setAllowWrites] = useState(true);
    const [summary, setSummary] = useState<CalendarSummary | null>(null);

    const confirmDisconnect = () => {
        Alert.alert('연결 해제', 'Google 캘린더 연결을 끊을까요? 이미 등록된 일정은 캘린더에 남아요.', [
            { text: '취소', style: 'cancel' },
            { text: '해제', style: 'destructive', onPress: disconnect },
        ]);
    };

    const runSync = async () => {
        const result = await sync();
        if (result) setSummary(result);
    };

    if (loading) {
        return (
            <Screen showBack aura title="캘린더 연동" subtitle="Google 캘린더">
                <ActivityIndicator color={V4.red} style={styles.loader} />
            </Screen>
        );
    }

    const connected = !!status?.connected;
    const revoked = status?.status === 'REVOKED';
    const badge = status?.status ? STATUS_LABEL[status.status] : null;

    return (
        <Screen showBack aura title="캘린더 연동" subtitle="Google 캘린더">
            {!connected ? (
                <>
                    <Animated.View entering={rise(0)}>
                        <Card>
                            <View style={styles.hero}>
                                <View style={styles.heroIcon}>
                                    <Ionicons name="calendar-outline" size={22} color={V4.red} />
                                </View>
                                <Text style={styles.heroTitle}>빈 시간에 맞춰 코스를 짜요</Text>
                                <Text style={styles.heroDesc}>
                                    캘린더를 연결하면 AI 감독관이 앞으로 2주의 일정을 보고, 비어 있는 시간에 맞춰 레이스 코스를 설계해요.
                                    일정 제목은 읽지 않고 바쁜 시간대만 봐요.
                                </Text>
                            </View>
                        </Card>
                    </Animated.View>

                    <Animated.View entering={rise(1)}>
                        <Card padding={0}>
                            <View style={styles.row}>
                                <View style={styles.flex}>
                                    <Text style={styles.rowTitle}>실행 시간도 캘린더에 등록</Text>
                                    <Text style={styles.rowSub}>‘CheckInClub’ 캘린더를 따로 만들어 거기에만 써요</Text>
                                </View>
                                <Switch
                                    value={allowWrites}
                                    onValueChange={setAllowWrites}
                                    trackColor={{ true: V4.red, false: V4.surface2 }}
                                />
                            </View>
                        </Card>
                    </Animated.View>

                    <Animated.View entering={rise(2)}>
                        <Button
                            label="Google 캘린더 연결"
                            icon="logo-google"
                            loading={busy === 'connect'}
                            onPress={() => connect(allowWrites)}
                        />
                    </Animated.View>
                </>
            ) : (
                <>
                    <Animated.View entering={rise(0)}>
                        <Card padding={0}>
                            <View style={styles.row}>
                                <View style={styles.iconTile}>
                                    <Ionicons name="logo-google" size={18} color={V4.ink} />
                                </View>
                                <View style={styles.flex}>
                                    <Text style={styles.rowTitle} numberOfLines={1}>{status?.googleEmail ?? 'Google 계정'}</Text>
                                    <Text style={styles.rowSub}>마지막 동기화 {formatSyncedAt(status?.lastSyncedAt ?? null)}</Text>
                                </View>
                                {badge && (
                                    <View style={[styles.badge, { borderColor: badge.color }]}>
                                        <Text style={[styles.badgeText, { color: badge.color }]}>{badge.text}</Text>
                                    </View>
                                )}
                            </View>
                        </Card>
                    </Animated.View>

                    {revoked ? (
                        <Animated.View entering={rise(1)}>
                            <Card>
                                <Text style={styles.rowSub}>Google 에서 권한이 철회됐어요. 다시 연결해야 일정을 읽을 수 있어요.</Text>
                                <Button
                                    label="다시 연결"
                                    icon="refresh"
                                    loading={busy === 'connect'}
                                    onPress={() => connect(status?.writeGranted ?? true)}
                                    style={styles.cardBtn}
                                />
                            </Card>
                        </Animated.View>
                    ) : (
                        <Animated.View entering={rise(1)}>
                            <Button
                                label="지금 동기화"
                                icon="sync"
                                variant="secondary"
                                loading={busy === 'sync'}
                                onPress={runSync}
                            />
                            {summary && (
                                <View style={styles.summary}>
                                    <Stat label={`앞으로 ${summary.rangeDays}일 일정`} value={`${summary.eventCount}개`} />
                                    <Stat label="빡빡한 날" value={summary.heavyDays.length ? `${summary.heavyDays.length}일` : '없음'} />
                                </View>
                            )}
                        </Animated.View>
                    )}

                    <Animated.View entering={rise(2)}>
                        <Text style={styles.section}>일정 등록</Text>
                        <Card padding={0}>
                            <View style={styles.row}>
                                <View style={styles.flex}>
                                    <Text style={styles.rowTitle}>실행 시간 자동 등록</Text>
                                    <Text style={styles.rowSub}>코스를 확정하면 할 일 시간을 캘린더에 넣어요</Text>
                                </View>
                                <Switch
                                    value={!!status?.autoRegisterEnabled}
                                    onValueChange={setAutoRegister}
                                    disabled={!status?.writeGranted || revoked || busy === 'settings'}
                                    trackColor={{ true: V4.red, false: V4.surface2 }}
                                />
                            </View>
                            {!status?.writeGranted && !revoked && (
                                <Press
                                    scale={0.98}
                                    onPress={() => connect(true)}
                                    style={[styles.row, styles.divider]}
                                >
                                    <View style={styles.flex}>
                                        <Text style={styles.rowTitle}>쓰기 권한 추가</Text>
                                        <Text style={styles.rowSub}>지금은 읽기만 허용돼 있어요</Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={18} color={V4.ink4} />
                                </Press>
                            )}
                        </Card>
                    </Animated.View>

                    <Animated.View entering={rise(3)}>
                        <Button
                            label="연결 해제"
                            variant="ghost"
                            loading={busy === 'disconnect'}
                            onPress={confirmDisconnect}
                        />
                    </Animated.View>
                </>
            )}
        </Screen>
    );
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.stat}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    loader: { marginTop: 48 },
    section: { ...T.caption, color: V4.ink3, marginBottom: 8, marginLeft: 4 },

    hero: { alignItems: 'flex-start', gap: 8 },
    heroIcon: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center', marginBottom: 4,
    },
    heroTitle: { ...T.h, color: V4.ink },
    heroDesc: { ...T.small, color: V4.ink3 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    iconTile: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    rowTitle: { ...T.bodyB, color: V4.ink },
    rowSub: { ...T.small, color: V4.ink3, marginTop: 1 },

    badge: { borderWidth: 1, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4 },
    badgeText: { ...T.caption },

    cardBtn: { marginTop: 14 },

    summary: { flexDirection: 'row', gap: 10, marginTop: 10 },
    stat: { flex: 1, backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 14, alignItems: 'center', gap: 2 },
    statValue: { ...T.h, color: V4.ink },
    statLabel: { ...T.caption, color: V4.ink3 },
});
