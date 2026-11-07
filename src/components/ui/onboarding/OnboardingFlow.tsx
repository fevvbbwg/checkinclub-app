import React, { useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Supervisor from '@components/supervisor/Supervisor';
import { RACERS } from '@components/supervisor/config';
import RaceHero from '@components/race/RaceHero';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Card from '@components/v4/Card';
import IconButton from '@components/v4/IconButton';
import Press from '@components/v4/Press';
import Progress from '@components/v4/Progress';
import StreamText from '@components/v4/StreamText';
import { SURVEY_OPTIONS } from '@/hooks/goal/useCreateGoal';
import type { GoalDraft } from '@utils/goalDraft';
import { R4, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const AREAS: { value: string; label: string; desc: string; icon: IconName; goal: string; tasks: string[] }[] = [
    {
        value: '건강', label: '건강 · 운동', desc: '감량, 달리기, 체력', icon: 'walk-outline',
        goal: '3개월 안에 5km 쉬지 않고 달리기',
        tasks: ['퇴근길 한 정거장 걷기', '러닝 앱으로 1km 기록 재기', '주말에 20분 천천히 달리기'],
    },
    {
        value: '공부', label: '공부 · 시험', desc: '어학, 자격증, 전공', icon: 'book-outline',
        goal: '3개월 안에 토익 800점 넘기기',
        tasks: ['단어 20개 외우기', 'LC 파트 하나 풀기', '주말에 모의고사로 점수 재기'],
    },
    {
        value: '개발', label: '커리어 · 일', desc: '포트폴리오, 이직, 사이드 프로젝트', icon: 'briefcase-outline',
        goal: '3개월 안에 포트폴리오 완성하기',
        tasks: ['프로젝트 한 줄 소개 쓰기', '기능 하나 커밋하기', '주말에 결과물 한 편 정리하기'],
    },
    {
        value: '습관', label: '생활 습관', desc: '기상, 독서, 일기', icon: 'sunny-outline',
        goal: '3개월 동안 매일 7시에 일어나기',
        tasks: ['11시 30분에 휴대폰 내려놓기', '일어나서 물 한 잔 마시기', '일요일에 한 주 돌아보기'],
    },
];

const TIME_DESC: Record<string, string> = {
    UNDER_30M: '바쁜 날에도 끊기지 않게 작게 나눠요',
    UNDER_1H: '할 일 두세 개를 무리 없이 넣어요',
    OVER_1H: '집중해서 깊게 파는 시간을 넣어요',
};

/** 큰 선택 카드 한 줄. 고르면 바로 다음 장으로 넘어간다 */
function OptionCard({
    label,
    desc,
    icon,
    selected,
    onPress,
}: {
    label: string;
    desc?: string;
    icon?: IconName;
    selected: boolean;
    onPress: () => void;
}) {
    return (
        <Press scale={0.98} haptic="select" onPress={onPress} style={[styles.option, selected && styles.optionOn]}>
            {!!icon && <Ionicons name={icon} size={24} color={selected ? V4.red : V4.ink2} />}
            <View style={styles.flex}>
                <Text style={styles.optionLabel}>{label}</Text>
                {!!desc && <Text style={styles.optionDesc}>{desc}</Text>}
            </View>
            {selected && <Ionicons name="checkmark-circle" size={22} color={V4.red} />}
        </Press>
    );
}

/**
 * 첫 실행 흐름. 기능을 설명하는 대신 사용자의 답으로 코스 예시를 바로 보여 준다.
 * 여기서 고른 답은 가입 뒤 첫 목표를 만들 때 미리 채워진다.
 */
export default function OnboardingFlow({ onFinish }: { onFinish: (draft: GoalDraft | null) => void }) {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const [step, setStep] = useState(0);
    const [area, setArea] = useState<string | null>(null);
    const [time, setTime] = useState<string | null>(null);

    const back = () => setStep((s) => Math.max(0, s - 1));

    // 안드로이드 뒤로가기는 앞 장으로 먼저 돌아간다
    useEffect(() => {
        if (step === 0) return;
        const sub = BackHandler.addEventListener('hardwareBackPress', () => {
            back();
            return true;
        });
        return () => sub.remove();
    }, [step]);

    const advance = (fn: () => void) => {
        fn();
        setTimeout(() => setStep((s) => s + 1), 160);
    };

    const picked = AREAS.find((a) => a.value === area) ?? AREAS[0];
    const draft = area && time ? { category: area, availableTime: time } : null;

    return (
        <View style={styles.root}>
            {(step === 0 || step === 3) && <Aura height={insets.top + 420} />}

            <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
                <View style={styles.barSide}>
                    {step > 0 && <IconButton icon="chevron-back" onPress={back} />}
                </View>
                <View style={styles.barMid}>
                    {step > 0 && <Progress percent={(step / 3) * 100} height={4} />}
                </View>
                <View style={[styles.barSide, styles.barRight]}>
                    {step < 3 && (
                        <Press scale={0.96} haptic="none" onPress={() => onFinish(draft)} hitSlop={12} style={styles.skip}>
                            <Text style={styles.skipText}>건너뛰기</Text>
                        </Press>
                    )}
                </View>
            </View>

            {step === 0 && (
                <Animated.View key="intro" entering={FadeIn.duration(240)} style={styles.page}>
                    <View style={styles.introArt}>
                        <RaceHero width={Math.min(width - 24, 380)} />
                    </View>
                    <Text style={styles.heroTitle}>목표만 말해 주세요.{'\n'}매일 할 일은 AI 감독관이{'\n'}나눠 드릴게요.</Text>
                    <Text style={styles.heroSub}>매일 체크인하며 혼자, 또는 크루와 함께 레이스를 완주해요.</Text>
                    <View style={styles.spring} />
                    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                        <Button label="내 코스 만들어 보기" onPress={() => setStep(1)} />
                    </View>
                </Animated.View>
            )}

            {step === 1 && (
                <Animated.View key="area" entering={FadeIn.duration(200)} style={styles.page}>
                    <Text style={styles.qTitle}>어떤 걸 이루고 싶나요?</Text>
                    <Text style={styles.qSub}>감독관이 이 분야에 맞춰 코스를 짜요.</Text>
                    <View style={styles.options}>
                        {AREAS.map((a) => (
                            <OptionCard
                                key={a.value}
                                label={a.label}
                                desc={a.desc}
                                icon={a.icon}
                                selected={area === a.value}
                                onPress={() => advance(() => setArea(a.value))}
                            />
                        ))}
                    </View>
                </Animated.View>
            )}

            {step === 2 && (
                <Animated.View key="time" entering={FadeIn.duration(200)} style={styles.page}>
                    <Text style={styles.qTitle}>하루에 얼마나 쓸 수 있나요?</Text>
                    <Text style={styles.qSub}>적게 골라도 괜찮아요. 작은 실천이 더 오래가요.</Text>
                    <View style={styles.options}>
                        {SURVEY_OPTIONS.availableTime.map((o) => (
                            <OptionCard
                                key={o.value}
                                label={o.label}
                                desc={TIME_DESC[o.value]}
                                selected={time === o.value}
                                onPress={() => advance(() => setTime(o.value))}
                            />
                        ))}
                    </View>
                </Animated.View>
            )}

            {step === 3 && (
                <View style={styles.flex}>
                    <ScrollView contentContainerStyle={styles.planScroll} showsVerticalScrollIndicator={false}>
                        <View style={styles.coachRow}>
                            <Supervisor config={RACERS[3]} size={72} mood="happy" glow={0.6} />
                            <View style={styles.flex}>
                                <Text style={styles.coachName}>AI 감독관</Text>
                                <StreamText
                                    text="이런 식으로 코스를 나눠 드려요. 실제 코스는 가입 후 목표를 말해 주시면 맞춤으로 설계해요."
                                    style={styles.coachLine}
                                    delay={120}
                                    maxDuration={800}
                                />
                            </View>
                        </View>

                        <Animated.View entering={FadeInDown.delay(120).duration(260)}>
                            <Card padding={0}>
                                <View style={styles.planHead}>
                                    <Text style={styles.planEyebrow}>코스 예시</Text>
                                    <Text style={styles.planGoal}>{picked.goal}</Text>
                                </View>
                                {picked.tasks.map((t, i) => (
                                    <View key={t} style={styles.planRow}>
                                        <View style={styles.planDot}>
                                            <Text style={styles.planNum}>{i + 1}</Text>
                                        </View>
                                        <Text style={styles.planTask}>{t}</Text>
                                    </View>
                                ))}
                                <View style={styles.planFoot}>
                                    <Ionicons name="time-outline" size={15} color={V4.ink3} />
                                    <Text style={styles.planFootText}>
                                        하루 {SURVEY_OPTIONS.availableTime.find((o) => o.value === time)?.label ?? '30분 미만'} 기준
                                    </Text>
                                </View>
                            </Card>
                        </Animated.View>

                        <View style={styles.perks}>
                            <View style={styles.perk}>
                                <Ionicons name="chatbubble-ellipses-outline" size={18} color={V4.ink2} />
                                <Text style={styles.perkText}>체크인할 때마다 감독관이 피드백을 줘요.</Text>
                            </View>
                            <View style={styles.perk}>
                                <Ionicons name="people-outline" size={18} color={V4.ink2} />
                                <Text style={styles.perkText}>같은 목표의 크루와 함께 달릴 수 있어요.</Text>
                            </View>
                        </View>
                    </ScrollView>
                    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                        <Button label="이 방향으로 시작하기" onPress={() => onFinish(draft)} />
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.page },
    flex: { flex: 1 },
    spring: { flex: 1 },

    bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 6, minHeight: 52 },
    barSide: { width: 76 },
    barRight: { alignItems: 'flex-end' },
    barMid: { flex: 1, paddingHorizontal: 8 },
    skip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
    skipText: { ...T.small, color: V4.ink3 },

    page: { flex: 1, paddingHorizontal: 24, paddingTop: 8 },
    introArt: { height: 270, alignItems: 'center', justifyContent: 'center' },
    heroTitle: { ...T.hero, color: V4.ink, marginTop: 8 },
    heroSub: { ...T.body, color: V4.ink2, marginTop: 12 },
    footer: { paddingTop: 12, paddingHorizontal: 0 },

    qTitle: { ...T.title, color: V4.ink, marginTop: 12 },
    qSub: { ...T.body, color: V4.ink2, marginTop: 8 },
    options: { gap: 10, marginTop: 26 },
    option: {
        flexDirection: 'row', alignItems: 'center', gap: 14,
        minHeight: 74, paddingHorizontal: 18, paddingVertical: 12,
        backgroundColor: V4.bg, borderRadius: R4.md, borderCurve: 'continuous',
        borderWidth: 1.5, borderColor: 'transparent',
    },
    optionOn: { backgroundColor: V4.redSoft, borderColor: V4.red },
    optionLabel: { ...T.bodyB, fontSize: 16, color: V4.ink },
    optionDesc: { ...T.small, color: V4.ink3, marginTop: 2 },

    planScroll: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16, gap: 18 },
    coachRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    coachName: { ...T.caption, color: V4.red, marginBottom: 4 },
    coachLine: { ...T.body, color: V4.ink },
    planHead: { padding: 18, gap: 4 },
    planEyebrow: { ...T.caption, color: V4.ink3 },
    planGoal: { ...T.h, color: V4.ink },
    planRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        paddingHorizontal: 18, minHeight: 52, paddingVertical: 8,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
    planDot: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    planNum: { ...T.caption, color: V4.ink2 },
    planTask: { flex: 1, ...T.body, color: V4.ink },
    planFoot: {
        flexDirection: 'row', alignItems: 'center', gap: 6, padding: 14, paddingHorizontal: 18,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
    planFootText: { ...T.small, color: V4.ink3 },
    perks: { gap: 12, paddingHorizontal: 4 },
    perk: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    perkText: { flex: 1, ...T.small, color: V4.ink2 },
});
