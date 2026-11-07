import type { CheckInFeedItem } from '@/types/goal';

const DONE_ST = ['COMPLETED', 'VERIFIED', 'APPROVED', 'SUCCESS'];
export const DOW_LABELS = ['월', '화', '수', '목', '금', '토', '일'];
const MIN_FOR_PATTERN = 5;

const DAY = 86400000;

export function ymdLocal(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function startOfDay(d: Date) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** 월요일 = 0 */
function dowIndex(d: Date) {
    return (d.getDay() + 6) % 7;
}

function dayOf(it: CheckInFeedItem) {
    return (it.checkinDate || it.checkinTime || '').slice(0, 10);
}

export function isDone(it: CheckInFeedItem) {
    return DONE_ST.includes(it.status) || (it.distanceEarned ?? 0) > 0;
}

/** 이번 주(월~일) 각 날짜에 체크인이 있었는지 */
export function weekDays(items: CheckInFeedItem[], now = new Date()) {
    const days = new Set(items.filter(isDone).map(dayOf));
    const monday = new Date(startOfDay(now).getTime() - dowIndex(now) * DAY);
    const todayKey = ymdLocal(now);
    return DOW_LABELS.map((label, i) => {
        const key = ymdLocal(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
        return { label, key, done: days.has(key), today: key === todayKey, future: key > todayKey };
    });
}

export interface Insights {
    total: number;
    activeDays30: number;
    rate30: number;
    thisWeek: number;
    lastWeek: number;
    streak: number;
    weeks: { label: string; count: number }[];
    byDow: number[];
    bestDow: number;
    line: string;
}

/** 숫자는 전부 규칙으로 계산하고, 문장도 그 숫자에서만 만든다 */
export function computeInsights(all: CheckInFeedItem[], now = new Date()): Insights {
    const items = all.filter(isDone);
    const today = startOfDay(now);
    const days = new Set(items.map(dayOf));
    const byDow = [0, 0, 0, 0, 0, 0, 0];
    const monday = new Date(today.getTime() - dowIndex(today) * DAY);
    const weekCounts = new Array(8).fill(0) as number[];

    items.forEach((it) => {
        const key = dayOf(it);
        const [y, m, d] = key.split('-').map(Number);
        if (!y || !m || !d) return;
        const date = new Date(y, m - 1, d);
        byDow[dowIndex(date)] += 1;
        const weeksAgo = Math.floor((monday.getTime() - startOfDay(new Date(y, m - 1, d - dowIndex(date))).getTime()) / (7 * DAY) + 0.01);
        if (weeksAgo >= 0 && weeksAgo < 8) weekCounts[7 - weeksAgo] += 1;
    });

    let activeDays30 = 0;
    for (let i = 0; i < 30; i++) {
        if (days.has(ymdLocal(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)))) activeDays30 += 1;
    }

    // 오늘 아직 안 했어도 연속은 어제까지로 살아 있다
    let streak = 0;
    let offset = days.has(ymdLocal(today)) ? 0 : 1;
    while (days.has(ymdLocal(new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset)))) {
        streak += 1;
        offset += 1;
    }

    const bestDow = byDow.indexOf(Math.max(...byDow));
    const worstDow = byDow.indexOf(Math.min(...byDow));
    const thisWeek = weekCounts[7];
    const lastWeek = weekCounts[6];

    let line: string;
    if (items.length < MIN_FOR_PATTERN) {
        line = `체크인이 ${MIN_FOR_PATTERN}번 쌓이면 어떤 요일에 잘 되는지 읽어 드릴게요. 지금 ${items.length}번이에요.`;
    } else if (byDow[bestDow] === byDow[worstDow]) {
        line = `요일을 가리지 않고 고르게 실천했어요. 최근 30일 중 ${activeDays30}일을 채웠어요.`;
    } else {
        const best = `${DOW_LABELS[bestDow]}요일에 ${byDow[bestDow]}번으로 가장 많이 체크인했어요.`;
        const worst = byDow[worstDow] === 0
            ? `${DOW_LABELS[worstDow]}요일은 아직 기록이 없어요.`
            : `${DOW_LABELS[worstDow]}요일은 ${byDow[worstDow]}번뿐이에요.`;
        line = `${best} ${worst} 이 요일엔 할 일을 줄여 보면 어떨까요?`;
    }

    const weeks = weekCounts.map((count, i) => {
        const start = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - (7 - i) * 7);
        return { label: `${start.getMonth() + 1}/${start.getDate()}`, count };
    });

    return {
        total: items.length,
        activeDays30,
        rate30: Math.round((activeDays30 / 30) * 100),
        thisWeek,
        lastWeek,
        streak,
        weeks,
        byDow,
        bestDow,
        line,
    };
}
