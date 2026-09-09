import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Animated, {
    Extrapolation,
    FadeInDown,
    interpolate,
    SharedValue,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
} from 'react-native-reanimated';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';
import { resolveImageUrl } from '@utils/image';
import { CheckInFeedItem } from '@/types/goal';

const INK = '#101B36';
const INK_2 = '#3D4A68';
const MUTED = '#3D4A68';
const FAINT = '#9AA5BD';
const ACCENT = '#E8192C';
const GROOVE = 'rgba(112, 96, 82, 0.15)';
const LINE = 'rgba(120, 104, 78, 0.16)';

const CAR_W = 46;
const FLAG_W = 22;

const LANE_DAYS = 35;
const HEAT_WEEKS = 52;
const DOW = ['월', '화', '수', '목', '금', '토', '일'];
const MON = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

function ymd(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dowIndex(d: Date) {
    return (d.getDay() + 6) % 7;
}

function dayKey(item: CheckInFeedItem) {
    return (item.checkinDate || item.checkinTime || '').slice(0, 10);
}

function SectionLabel({ children, sub }: { children: string; sub?: string }) {
    return (
        <View style={styles.sectionRow}>
            <Text style={styles.sectionLabel}>{children}</Text>
            {!!sub && <Text style={styles.sectionSub}>{sub}</Text>}
        </View>
    );
}

/* ------------------------------------------------------------- 목표 선택 */

export function goalsOf(items: CheckInFeedItem[]) {
    const count = new Map<string, number>();
    items.forEach((it) => {
        const t = it.goalTitle || it.actionTitle || '기타';
        count.set(t, (count.get(t) ?? 0) + 1);
    });
    return Array.from(count.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([title, n]) => ({ title, n }));
}

export function GoalChips({
    items,
    value,
    onChange,
}: {
    items: CheckInFeedItem[];
    value: string | null;
    onChange: (v: string) => void;
}) {
    const goals = useMemo(() => goalsOf(items), [items]);

    useEffect(() => {
        if (!value && goals.length > 0) onChange(goals[0].title);
    }, [value, goals]);

    if (goals.length === 0) return null;

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
            style={styles.chipScroll}
        >
            {goals.map((g) => {
                const on = g.title === value;
                return (
                    <TouchableOpacity
                        key={g.title}
                        style={[styles.chip, on && styles.chipOn]}
                        onPress={() => onChange(g.title)}
                        activeOpacity={0.85}
                    >
                        <Text style={[styles.chipText, on && styles.chipTextOn]} numberOfLines={1}>
                            {g.title}
                        </Text>
                        <Text style={[styles.chipCount, on && styles.chipCountOn]}>{g.n}</Text>
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    );
}

/* ---------------------------------------------------------------- 랩 차트 */

function LapChart({ items }: { items: CheckInFeedItem[] }) {
    const { lanes, rangeLabel, isPast } = useMemo(() => {
        const today = new Date();
        const latestKey = items.reduce((max, it) => {
            const k = dayKey(it);
            return k > max ? k : max;
        }, '');
        const latest = latestKey ? new Date(latestKey) : today;
        const anchor = latest > today ? today : latest;
        const past = ymd(anchor) !== ymd(today);
        const end = past ? anchor : today;

        const dates: string[] = [];
        for (let i = LANE_DAYS - 1; i >= 0; i--) {
            const d = new Date(end);
            d.setDate(end.getDate() - i);
            dates.push(ymd(d));
        }

        const byGoal = new Map<string, Set<string>>();
        items.forEach((it) => {
            const title = it.goalTitle || it.actionTitle || '기타';
            if (!byGoal.has(title)) byGoal.set(title, new Set());
            byGoal.get(title)!.add(dayKey(it));
        });

        const built = Array.from(byGoal.entries())
            .map(([title, days]) => {
                const hit = dates.map((d) => days.has(d));
                const done = hit.filter(Boolean).length;
                let streak = 0;
                for (let i = hit.length - 2; i >= 0 && hit[i]; i--) streak++;
                if (hit[hit.length - 1]) streak++;
                return { title, hit, done, streak };
            })
            .filter((l) => l.done > 0)
            .sort((a, b) => b.done - a.done)
            .slice(0, 6);

        return {
            lanes: built,
            isPast: past,
            rangeLabel: past
                ? `${dates[0].slice(5).replace('-', '.')} ~ ${dates[dates.length - 1].slice(5).replace('-', '.')}`
                : `지난 ${LANE_DAYS}일`,
        };
    }, [items]);

    if (lanes.length === 0) return null;

    return (
        <GlassView intensity={16} style={styles.card}>
            <SectionLabel sub={rangeLabel}>랩 차트</SectionLabel>
            {lanes.map((lane, li) => (
                <View key={lane.title} style={[styles.lane, li > 0 && styles.laneDivider]}>
                    <View style={styles.laneHead}>
                        <Text style={styles.laneName} numberOfLines={1}>{lane.title}</Text>
                        <Text style={styles.laneLap}>LAP {lane.done} / {LANE_DAYS}</Text>
                    </View>

                    <View style={styles.cells}>
                        {lane.hit.map((on, i) => (
                            <React.Fragment key={i}>
                                {i > 0 && i % 7 === 0 && <View style={styles.weekGap} />}
                                <View
                                    style={[
                                        styles.cell,
                                        on && styles.cellOn,
                                        !isPast && i === lane.hit.length - 1 && !on && styles.cellToday,
                                    ]}
                                />
                            </React.Fragment>
                        ))}
                    </View>

                    <Text style={styles.laneMeta}>
                        {Math.round((lane.done / LANE_DAYS) * 100)}%
                        {'  ·  '}
                        {lane.streak > 0
                            ? <Text style={styles.streak}>{lane.streak}일 연속</Text>
                            : '연속 끊김'}
                    </Text>
                </View>
            ))}
        </GlassView>
    );
}

/* -------------------------------------------------------------- 1년 히트맵 */

function YearHeatmap({ items }: { items: CheckInFeedItem[] }) {
    const { weeks, dowRate, total, monthMarks } = useMemo(() => {
        const counts = new Map<string, number>();
        items.forEach((it) => {
            const k = dayKey(it);
            if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
        });

        const today = new Date();
        const end = new Date(today);
        end.setDate(today.getDate() + (6 - dowIndex(today)));

        const cols: { date: Date; count: number }[][] = [];
        const marks: { week: number; label: string }[] = [];
        const hit = [0, 0, 0, 0, 0, 0, 0];
        const tot = [0, 0, 0, 0, 0, 0, 0];
        let sum = 0;
        let lastMonth = -1;

        for (let w = HEAT_WEEKS - 1; w >= 0; w--) {
            const col: { date: Date; count: number }[] = [];
            for (let d = 0; d < 7; d++) {
                const day = new Date(end);
                day.setDate(end.getDate() - (w * 7 + (6 - d)));
                const c = counts.get(ymd(day)) ?? 0;
                col.push({ date: day, count: c });
                if (day <= today) {
                    tot[d]++;
                    if (c > 0) hit[d]++;
                    sum += c > 0 ? 1 : 0;
                }
            }
            const wi = HEAT_WEEKS - 1 - w;
            const m = col[0].date.getMonth();
            if (m !== lastMonth) {
                marks.push({ week: wi, label: MON[m] });
                lastMonth = m;
            }
            cols.push(col);
        }

        return {
            weeks: cols,
            dowRate: hit.map((h, i) => (tot[i] ? Math.round((h / tot[i]) * 100) : 0)),
            total: sum,
            monthMarks: marks,
        };
    }, [items]);

    const heatRef = useRef<ScrollView>(null);
    const level = (c: number) => (c === 0 ? 0 : c === 1 ? 1 : c === 2 ? 2 : c === 3 ? 3 : 4);
    const lvStyle = [styles.lv0, styles.lv1, styles.lv2, styles.lv3, styles.lv4];

    return (
        <GlassView intensity={16} style={styles.card}>
            <SectionLabel sub={`체크인 ${total}일`}>1년 히트맵</SectionLabel>

            <View style={styles.heatRow}>
                <View style={styles.dowCol}>
                    {DOW.map((d, i) => (
                        <Text key={d} style={styles.dowTick}>{i % 2 === 1 ? d : ''}</Text>
                    ))}
                </View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    ref={heatRef}
                    onContentSizeChange={() => heatRef.current?.scrollToEnd({ animated: false })}
                >
                    <View>
                        <View style={styles.monthRow}>
                            {monthMarks.map((m) => (
                                <Text
                                    key={`${m.label}-${m.week}`}
                                    style={[styles.monthLabel, { left: m.week * 15 }]}
                                >
                                    {m.label}
                                </Text>
                            ))}
                        </View>
                        <View style={styles.heatGrid}>
                            {weeks.map((col, wi) => (
                                <View key={wi} style={styles.heatCol}>
                                    {col.map((cell, di) => (
                                        <View key={di} style={[styles.heatCell, lvStyle[level(cell.count)]]} />
                                    ))}
                                </View>
                            ))}
                        </View>
                    </View>
                </ScrollView>
            </View>

            <View style={styles.legend}>
                <Text style={styles.legendText}>적게</Text>
                {[0, 1, 2, 3, 4].map((l) => (
                    <View key={l} style={[styles.legendCell, lvStyle[l]]} />
                ))}
                <Text style={styles.legendText}>많이</Text>
            </View>

            <View style={styles.dowChart}>
                {dowRate.map((pct, i) => (
                    <View key={DOW[i]} style={styles.dowItem}>
                        <Text style={styles.dowPct}>{pct}%</Text>
                        <View
                            style={[
                                styles.dowBar,
                                { height: 14 + pct * 0.5 },
                                pct < 50 && styles.dowBarLow,
                            ]}
                        />
                        <Text style={styles.dowName}>{DOW[i]}</Text>
                    </View>
                ))}
            </View>
        </GlassView>
    );
}

/* ------------------------------------------------------------- 필름 스트립 */

function Polaroid({
    item,
    index,
    scrollX,
    page,
    card,
}: {
    item: CheckInFeedItem;
    index: number;
    scrollX: SharedValue<number>;
    page: number;
    card: number;
}) {
    const anim = useAnimatedStyle(() => {
        const range = [(index - 1) * page, index * page, (index + 1) * page];
        return {
            transform: [
                { perspective: 900 },
                { translateX: interpolate(scrollX.value, range, [page * 0.14, 0, -page * 0.14], Extrapolation.CLAMP) },
                { rotateY: `${interpolate(scrollX.value, range, [26, 0, -26], Extrapolation.CLAMP)}deg` },
                { rotateZ: `${interpolate(scrollX.value, range, [3.5, 0, -3.5], Extrapolation.CLAMP)}deg` },
                { scale: interpolate(scrollX.value, range, [0.86, 1, 0.86], Extrapolation.CLAMP) },
            ],
            opacity: interpolate(scrollX.value, range, [0.45, 1, 0.45], Extrapolation.CLAMP),
        };
    });

    return (
        <View style={[styles.page, { width: page }]}>
            <Animated.View style={[styles.polaroid, { width: card }, anim]}>
                <View style={styles.polaroidShot}>
                    <Image
                        source={{ uri: resolveImageUrl(item.proofImageUrl) }}
                        style={styles.shotImg}
                        resizeMode="cover"
                    />
                </View>
                <View style={styles.polaroidCaption}>
                    <Text style={styles.frameDate}>
                        {dayKey(item).slice(5).replace('-', '.')}
                        {'  '}
                        <Text style={styles.frameTime}>{(item.checkinTime || '').slice(11, 16)}</Text>
                    </Text>
                    <Text style={styles.frameGoal} numberOfLines={1}>{item.actionTitle}</Text>
                    {!!item.note && (
                        <Text style={styles.frameNote} numberOfLines={2}>{item.note}</Text>
                    )}
                </View>
            </Animated.View>
        </View>
    );
}

export function CheckInFilmTab({ items, goal }: { items: CheckInFeedItem[]; goal: string | null }) {
    const shots = useMemo(
        () =>
            items.filter(
                (it) =>
                    !!it.proofImageUrl &&
                    (!goal || (it.goalTitle || it.actionTitle || '기타') === goal),
            ),
        [items, goal],
    );
    const { width } = useWindowDimensions();
    const page = Math.round(width - 36);
    const card = Math.round(page * 0.74);

    const scrollX = useSharedValue(0);
    const [current, setCurrent] = useState(0);
    const [trackW, setTrackW] = useState(0);

    useEffect(() => {
        setCurrent(0);
        scrollX.value = 0;
    }, [goal]);

    const onScroll = useAnimatedScrollHandler((e) => {
        scrollX.value = e.contentOffset.x;
    });

    const lastPage = Math.max(shots.length - 1, 1) * page;
    const runway = Math.max(trackW - CAR_W - FLAG_W, 0);

    const carStyle = useAnimatedStyle(() => {
        const x = interpolate(scrollX.value, [0, lastPage], [0, runway], Extrapolation.CLAMP);
        // 넘길 때마다 살짝 튀어오르게
        const hop = Math.abs(Math.sin((scrollX.value / page) * Math.PI)) * -5;
        return { transform: [{ translateX: x }, { translateY: hop }] };
    });

    const tailStyle = useAnimatedStyle(() => ({
        transform: [
            {
                translateX: interpolate(
                    scrollX.value,
                    [0, lastPage],
                    [CAR_W / 2 - 7, runway + CAR_W / 2 - 7],
                    Extrapolation.CLAMP,
                ),
            },
            { rotate: '45deg' },
        ],
    }));

    const shot = shots[current];
    const feedback =
        shot?.aiFeedback?.trim() ||
        shot?.note?.trim() ||
        '이 랩은 AI 코멘트가 없어요. 사진만 남겼습니다.';

    if (shots.length === 0) {
        return (
            <GlassView intensity={14} style={[styles.card, styles.empty]}>
                <PixelIcon name="cameraWide" size={34} tint={FAINT} />
                <Text style={styles.emptyText}>아직 사진 인증이 없어요</Text>
                <Text style={styles.emptySub}>사진으로 인증하면 여기에 쌓입니다</Text>
            </GlassView>
        );
    }

    return (
        <View style={styles.filmWrap}>
            <View style={styles.filmHead}>
                <Text style={styles.sectionLabel}>필름 스트립</Text>
                <Text style={styles.sectionSub}>{current + 1} / {shots.length}</Text>
            </View>

            <View style={styles.deck}>
                <Animated.ScrollView
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    decelerationRate="fast"
                    snapToInterval={page}
                    disableIntervalMomentum
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    onMomentumScrollEnd={(e) =>
                        setCurrent(Math.round(e.nativeEvent.contentOffset.x / page))
                    }
                    style={{ marginHorizontal: -18 }}
                    contentContainerStyle={{ paddingHorizontal: 18 }}
                >
                    {shots.map((it, i) => (
                        <Polaroid
                            key={it.checkInId}
                            item={it}
                            index={i}
                            scrollX={scrollX}
                            page={page}
                            card={card}
                        />
                    ))}
                </Animated.ScrollView>
            </View>

            <Animated.View
                    key={current}
                    entering={FadeInDown.duration(300).springify().damping(16)}
                    style={styles.bubbleWrap}
                >
                    <GlassView intensity={16} style={styles.bubble}>
                        <View style={styles.bubbleHead}>
                            <PixelIcon name="aiBuddy" size={22} />
                            <Text style={styles.bubbleLabel}>AI 피드백</Text>
                        </View>
                        <Text style={styles.bubbleText} numberOfLines={4}>{feedback}</Text>
                    </GlassView>
                <Animated.View style={[styles.tail, tailStyle]} />
            </Animated.View>

            <View style={styles.track} onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}>
                <View style={styles.trackLine} pointerEvents="none" />
                <View style={styles.finish} pointerEvents="none">
                    <PixelIcon name="flagTall" size={22} tint="#101B36" />
                </View>
                <Animated.View style={[styles.car, carStyle]}>
                    <PixelIcon name="car" size={CAR_W} tint={ACCENT} />
                </Animated.View>
            </View>

            <Text style={styles.filmHint}>옆으로 넘겨보세요</Text>
        </View>
    );
}

/* ----------------------------------------------------------------- 타임라인 */

const TIMELINE_DAYS = 90;

type DayStatus = 'done' | 'missed' | 'today' | 'future';

interface TimelineDay {
    date: string;
    status: DayStatus;
    checkIns: CheckInFeedItem[];
    streakEnd: number;
    monthMark?: string;
}

function TrackNode({ status }: { status: DayStatus }) {
    if (status === 'done') {
        return (
            <View style={styles.nodeDone}>
                <PixelIcon name="check" size={9} tint="#FFFFFF" />
            </View>
        );
    }
    if (status === 'missed') return <View style={styles.nodeMissed} />;
    if (status === 'today') return <View style={styles.nodeToday} />;
    return <View style={styles.nodeFuture} />;
}

function TimelineRow({ day, isLast }: { day: TimelineDay; isLast: boolean }) {
    const [open, setOpen] = useState(false);
    const shots = day.checkIns.filter((c) => !!c.proofImageUrl);
    const advices = day.checkIns.filter((c) => !!c.aiFeedback?.trim());

    return (
        <View>
            {!!day.monthMark && (
                <View style={styles.monthDivider}>
                    <Text style={styles.monthDividerText}>{day.monthMark}</Text>
                    <View style={styles.monthDividerLine} />
                </View>
            )}

            <TouchableOpacity
                activeOpacity={day.checkIns.length ? 0.8 : 1}
                onPress={() => day.checkIns.length && setOpen((v) => !v)}
                style={styles.tlRow}
            >
                <Text style={[styles.tlDate, day.status === 'today' && styles.tlDateToday]}>
                    {day.date.slice(5).replace('-', '/')}
                </Text>

                <View style={styles.tlRail}>
                    <View style={[styles.railLine, day.status === 'done' && styles.railLineOn, isLast && styles.railLineEnd]} />
                    <TrackNode status={day.status} />
                </View>

                <View style={styles.tlBody}>
                    {day.checkIns.length === 0 ? (
                        day.status === 'missed' ? (
                            <Text style={styles.tlMissed}>미완주</Text>
                        ) : null
                    ) : (
                        <>
                            <View style={styles.tlHeadRow}>
                                <Text style={styles.tlTitle} numberOfLines={1}>
                                    {day.checkIns[0].actionTitle}
                                    {day.checkIns.length > 1 ? ` 외 ${day.checkIns.length - 1}건` : ''}
                                </Text>
                                <Text style={styles.tlTime}>
                                    {(day.checkIns[0].checkinTime || '').slice(11, 16)}
                                </Text>
                            </View>

                            {day.streakEnd >= 3 && (
                                <Text style={styles.tlStreak}>{day.streakEnd}일 연속</Text>
                            )}

                            {!open && advices.length > 0 && (
                                <View style={styles.tlAiPeek}>
                                    <PixelIcon name="aiBuddy" size={16} />
                                    <Text style={styles.tlAiPeekText} numberOfLines={1}>
                                        {advices[0].aiFeedback!.trim()}
                                    </Text>
                                    {advices.length > 1 && (
                                        <Text style={styles.tlAiPeekMore}>+{advices.length - 1}</Text>
                                    )}
                                </View>
                            )}

                            {shots.length > 0 && (
                                <View style={styles.tlShots}>
                                    {shots.slice(0, open ? shots.length : 3).map((c) => (
                                        <Image
                                            key={c.checkInId}
                                            source={{ uri: resolveImageUrl(c.proofImageUrl) }}
                                            style={styles.tlShot}
                                            resizeMode="cover"
                                        />
                                    ))}
                                </View>
                            )}

                            {open && (
                                <View style={styles.tlDetail}>
                                    {day.checkIns.map((c) => (
                                        <View key={c.checkInId} style={styles.tlDetailRow}>
                                            <Text style={styles.tlDetailTime}>
                                                {(c.checkinTime || '').slice(11, 16)}
                                            </Text>
                                            <View style={{ flex: 1, gap: 3 }}>
                                                <Text style={styles.tlDetailTitle}>{c.actionTitle}</Text>
                                                {!!c.note && (
                                                    <Text style={styles.tlDetailNote}>{c.note}</Text>
                                                )}
                                                {!!c.aiFeedback?.trim() && (
                                                    <GlassView intensity={12} style={styles.tlAiCard}>
                                                        <View style={styles.tlAiHead}>
                                                            <PixelIcon name="aiBuddy" size={18} />
                                                            <Text style={styles.tlAiLabel}>AI 조언</Text>
                                                        </View>
                                                        <Text style={styles.tlAiText}>
                                                            {c.aiFeedback!.trim()}
                                                        </Text>
                                                    </GlassView>
                                                )}
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </>
                    )}
                </View>
            </TouchableOpacity>
        </View>
    );
}

export function CheckInTimelineTab({ items, goal }: { items: CheckInFeedItem[]; goal: string | null }) {
    const scoped = useMemo(
        () => (goal ? items.filter((it) => (it.goalTitle || it.actionTitle || '기타') === goal) : items),
        [items, goal],
    );

    const { days, range, doneCount } = useMemo(() => {
        const byDay = new Map<string, CheckInFeedItem[]>();
        scoped.forEach((it) => {
            const k = dayKey(it);
            if (!k) return;
            if (!byDay.has(k)) byDay.set(k, []);
            byDay.get(k)!.push(it);
        });

        const today = new Date();
        const keys = Array.from(byDay.keys()).sort();
        const latestKey = keys[keys.length - 1];
        const firstKey = keys[0];
        const anchor = latestKey && latestKey < ymd(today) ? new Date(latestKey) : today;

        // 목표가 선택되면 그 목표의 첫 체크인 ~ 마지막 체크인 구간을 그린다
        let span = TIMELINE_DAYS;
        if (goal && firstKey && latestKey) {
            const diff = Math.round(
                (new Date(latestKey).getTime() - new Date(firstKey).getTime()) / 86400000,
            );
            span = Math.min(Math.max(diff + 3, 7), 180);
        }

        const out: TimelineDay[] = [];
        let lastMonth = -1;
        let run = 0;
        const todayKey = ymd(today);

        for (let i = span - 1; i >= 0; i--) {
            const d = new Date(anchor);
            d.setDate(anchor.getDate() - i);
            const key = ymd(d);
            const checkIns = (byDay.get(key) ?? []).sort((a, b) =>
                (a.checkinTime ?? '').localeCompare(b.checkinTime ?? ''),
            );

            let status: DayStatus;
            if (checkIns.length > 0) status = 'done';
            else if (key === todayKey) status = 'today';
            else if (key > todayKey) status = 'future';
            else status = 'missed';

            run = status === 'done' ? run + 1 : 0;

            const m = d.getMonth();
            const monthMark = m !== lastMonth ? MON[m] : undefined;
            lastMonth = m;

            out.push({ date: key, status, checkIns, streakEnd: run, monthMark });
        }

        // 연속 배지는 구간의 마지막 날에만
        for (let i = 0; i < out.length - 1; i++) {
            if (out[i + 1].status === 'done') out[i].streakEnd = 0;
        }

        return {
            days: out,
            range: `${out[0].date.slice(5).replace('-', '.')} ~ ${out[out.length - 1].date.slice(5).replace('-', '.')}`,
            doneCount: out.filter((d) => d.status === 'done').length,
        };
    }, [scoped, goal]);

    if (scoped.length === 0) {
        return (
            <GlassView intensity={14} style={[styles.card, styles.empty]}>
                <PixelIcon name="cal" size={34} tint={FAINT} />
                <Text style={styles.emptyText}>아직 체크인 기록이 없어요</Text>
                <Text style={styles.emptySub}>오늘의 체크인을 시작하면 쌓입니다</Text>
            </GlassView>
        );
    }

    return (
        <View>
            <View style={styles.filmHead}>
                <Text style={styles.sectionLabel}>타임라인</Text>
                <Text style={styles.sectionSub}>{range} · {doneCount}일 달림</Text>
            </View>

            <GlassView intensity={16} style={[styles.card, { marginTop: 12, paddingHorizontal: 12 }]}>
                <View style={styles.tlCap}>
                    <View style={styles.tlCapRail} />
                    <View style={styles.capNode}>
                        <PixelIcon name="flagTall" size={13} tint="#FFFFFF" />
                    </View>
                    <Text style={styles.capLabel}>START</Text>
                </View>

                {days.map((d, i) => (
                    <TimelineRow key={d.date} day={d} isLast={i === days.length - 1} />
                ))}

                <View style={styles.tlCap}>
                    <View style={styles.tlCapRailTop} />
                    <View style={styles.capNodeInk}>
                        <PixelIcon name="flagTall" size={13} tint="#FFFFFF" />
                    </View>
                    <Text style={styles.capLabel}>NOW</Text>
                </View>
            </GlassView>
        </View>
    );
}

/* ------------------------------------------------------------------- 탭 */

export default function CheckInStatsTab({ items }: { items: CheckInFeedItem[] }) {
    if (items.length === 0) {
        return (
            <GlassView intensity={14} style={[styles.card, styles.empty]}>
                <PixelIcon name="chart" size={34} tint={FAINT} />
                <Text style={styles.emptyText}>아직 통계를 낼 기록이 없어요</Text>
                <Text style={styles.emptySub}>체크인이 쌓이면 여기에 그려집니다</Text>
            </GlassView>
        );
    }

    return (
        <View style={styles.stack}>
            <LapChart items={items} />
            <YearHeatmap items={items} />
        </View>
    );
}

const styles = StyleSheet.create({
    stack: { gap: 12 },

    card: {
        borderRadius: 22,
        paddingVertical: 16,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.78)',
    },

    sectionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: 14,
    },
    sectionLabel: { fontSize: 12, fontFamily: 'Mona', color: MUTED, letterSpacing: 1.2 },
    sectionSub: { fontSize: 12, fontFamily: 'Mona', color: FAINT },

    /* 랩 차트 */
    lane: { gap: 9, paddingVertical: 12 },
    laneDivider: { borderTopWidth: 1, borderTopColor: LINE },
    laneHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 },
    laneName: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: INK },
    laneLap: { fontSize: 12, fontFamily: 'Mona', color: MUTED },
    cells: { flexDirection: 'row', alignItems: 'stretch', height: 20, gap: 2 },
    weekGap: { width: 4 },
    cell: { flex: 1, borderRadius: 2, backgroundColor: GROOVE },
    cellOn: { backgroundColor: ACCENT },
    cellToday: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: ACCENT },
    laneMeta: { fontSize: 12, fontFamily: 'Mona', color: MUTED, letterSpacing: 0.4 },
    streak: { color: ACCENT },

    /* 히트맵 */
    monthRow: { height: 15, marginBottom: 4 },
    monthLabel: { position: 'absolute', fontSize: 12, fontFamily: 'Mona', color: FAINT },
    heatRow: { flexDirection: 'row', gap: 6, alignItems: 'flex-end' },
    dowCol: { gap: 3 },
    dowTick: { width: 16, height: 12, fontSize: 10, lineHeight: 12, fontFamily: 'Mona', color: FAINT },
    heatGrid: { flexDirection: 'row', gap: 3 },
    heatCol: { gap: 3 },
    heatCell: { width: 12, height: 12, borderRadius: 2 },
    lv0: { backgroundColor: GROOVE },
    lv1: { backgroundColor: 'rgba(255, 48, 72, 0.30)' },
    lv2: { backgroundColor: 'rgba(255, 48, 72, 0.55)' },
    lv3: { backgroundColor: 'rgba(255, 48, 72, 0.78)' },
    lv4: { backgroundColor: ACCENT },

    legend: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12 },
    legendText: { fontSize: 12, fontFamily: 'Mona', color: FAINT },
    legendCell: { width: 12, height: 12, borderRadius: 2 },

    dowChart: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 20 },
    dowItem: { flex: 1, alignItems: 'center', gap: 5 },
    dowPct: { fontSize: 12, fontFamily: 'Mona', color: FAINT },
    dowBar: { alignSelf: 'stretch', backgroundColor: ACCENT, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
    dowBarLow: { backgroundColor: 'rgba(255, 48, 72, 0.35)' },
    dowName: { fontSize: 12, fontFamily: 'Mona', color: MUTED },

    /* 필름 스트립 */
    filmWrap: { gap: 14 },
    filmHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 4 },
    deck: { position: 'relative', paddingVertical: 6 },

    bubbleWrap: { marginTop: 4 },
    bubble: {
        borderRadius: 20,
        paddingVertical: 13,
        paddingHorizontal: 15,
        gap: 8,
        backgroundColor: 'rgba(255, 254, 250, 0.23)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.80)',
    },
    bubbleHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    bubbleLabel: { fontSize: 12, fontFamily: 'Mona', color: ACCENT, letterSpacing: 0.72 },
    bubbleText: { fontSize: 12, fontFamily: 'Mona', color: '#3D4A68', lineHeight: 18 },
    tail: {
        width: 14,
        height: 14,
        marginTop: -7,
        backgroundColor: 'rgba(255, 254, 250, 0.62)',
        borderRightWidth: 1.5,
        borderBottomWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.80)',
    },

    track: { height: 44, justifyContent: 'center', marginTop: 10 },
    trackLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: GROOVE,
    },
    finish: { position: 'absolute', right: 0 },
    car: { position: 'absolute', left: 0 },
    page: { alignItems: 'center', justifyContent: 'center' },
    polaroid: {
        backgroundColor: 'rgba(255, 255, 255, 0.86)',
        borderRadius: 6,
        padding: 11,
        paddingBottom: 14,
        gap: 11,
        shadowColor: '#13285F',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.20,
        shadowRadius: 26,
        elevation: 6,
    },
    polaroidShot: { aspectRatio: 1, borderRadius: 2, overflow: 'hidden', backgroundColor: GROOVE },
    polaroidCaption: { gap: 4, paddingHorizontal: 2 },
    shotImg: { width: '100%', height: '100%' },
    frameDate: { fontSize: 12, fontFamily: 'Mona', color: INK },
    frameTime: { color: FAINT },
    frameGoal: { fontSize: 12, fontFamily: 'Mona', color: MUTED },
    frameNote: { fontSize: 12, fontFamily: 'Mona', color: FAINT, lineHeight: 18 },
    filmHint: { fontSize: 12, fontFamily: 'Mona', color: FAINT, textAlign: 'center', letterSpacing: 0.6 },

    /* 목표 칩 */
    chipScroll: { marginHorizontal: -18, marginBottom: 14 },
    chipRow: { gap: 7, paddingHorizontal: 18 },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        maxWidth: 220,
        paddingHorizontal: 13,
        height: 34,
        borderRadius: 17,
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.76)',
    },
    chipOn: { backgroundColor: ACCENT, borderColor: ACCENT },
    chipText: { flexShrink: 1, fontSize: 12, fontFamily: 'Mona', color: MUTED },
    chipTextOn: { color: '#FCFCFA' },
    chipCount: { fontSize: 12, fontFamily: 'Mona', color: FAINT },
    chipCountOn: { color: 'rgba(255, 255, 255, 0.75)' },

    /* 타임라인 */
    tlRow: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 48 },
    tlDate: { width: 46, fontSize: 12, fontFamily: 'Mona', color: FAINT, paddingTop: 6, textAlign: 'right' },
    tlDateToday: { color: ACCENT },
    tlRail: { width: 34, alignItems: 'center', paddingTop: 4 },
    railLine: {
        position: 'absolute',
        top: 0,
        bottom: -4,
        width: 2,
        backgroundColor: GROOVE,
    },
    railLineOn: { backgroundColor: 'rgba(255, 48, 72, 0.45)' },
    railLineEnd: { bottom: 12 },
    nodeDone: {
        width: 20, height: 20, borderRadius: 10, backgroundColor: ACCENT,
        alignItems: 'center', justifyContent: 'center',
    },
    nodeMissed: {
        width: 16, height: 16, borderRadius: 8, marginTop: 2,
        borderWidth: 1.5, borderColor: 'rgba(255, 48, 72, 0.32)',
        backgroundColor: 'rgba(255, 254, 250, 0.5)',
    },
    nodeToday: {
        width: 20, height: 20, borderRadius: 10,
        borderWidth: 2.5, borderColor: ACCENT,
        backgroundColor: 'rgba(255, 254, 250, 0.7)',
    },
    nodeFuture: {
        width: 10, height: 10, borderRadius: 5, marginTop: 5,
        backgroundColor: 'rgba(120, 104, 78, 0.18)',
    },
    tlBody: { flex: 1, paddingTop: 4, paddingBottom: 10, gap: 5 },
    tlHeadRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
    tlTitle: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: INK },
    tlTime: { fontSize: 12, fontFamily: 'Mona', color: FAINT },
    tlMissed: { fontSize: 12, fontFamily: 'Mona', color: 'rgba(255, 48, 72, 0.55)' },
    tlStreak: { fontSize: 12, fontFamily: 'Mona', color: ACCENT },
    tlShots: { flexDirection: 'row', gap: 5, flexWrap: 'wrap' },
    tlShot: { width: 44, height: 44, borderRadius: 8, backgroundColor: GROOVE },
    tlDetail: { gap: 8, marginTop: 4, paddingTop: 8, borderTopWidth: 1, borderTopColor: LINE },
    tlDetailRow: { flexDirection: 'row', gap: 10 },
    tlDetailTime: { width: 40, fontSize: 12, fontFamily: 'Mona', color: FAINT },
    tlDetailTitle: { fontSize: 12, fontFamily: 'Mona', color: INK_2 },
    tlDetailNote: { fontSize: 12, fontFamily: 'Mona', color: FAINT, lineHeight: 18 },

    tlAiPeek: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
    tlAiPeekText: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: INK_2 },
    tlAiPeekMore: { fontSize: 12, fontFamily: 'Mona', color: ACCENT },
    tlAiCard: {
        marginTop: 4,
        borderRadius: 14,
        paddingVertical: 9,
        paddingHorizontal: 11,
        gap: 5,
        backgroundColor: 'rgba(255, 255, 255, 0.24)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.74)',
    },
    tlAiHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    tlAiLabel: { fontSize: 12, fontFamily: 'Mona', color: ACCENT, letterSpacing: 0.72 },
    tlAiText: { fontSize: 12, fontFamily: 'Mona', color: '#3D4A68', lineHeight: 18 },

    monthDivider: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, marginBottom: 8, marginLeft: 52 },
    monthDividerText: { fontSize: 12, fontFamily: 'Mona', color: MUTED, letterSpacing: 0.72 },
    monthDividerLine: { flex: 1, height: 1, backgroundColor: LINE },

    tlCap: { flexDirection: 'row', alignItems: 'center', height: 34 },
    tlCapRail: { position: 'absolute', left: 62, top: 17, bottom: -6, width: 2, backgroundColor: GROOVE },
    tlCapRailTop: { position: 'absolute', left: 62, top: -6, height: 23, width: 2, backgroundColor: GROOVE },
    capNode: {
        marginLeft: 52, width: 24, height: 24, borderRadius: 12, backgroundColor: ACCENT,
        alignItems: 'center', justifyContent: 'center',
    },
    capNodeInk: {
        marginLeft: 52, width: 24, height: 24, borderRadius: 12, backgroundColor: INK,
        alignItems: 'center', justifyContent: 'center',
    },
    capLabel: { marginLeft: 12, fontSize: 12, fontFamily: 'Mona', color: MUTED, letterSpacing: 0.96 },

    /* 빈 상태 */
    empty: { alignItems: 'center', gap: 10, paddingVertical: 44 },
    emptyText: { fontSize: 12, fontFamily: 'Mona', color: INK_2 },
    emptySub: { fontSize: 12, fontFamily: 'Mona', color: FAINT },
});
