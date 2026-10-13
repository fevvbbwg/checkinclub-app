import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

export default function NotificationSettingsScreen() {
    const [allNotify, setAllNotify] = useState(true);
    const [raceStart, setRaceStart] = useState(true);
    const [raceEnd, setRaceEnd] = useState(true);
    const [reminder, setReminder] = useState(true);
    const [crewActivity, setCrewActivity] = useState(true);
    const [achievement, setAchievement] = useState(true);
    const [like, setLike] = useState(false);
    const [comment, setComment] = useState(true);

    return (
        <Screen showBack aura title="알림 설정" subtitle="푸시 알림 관리">
            <Animated.View entering={rise(0)}>
                <Card padding={0}>
                    <View style={styles.row}>
                        <View style={styles.iconTile}>
                            <Ionicons name="notifications-outline" size={18} color={V4.ink} />
                        </View>
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>모든 알림</Text>
                            <Text style={styles.rowSub}>전체 알림 켜기/끄기</Text>
                        </View>
                        <Switch value={allNotify} onValueChange={setAllNotify} trackColor={{ true: V4.red, false: V4.surface2 }} />
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <Text style={styles.section}>레이스 알림</Text>
                <Card padding={0}>
                    <ToggleItem title="레이스 시작" desc="새 레이스가 시작됐을 때" value={raceStart} onValueChange={setRaceStart} />
                    <ToggleItem title="레이스 완료" desc="레이스를 완주했을 때" value={raceEnd} onValueChange={setRaceEnd} divider />
                    <ToggleItem title="체크인 리마인더" desc="체크인 알람 시간" value={reminder} onValueChange={setReminder} divider />
                </Card>
            </Animated.View>

            <Animated.View entering={rise(2)}>
                <Text style={styles.section}>크루 알림</Text>
                <Card padding={0}>
                    <ToggleItem title="크루 활동" desc="크루 멤버의 활동" value={crewActivity} onValueChange={setCrewActivity} />
                </Card>
            </Animated.View>

            <Animated.View entering={rise(3)}>
                <Text style={styles.section}>소셜 알림</Text>
                <Card padding={0}>
                    <ToggleItem title="업적 획득" desc="새 뱃지나 메달 획득" value={achievement} onValueChange={setAchievement} />
                    <ToggleItem title="좋아요" desc="내 체크인에 좋아요" value={like} onValueChange={setLike} divider />
                    <ToggleItem title="댓글" desc="내 체크인에 댓글" value={comment} onValueChange={setComment} divider />
                </Card>
            </Animated.View>

            <Animated.View entering={rise(4)}>
                <Text style={styles.section}>방해 금지</Text>
                <Card>
                    <Text style={styles.rowSub}>이 시간대에는 알림을 받지 않습니다</Text>
                    <View style={styles.timeRow}>
                        <View style={styles.flex}>
                            <Text style={styles.timeLabel}>시작 시간</Text>
                            <View style={styles.timeBox}><Text style={styles.timeText}>오후 10 : 00</Text></View>
                        </View>
                        <View style={styles.flex}>
                            <Text style={styles.timeLabel}>종료 시간</Text>
                            <View style={styles.timeBox}><Text style={styles.timeText}>오전 07 : 00</Text></View>
                        </View>
                    </View>
                </Card>
            </Animated.View>
        </Screen>
    );
}

function ToggleItem({ title, desc, value, onValueChange, divider }: any) {
    return (
        <View style={[styles.row, divider && styles.divider]}>
            <View style={styles.flex}>
                <Text style={styles.rowTitle}>{title}</Text>
                <Text style={styles.rowSub}>{desc}</Text>
            </View>
            <Switch value={value} onValueChange={onValueChange} trackColor={{ true: V4.red, false: V4.surface2 }} />
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    section: { ...T.caption, color: V4.ink3, marginBottom: 8, marginLeft: 4 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    iconTile: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    rowTitle: { ...T.bodyB, color: V4.ink },
    rowSub: { ...T.small, color: V4.ink3, marginTop: 1 },

    timeRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
    timeLabel: { ...T.caption, color: V4.ink3, marginBottom: 6 },
    timeBox: { backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 14, alignItems: 'center' },
    timeText: { ...T.bodyB, color: V4.ink },
});
