import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeInDown,
    useAnimatedProps,
    useSharedValue,
    withDelay,
    withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import MorphText from '@components/v4/MorphText';
import { R4, Spring, T, V4 } from '@/constants/v4';

const ACircle = Animated.createAnimatedComponent(Circle);

const rise = (i: number) => FadeInDown.delay(60 + i * 60).springify().damping(18).stiffness(170);

/** 오늘 진행률 고리. 0 에서 스프링으로 감기고, 끝은 둥글게 */
function Ring({ percent }: { percent: number }) {
    const size = 128;
    const stroke = 12;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const p = useSharedValue(0);

    useEffect(() => {
        p.value = withDelay(200, withSpring(Math.max(0, Math.min(100, percent)), Spring.gentle));
    }, [percent, p]);

    const arc = useAnimatedProps(() => ({
        strokeDashoffset: circ * (1 - Math.max(0, p.value) / 100),
    }));

    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={size} height={size}>
                <Defs>
                    <LinearGradient id="crewRing" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor={V4.red} />
                        <Stop offset="1" stopColor={V4.coral} />
                    </LinearGradient>
                </Defs>
                <Circle cx={size / 2} cy={size / 2} r={r} stroke={V4.surface2} strokeWidth={stroke} fill="none" />
                <ACircle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    stroke="url(#crewRing)"
                    strokeWidth={stroke}
                    fill="none"
                    strokeDasharray={circ}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    animatedProps={arc}
                />
            </Svg>
            <View style={styles.ringCenter}>
                <MorphText value={`${Math.round(percent)}%`} style={styles.ringBig} stagger={40} />
                <Text style={styles.ringSm}>오늘</Text>
            </View>
        </View>
    );
}

function messageFor(p: number) {
    if (p >= 90) return '오늘 거의 다 왔어요!';
    if (p >= 50) return '오늘도 꾸준히 성장 중이에요.';
    if (p >= 1) return '좋아요, 한 걸음씩 가봐요.';
    return '오늘의 첫 체크인을 시작해볼까요?';
}

export default function CrewDashboardTab2(props: any) {
    const memberProgress = props.memberProgress ?? [];
    const myActions = props.myActions ?? [];
    const handleGoToCheckIn = props.handleGoToCheckIn;
    const onDesignClick = props.onDesignClick;

    const me = memberProgress.find((m: any) => m.isMe);
    const myProgress = Math.round(me?.progress ?? 0);

    const streak = myActions.reduce((max: number, a: any) => Math.max(max, a.currentStreak ?? 0), 0);
    const totalCheckins = myActions.reduce((sum: number, a: any) => sum + (a.successfulCheckins ?? 0), 0);

    return (
        <View style={styles.root}>
            <Animated.View entering={rise(0)}>
                <Card padding={20}>
                    <View style={styles.statusRow}>
                        <Ring percent={myProgress} />
                        <View style={styles.flex}>
                            <Text style={styles.cardLabel}>오늘의 체크인 현황</Text>
                            <Text style={styles.message}>{messageFor(myProgress)}</Text>
                        </View>
                    </View>

                    <View style={styles.meRow}>
                        <MeCell value={streak} unit="일" label="연속" hot />
                        <MeCell value={totalCheckins} unit="회" label="누적" />
                        <MeCell value={myProgress} unit="%" label="달성률" />
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={rise(1)} style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>오늘의 미션</Text>
                {onDesignClick ? (
                    <Press style={styles.designBtn} scale={0.92} onPress={onDesignClick}>
                        <Ionicons name="sparkles" size={13} color={V4.red} />
                        <Text style={styles.designText}>AI 코스 설계</Text>
                    </Press>
                ) : null}
            </Animated.View>

            {myActions.length === 0 ? (
                <Animated.View entering={rise(2)}>
                    <Card style={styles.empty}>
                        <Ionicons name="flag-outline" size={28} color={V4.ink4} />
                        <Text style={styles.emptyText}>아직 코스가 없어요.{'\n'}AI 코스 설계로 나만의 미션을 만들어보세요.</Text>
                    </Card>
                </Animated.View>
            ) : (
                <Animated.View entering={rise(2)}>
                    <Card padding={0}>
                        {myActions.map((a: any, i: number) => (
                            <Animated.View key={a.id} entering={rise(3 + i)} style={[styles.mission, i > 0 && styles.divider]}>
                                <View style={styles.missionIcon}>
                                    <Ionicons name="flag" size={16} color={V4.red} />
                                </View>
                                <View style={styles.flex}>
                                    <Text style={styles.missionTitle} numberOfLines={1}>{a.title}</Text>
                                    {a.desc ? <Text style={styles.missionDesc} numberOfLines={1}>{a.desc}</Text> : null}
                                    <View style={styles.missionMeta}>
                                        <Ionicons name="flame-outline" size={12} color={V4.ink3} />
                                        <Text style={styles.missionMetaText}>{a.currentStreak ?? 0}일 연속</Text>
                                    </View>
                                </View>
                                <Press style={styles.checkBtn} scale={0.9} haptic="medium" onPress={() => handleGoToCheckIn?.(a.id)}>
                                    <Text style={styles.checkText}>체크인</Text>
                                </Press>
                            </Animated.View>
                        ))}
                    </Card>
                </Animated.View>
            )}
        </View>
    );
}

function MeCell({ value, unit, label, hot }: { value: number; unit: string; label: string; hot?: boolean }) {
    return (
        <View style={styles.meCell}>
            <View style={styles.meValueRow}>
                <MorphText value={value} style={[styles.meValue, hot && { color: V4.red }]} />
                <Text style={styles.meUnit}>{unit}</Text>
            </View>
            <Text style={styles.meLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { gap: 12 },
    flex: { flex: 1 },

    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
    ringCenter: { position: 'absolute', alignItems: 'center' },
    ringBig: { ...T.num, fontSize: 26, lineHeight: 30, color: V4.ink },
    ringSm: { ...T.caption, color: V4.ink3, marginTop: 2 },
    cardLabel: { ...T.small, color: V4.ink3 },
    message: { ...T.h, color: V4.ink, marginTop: 6 },

    meRow: { flexDirection: 'row', gap: 8, marginTop: 18 },
    meCell: { flex: 1, backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 12, alignItems: 'center' },
    meValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
    meValue: { ...T.bodyB, fontSize: 18, lineHeight: 22, color: V4.ink },
    meUnit: { ...T.caption, color: V4.ink3 },
    meLabel: { ...T.caption, color: V4.ink3, marginTop: 3 },

    sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
    sectionTitle: { ...T.h, color: V4.ink },
    designBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 7,
    },
    designText: { ...T.caption, color: V4.red },

    mission: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    missionIcon: {
        width: 38, height: 38, borderRadius: 19, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },
    missionTitle: { ...T.bodyB, color: V4.ink },
    missionDesc: { ...T.small, color: V4.ink3, marginTop: 1 },
    missionMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    missionMetaText: { ...T.caption, color: V4.ink3 },
    checkBtn: { backgroundColor: V4.red, borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 8 },
    checkText: { ...T.caption, color: V4.onRed },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 30 },
    emptyText: { ...T.body, color: V4.ink3, textAlign: 'center' },
});
