import React, { useEffect, useMemo, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
    FadeIn,
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming,
    ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Supervisor from '@components/supervisor/Supervisor';
import {
    BODY_COLORS,
    BOWTIE_UNLOCK,
    GLASSES_UNLOCK,
    Glasses,
    Hat,
    HAT_UNLOCK,
    isUnlocked,
    Mood,
    SupervisorConfig,
    Texture,
    Unlock,
    unlockLabel,
} from '@components/supervisor/config';
import { SHAPE_KEYS, SHAPES } from '@components/supervisor/shapes';
import { useSupervisor } from '@/context/SupervisorContext';
import homeService from '@services/HomeService';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Press, { haptic } from '@components/v4/Press';
import Segment from '@components/v4/Segment';
import { L4, R4, T, V4 } from '@/constants/v4';

const TABS = ['모양', '색', '질감', '꾸미기'];
const MINI = 54;

const TEXTURES: { key: Texture; label: string; desc: string }[] = [
    { key: 'clay', label: '말랑 입체', desc: '손으로 빚은 매트한 토이' },
    { key: 'jelly', label: '젤리', desc: '반짝이는 말랑 젤리' },
    { key: 'fur', label: '보송 털', desc: '안고 싶은 봉제인형' },
];

const HATS: { key: Hat; label: string }[] = [
    { key: 'none', label: '없음' },
    { key: 'beanie', label: '비니' },
    { key: 'party', label: '고깔' },
    { key: 'crown', label: '왕관' },
];

const GLASSES: { key: Glasses; label: string }[] = [
    { key: 'none', label: '없음' },
    { key: 'round', label: '동글 안경' },
    { key: 'shades', label: '선글라스' },
];

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

/** 몸 색 견본 — 실제 감독관처럼 위는 몸 색, 아래로 그늘색이 번진다 */
function Swatch({ color, shade, on }: { color: string; shade: string; on: boolean }) {
    const id = `sw${color.slice(1)}`;
    return (
        <View style={[styles.swatchRing, on && styles.swatchRingOn]}>
            <Svg width={46} height={46}>
                <Defs>
                    <LinearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
                        <Stop offset="0" stopColor={color} />
                        <Stop offset="0.55" stopColor={color} />
                        <Stop offset="1" stopColor={shade} />
                    </LinearGradient>
                </Defs>
                <Circle cx={23} cy={23} r={23} fill={`url(#${id})`} />
            </Svg>
            {on && (
                <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.swatchCheck}>
                    <Ionicons name="checkmark" size={14} color={V4.ink} />
                </Animated.View>
            )}
        </View>
    );
}

/** 선택지 칸. 잠겨 있으면 흐려지고 자물쇠와 조건이 붙는다 */
function Option({
    on,
    locked,
    unlock,
    label,
    onPress,
    children,
}: {
    on: boolean;
    locked?: boolean;
    unlock?: Unlock | null;
    label?: string;
    onPress: () => void;
    children: React.ReactNode;
}) {
    const shake = useSharedValue(0);
    const style = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

    return (
        <Animated.View style={style}>
            <Press
                scale={0.94}
                haptic={locked ? 'none' : 'select'}
                onPress={() => {
                    if (locked) {
                        haptic('medium');
                        shake.value = withSequence(
                            withTiming(-6, { duration: 50 }),
                            withTiming(6, { duration: 50 }),
                            withTiming(-4, { duration: 50 }),
                            withTiming(0, { duration: 50 }),
                        );
                        return;
                    }
                    onPress();
                }}
                style={[styles.option, on && styles.optionOn]}
            >
                <View style={locked && styles.dim}>{children}</View>
                {!!label && <Text style={[styles.optionLabel, on && styles.optionLabelOn]} numberOfLines={1}>{label}</Text>}
                {locked && (
                    <View style={styles.lock}>
                        <Ionicons name="lock-closed" size={10} color={V4.onRed} />
                        <Text style={styles.lockText}>{unlockLabel(unlock)}</Text>
                    </View>
                )}
            </Press>
        </Animated.View>
    );
}

