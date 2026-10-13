import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Supervisor from './Supervisor';
import { moodFromRecord } from './config';
import { useSupervisor } from '@/context/SupervisorContext';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

/**
 * 홈의 감독관 한 줄. 오늘 기록이 그대로 감독관의 상태가 된다 —
 * 다 끝내면 신나 있고, 연속이 끊긴 채 아직이면 졸고 있다.
 */
/** 받침 있는 이름엔 '이에요', 없으면 '예요' */
function iyeyo(name: string) {
    const c = name.charCodeAt(name.length - 1);
    const hasBatchim = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
    return hasBatchim ? '이에요' : '예요';
}

export default function SupervisorCard({
    streak,
    remaining,
    total,
}: {
    streak: number;
    remaining: number;
    total: number;
}) {
    const { supervisor, customized } = useSupervisor();
    const { mood, fluff, glow } = moodFromRecord({ streak, remaining, total });
    const name = supervisor.name;

    const line = !customized
        ? `안녕하세요, 저는 ${name}${iyeyo(name)}. 나를 꾸며 줄래요?`
        : mood === 'happy'
            ? '오늘 몫 끝! 내일도 같이 달려요.'
            : mood === 'sleepy'
                ? '음냐… 하나만 체크하면 깨어날게요.'
                : total === 0
                    ? '오늘은 쉬어 가는 날이에요.'
                    : `${remaining}개 남았어요. 같이 가요!`;

    return (
        <View style={styles.row}>
            <Supervisor config={supervisor} size={88} mood={mood} fluff={fluff} glow={glow} />
            <View style={styles.flex}>
                <Animated.View key={line} entering={FadeIn.duration(260)} style={styles.bubble}>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.line}>{line}</Text>
                </Animated.View>
                <Press scale={0.94} onPress={() => router.push('/supervisor' as any)} style={styles.edit}>
                    <Ionicons name="color-palette-outline" size={14} color={V4.ink2} />
                    <Text style={styles.editText}>{customized ? '꾸미기' : '꾸며 주기'}</Text>
                </Press>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -8 },
    flex: { flex: 1, gap: 8 },
    bubble: {
        backgroundColor: V4.bg, borderRadius: R4.md, borderTopLeftRadius: 6,
        paddingHorizontal: 14, paddingVertical: 11,
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    name: { ...T.caption, color: V4.red },
    line: { ...T.small, color: V4.ink, marginTop: 2 },
    edit: {
        alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: R4.full,
        paddingHorizontal: 12, paddingVertical: 6,
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    editText: { ...T.caption, color: V4.ink2 },
});
