import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Supervisor from '@components/supervisor/Supervisor';
import type { Mood } from '@components/supervisor/config';
import { useSupervisor } from '@/context/SupervisorContext';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import StreamText from '@components/v4/StreamText';
import { R4, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/** 한 번 흘려 말한 문장은 다시 흘리지 않는다 — 홈은 하루에도 몇십 번 다시 그려진다 */
const spoken = new Set<string>();

export interface CoachBriefProps {
    /** 지금 상황에서 감독관이 하는 말 한 문단 */
    line: string;
    /** 권하는 행동 한 가지 */
    focus?: { label: string; title: string; why?: string };
    actionLabel?: string;
    actionIcon?: IconName;
    onAction?: () => void;
    mood?: Mood;
    fluff?: number;
    glow?: number;
    /** 꾸미기 · 대화하기 줄을 숨긴다 */
    compact?: boolean;
    style?: StyleProp<ViewStyle>;
}

/**
 * 감독관의 브리핑. 관찰 한 문단 + 권하는 행동 하나만 말한다.
 * 앱에서 머리의 빛(Aura)은 감독관이 말하는 자리에만 쓴다 — 빛이 보이면 AI 가 말하는 곳이다.
 */
export default function CoachBrief({
    line,
    focus,
    actionLabel,
    actionIcon = 'checkmark',
    onAction,
    mood = 'idle',
    fluff,
    glow = 0.5,
    compact,
    style,
}: CoachBriefProps) {
    const { supervisor, customized } = useSupervisor();
    const first = !spoken.has(line);
    spoken.add(line);

    return (
        <Card padding={18} style={[styles.card, style]}>
            <Aura height={200} strength={0.55} fade={V4.bg} />

            <View style={styles.head}>
                <Supervisor config={supervisor} size={68} mood={mood} fluff={fluff} glow={glow} />
                <View style={styles.flex}>
                    <Text style={styles.name} numberOfLines={1}>{supervisor.name} · AI 감독관</Text>
                    {first ? (
                        <StreamText text={line} style={styles.line} delay={120} maxDuration={700} />
                    ) : (
                        <Text style={styles.line}>{line}</Text>
                    )}
                </View>
            </View>

            {!!focus && (
                <View style={styles.focus}>
                    <Text style={styles.focusLabel}>{focus.label}</Text>
                    <Text style={styles.focusTitle} numberOfLines={2}>{focus.title}</Text>
                    {!!focus.why && <Text style={styles.focusWhy} numberOfLines={3}>{focus.why}</Text>}
                </View>
            )}

            {!!actionLabel && <Button label={actionLabel} icon={actionIcon} onPress={onAction} />}

            {!compact && (
                <View style={styles.links}>
                    <Press scale={0.96} onPress={() => router.push('/aiChat/AIChattingScreen' as any)} style={styles.link}>
                        <Ionicons name="chatbubble-ellipses-outline" size={15} color={V4.ink2} />
                        <Text style={styles.linkText}>대화하기</Text>
                    </Press>
                    <Press scale={0.96} onPress={() => router.push('/supervisor' as any)} style={styles.link}>
                        <Ionicons name="color-palette-outline" size={15} color={V4.ink2} />
                        <Text style={styles.linkText}>{customized ? '꾸미기' : '꾸며 주기'}</Text>
                    </Press>
                </View>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    card: { overflow: 'hidden', gap: 14 },
    flex: { flex: 1 },
    head: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    name: { ...T.caption, color: V4.red, marginBottom: 4 },
    line: { ...T.body, color: V4.ink },

    focus: {
        backgroundColor: V4.surface, borderRadius: R4.md, borderCurve: 'continuous',
        paddingHorizontal: 14, paddingVertical: 12, gap: 2,
    },
    focusLabel: { ...T.caption, color: V4.ink3 },
    focusTitle: { ...T.bodyB, color: V4.ink },
    focusWhy: { ...T.small, color: V4.ink2, marginTop: 2 },

    links: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
    link: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        minHeight: 44, paddingHorizontal: 14,
    },
    linkText: { ...T.small, color: V4.ink2 },
});