export default function SupervisorEditScreen() {
    const insets = useSafeAreaInsets();
    const { supervisor, save } = useSupervisor();
    const [draft, setDraft] = useState<SupervisorConfig>(supervisor);
    const [tab, setTab] = useState(0);
    const [mood, setMood] = useState<Mood>('idle');
    const [focus, setFocus] = useState(false);
    const [saving, setSaving] = useState(false);
    const [record, setRecord] = useState({ level: 1, streak: 0 });

    useEffect(() => { setDraft(supervisor); }, [supervisor]);

    // 해금 기준은 줄지 않는 기록 — 차량 레벨과 최장 연속.
    // 현재 연속으로 판단하면 하루 놓치는 순간 쓰고 있던 모자가 잠겨 버린다
    useEffect(() => {
        homeService.getDashboard()
            .then((d) => setRecord({
                level: d?.vehicleLevel ?? 1,
                streak: Math.max(d?.longestStreak ?? 0, d?.currentStreak ?? 0),
            }))
            .catch(() => {});
    }, []);

    // 뭔가 바꿀 때마다 한 번 신나서 뛴다 — 고른 게 마음에 든다는 반응
    const cheer = () => {
        setMood('cheer');
        setTimeout(() => setMood('idle'), 650);
    };

    const update = (patch: Partial<SupervisorConfig>) => {
        setDraft((d) => ({ ...d, ...patch }));
        cheer();
    };

    const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(supervisor), [draft, supervisor]);
    const { level, streak } = record;

    const randomize = () => {
        haptic('medium');
        const hats = HATS.filter((h) => isUnlocked(HAT_UNLOCK[h.key], level, streak));
        const glasses = GLASSES.filter((g) => isUnlocked(GLASSES_UNLOCK[g.key], level, streak));
        update({
            shape: pick(SHAPE_KEYS),
            color: pick(BODY_COLORS).key,
            texture: pick(TEXTURES).key,
            hat: Math.random() < 0.4 ? pick(hats).key : 'none',
            glasses: Math.random() < 0.3 ? pick(glasses).key : 'none',
        });
    };

    const onSave = async () => {
        setSaving(true);
        await save(draft);
        haptic('success');
        cheer();
        setSaving(false);
        setTimeout(() => (router.canGoBack() ? router.back() : router.replace('/main/MainScreen' as any)), 500);
    };

    return (
        <View style={styles.root}>
            <Aura height={insets.top + 380} glow={mood === 'cheer'} />

            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
                    <Press onPress={() => router.back()} scale={0.88} style={styles.iconBtn} hitSlop={8}>
                        <Ionicons name="chevron-back" size={22} color={V4.ink} />
                    </Press>
                    <Text style={styles.barTitle}>내 감독관</Text>
                    <Press onPress={randomize} scale={0.88} haptic="none" style={styles.iconBtn} hitSlop={8}>
                        <Ionicons name="dice-outline" size={21} color={V4.ink} />
                    </Press>
                </View>

                {/* 미리보기 — 끌면 고개를 돌리고, 톡 치면 깡충 */}
                <View style={styles.stage}>
                    <Supervisor config={draft} size={176} mood={mood} fluff={0.6} glow={0.6} />
                    <View style={[styles.nameRow, focus && styles.nameRowFocus]}>
                        <TextInput
                            value={draft.name}
                            onChangeText={(t) => setDraft((d) => ({ ...d, name: t.slice(0, 8) }))}
                            placeholder="이름 짓기"
                            placeholderTextColor={V4.ink4}
                            style={styles.name}
                            maxLength={8}
                            onFocus={() => setFocus(true)}
                            onBlur={() => setFocus(false)}
                            returnKeyType="done"
                        />
                        <Ionicons name="pencil" size={15} color={focus ? V4.red : V4.ink4} />
                    </View>
                    <Text style={styles.hint}>끌어서 고개를 돌려 보세요</Text>
                </View>

                <View style={styles.tabs}>
                    <Segment tabs={TABS} active={tab} onChange={setTab} />
                </View>

                <ScrollView
                    style={styles.flex}
                    contentContainerStyle={styles.panel}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <Animated.View key={tab} entering={FadeIn.duration(200)}>
                        {/* 모양 */}
                        {tab === 0 && (
                            <View style={styles.grid}>
                                {SHAPE_KEYS.map((k, i) => (
                                    <Animated.View key={k} entering={FadeInDown.delay(Math.min(i, 10) * 25).springify().damping(18)}>
                                        <Option on={draft.shape === k} label={SHAPES[k].label} onPress={() => update({ shape: k })}>
                                            <Supervisor still interactive={false} size={MINI} config={{ ...draft, shape: k, hat: 'none', glasses: 'none', bowTie: false }} />
                                        </Option>
                                    </Animated.View>
                                ))}
                            </View>
                        )}

                        {/* 색 */}
                        {tab === 1 && (
                            <View style={styles.swatches}>
                                {BODY_COLORS.map((c, i) => (
                                    <Animated.View key={c.key} entering={FadeInDown.delay(i * 30).springify().damping(18)} style={styles.swatchCell}>
                                        <Press scale={0.9} haptic="select" onPress={() => update({ color: c.key })}>
                                            <Swatch color={c.key} shade={c.shade} on={draft.color === c.key} />
                                        </Press>
                                        <Text style={[styles.swatchLabel, draft.color === c.key && styles.optionLabelOn]}>{c.label}</Text>
                                    </Animated.View>
                                ))}
                            </View>
                        )}

                        {/* 질감 */}
                        {tab === 2 && (
                            <View style={styles.stack}>
                                <View style={styles.row3}>
                                    {TEXTURES.map((t) => (
                                        <Option key={t.key} on={draft.texture === t.key} label={t.label} onPress={() => update({ texture: t.key })}>
                                            <Supervisor still interactive={false} size={MINI + 10} config={{ ...draft, texture: t.key }} />
                                        </Option>
                                    ))}
                                </View>
                                <Text style={styles.desc}>{TEXTURES.find((t) => t.key === draft.texture)?.desc}</Text>

                                <Text style={styles.section}>표정</Text>
                                <Segment
                                    tabs={['눈만', '눈 + 입']}
                                    active={draft.face === 'eyes' ? 0 : 1}
                                    onChange={(i) => update({ face: i === 0 ? 'eyes' : 'mouth' })}
                                />
                            </View>
                        )}

                        {/* 꾸미기 */}
                        {tab === 3 && (
                            <View style={styles.stack}>
                                <Text style={styles.section}>모자</Text>
                                <View style={styles.grid}>
                                    {HATS.map((h) => {
                                        const locked = !isUnlocked(HAT_UNLOCK[h.key], level, streak);
                                        return (
                                            <Option key={h.key} on={draft.hat === h.key} locked={locked} unlock={HAT_UNLOCK[h.key]} label={h.label} onPress={() => update({ hat: h.key })}>
                                                <Supervisor still interactive={false} size={MINI} config={{ ...draft, hat: h.key }} />
                                            </Option>
                                        );
                                    })}
                                </View>

                                <Text style={styles.section}>안경</Text>
                                <View style={styles.grid}>
                                    {GLASSES.map((g) => {
                                        const locked = !isUnlocked(GLASSES_UNLOCK[g.key], level, streak);
                                        return (
                                            <Option key={g.key} on={draft.glasses === g.key} locked={locked} unlock={GLASSES_UNLOCK[g.key]} label={g.label} onPress={() => update({ glasses: g.key })}>
                                                <Supervisor still interactive={false} size={MINI} config={{ ...draft, glasses: g.key }} />
                                            </Option>
                                        );
                                    })}
                                </View>

                                <Text style={styles.section}>나비넥타이</Text>
                                <View style={styles.grid}>
                                    {[false, true].map((on) => {
                                        const locked = on && !isUnlocked(BOWTIE_UNLOCK, level, streak);
                                        return (
                                            <Option key={String(on)} on={draft.bowTie === on} locked={locked} unlock={BOWTIE_UNLOCK} label={on ? '매기' : '없음'} onPress={() => update({ bowTie: on })}>
                                                <Supervisor still interactive={false} size={MINI} config={{ ...draft, bowTie: on }} />
                                            </Option>
                                        );
                                    })}
                                </View>

                                <View style={styles.note}>
                                    <Ionicons name="lock-open-outline" size={15} color={V4.ink3} />
                                    <Text style={styles.noteText}>
                                        차량 레벨이나 최장 연속 기록이 쌓이면 아이템이 열려요. 한 번 열린 건 다시 잠기지 않아요 · 지금 LV {level} · 최장 {streak}일
                                    </Text>
                                </View>
                            </View>
                        )}
                    </Animated.View>
                </ScrollView>

                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    <Button
                        label={dirty ? '저장하기' : '저장됨'}
                        icon={dirty ? 'checkmark' : undefined}
                        variant={dirty ? 'primary' : 'secondary'}
                        disabled={!dirty || !draft.name.trim()}
                        loading={saving}
                        onPress={onSave}
                    />
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const CELL = 76;

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.bg },
    flex: { flex: 1 },

    bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 4 },
    iconBtn: {
        width: 40, height: 40, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    barTitle: { flex: 1, textAlign: 'center', ...T.bodyB, color: V4.ink },

    stage: { alignItems: 'center', paddingTop: 2 },
    nameRow: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        borderBottomWidth: 1.5, borderBottomColor: 'transparent', paddingHorizontal: 6, marginTop: -6,
    },
    nameRowFocus: { borderBottomColor: V4.red },
    name: { ...T.title, color: V4.ink, textAlign: 'center', minWidth: 80, padding: 0 },
    hint: { ...T.caption, color: V4.ink4, marginTop: 6 },

    tabs: { paddingHorizontal: L4.pad, marginTop: 14 },
    panel: { paddingHorizontal: L4.pad, paddingTop: 16, paddingBottom: 24 },

    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    row3: { flexDirection: 'row', gap: 10 },
    stack: { gap: 12 },
    section: { ...T.bodyB, color: V4.ink, marginTop: 6 },
    desc: { ...T.small, color: V4.ink3, textAlign: 'center' },

    option: {
        width: CELL, alignItems: 'center', paddingVertical: 8, gap: 2,
        borderRadius: R4.md, backgroundColor: V4.surface,
        borderWidth: 1.5, borderColor: 'transparent',
    },
    optionOn: { backgroundColor: V4.bg, borderColor: V4.red },
    optionLabel: { ...T.caption, fontSize: 11, color: V4.ink3 },
    optionLabelOn: { color: V4.red },
    dim: { opacity: 0.35 },
    lock: {
        position: 'absolute', top: 6, left: 6, right: 6,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3,
        backgroundColor: V4.ink, borderRadius: R4.full, paddingVertical: 3,
    },
    lockText: { fontFamily: 'Pretendard-SemiBold', fontSize: 9, color: V4.onRed },

    swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
    swatchCell: { alignItems: 'center', gap: 6, width: 60 },
    swatchRing: { padding: 3, borderRadius: 30, borderWidth: 2, borderColor: 'transparent' },
    swatchRingOn: { borderColor: V4.ink },
    swatchCheck: {
        position: 'absolute', right: -2, bottom: -2, width: 20, height: 20, borderRadius: 10,
        backgroundColor: V4.bg, alignItems: 'center', justifyContent: 'center',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    swatchLabel: { ...T.caption, fontSize: 11, color: V4.ink3 },

    note: {
        flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8,
        backgroundColor: V4.surface, borderRadius: R4.md, padding: 12,
    },
    noteText: { flex: 1, ...T.small, color: V4.ink3 },

    footer: {
        paddingHorizontal: L4.pad, paddingTop: 12, backgroundColor: V4.bg,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
});
