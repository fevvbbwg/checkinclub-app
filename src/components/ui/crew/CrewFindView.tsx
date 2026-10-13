import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    FadeOutUp,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import crewService from '@services/CrewService';
import { resolveImageUrl } from '@utils/image';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Segment from '@components/v4/Segment';
import Progress from '@components/v4/Progress';
import Aura from '@components/v4/Aura';
import { R4, S4, Spring, T, V4 } from '@/constants/v4';
import Glass from '@components/v4/Glass';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const DONE_ST = ['COMPLETED', 'VERIFIED', 'APPROVED'];

const STATUS: Record<string, { label: string; tone: 'red' | 'soft' | 'off' }> = {
    RECRUITING: { label: '모집중', tone: 'soft' },
    IN_PROGRESS: { label: '활동중', tone: 'red' },
    COMPLETED: { label: '종료', tone: 'off' },
};

const BANNERS: { icon: IconName; title: string; sub: string; create?: boolean }[] = [
    { icon: 'flame', title: '함께 달리면 더 멀리', sub: '크루와 매일 체크인하고 동기부여 받아요' },
    { icon: 'trophy', title: '이번 주 인기 크루', sub: '활발하게 달리는 팀을 만나보세요' },
    { icon: 'people', title: '새 동료 모집 중', sub: '관심사가 맞는 사람을 찾아봐요' },
    { icon: 'add-circle', title: '나만의 크루 만들기', sub: '직접 크루를 만들고 리더가 되어보세요', create: true },
];

const MY_STATUS: { label: string; value: string | null }[] = [
    { label: '전체', value: null },
    { label: '활동중', value: 'IN_PROGRESS' },
    { label: '대기중', value: 'RECRUITING' },
    { label: '종료', value: 'COMPLETED' },
];

const TABS: { key: 'recommend' | 'find' | 'my'; label: string }[] = [
    { key: 'recommend', label: '추천' },
    { key: 'find', label: '둘러보기' },
    { key: 'my', label: '내 크루' },
];

const rise = (i: number) => FadeInDown.delay(60 + i * 60).springify().damping(18).stiffness(170);

function fmtDate(s?: string) {
    if (!s) return '';
    return s.slice(5, 10).replace('-', '.');
}

/** 넘어가는 점. 현재 칸만 길쭉해지고, 길이가 스프링으로 늘었다 줄어든다 */
function Dot({ on }: { on: boolean }) {
    const w = useSharedValue(on ? 18 : 6);
    useEffect(() => {
        w.value = withSpring(on ? 18 : 6, Spring.bouncy);
    }, [on, w]);
    const style = useAnimatedStyle(() => ({ width: w.value }));
    return <Animated.View style={[styles.dot, on && styles.dotOn, style]} />;
}

/** 머리 배너. 빨간 빛 위에서 문구만 바뀌고, 바뀔 때 아래에서 올라온다 */
function Banner({ onCreate, onExplore }: { onCreate: () => void; onExplore: () => void }) {
    const [idx, setIdx] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setIdx((p) => (p + 1) % BANNERS.length), 3800);
        return () => clearInterval(t);
    }, []);
    const b = BANNERS[idx];

    return (
        <Press scale={0.98} onPress={b.create ? onCreate : onExplore} style={[styles.banner, S4.red]}>
            <Aura height={220} strength={2.2} fade={null} />
            <Animated.View key={idx} entering={FadeInDown.springify().damping(18)} exiting={FadeOutUp.duration(160)} style={styles.bannerBody}>
                <View style={styles.flex}>
                    <Text style={styles.bannerTitle}>{b.title}</Text>
                    <Text style={styles.bannerSub}>{b.sub}</Text>
                </View>
                <View style={styles.bannerIcon}>
                    <Ionicons name={b.icon} size={26} color={V4.red} />
                </View>
            </Animated.View>
            <View style={styles.bannerFoot}>
                <View style={styles.dots}>
                    {BANNERS.map((_, i) => <Dot key={i} on={i === idx} />)}
                </View>
                <View style={styles.bannerCta}>
                    <Text style={styles.bannerCtaText}>{b.create ? '크루 만들기' : '둘러보기'}</Text>
                    <Ionicons name="arrow-forward" size={14} color={V4.red} />
                </View>
            </View>
        </Press>
    );
}

function ActivityPreview({ items }: { items: any[] }) {
    if (!items || items.length === 0) return null;
    return (
        <View>
            <Text style={styles.section}>크루 소식</Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.hScroll}
                style={styles.hScrollWrap}
            >
                {items.map((a, i) => {
                    const done = DONE_ST.includes(a?.status);
                    const name = a?.nickname || a?.username || '멤버';
                    return (
                        <Animated.View key={i} entering={rise(i)} style={styles.act}>
                            <View style={styles.actTop}>
                                <View style={styles.avatar}>
                                    <Text style={styles.avatarText}>{name.slice(0, 1)}</Text>
                                </View>
                                <Text style={styles.actName} numberOfLines={1}>{name}</Text>
                                {done && <Ionicons name="checkmark-circle" size={18} color={V4.red} />}
                            </View>
                            <Text style={styles.actTitle} numberOfLines={2}>{a?.actionTitle || '체크인'}</Text>
                            <View style={styles.actFoot}>
                                <Text style={styles.actMeta} numberOfLines={1}>{a?.goalTitle || ''}</Text>
                                <Text style={styles.actDate}>{fmtDate(a?.checkinDate)}</Text>
                            </View>
                        </Animated.View>
                    );
                })}
            </ScrollView>
        </View>
    );
}

function StatusChip({ status }: { status?: string }) {
    const m = STATUS[status ?? 'RECRUITING'] ?? STATUS.RECRUITING;
    return (
        <View style={[styles.status, m.tone === 'red' && styles.statusRed, m.tone === 'off' && styles.statusOff]}>
            {m.tone === 'red' && <View style={styles.liveDot} />}
            <Text style={[styles.statusText, m.tone === 'red' && styles.statusTextRed, m.tone === 'off' && styles.statusTextOff]}>
                {m.label}
            </Text>
        </View>
    );
}

function CrewCard({ crew, joined, index, onPress }: any) {
    const max = crew.maxMembers || 1;
    const fill = Math.max(0, Math.min(100, Math.round((crew.currentMembersCount / max) * 100)));
    const tags = [crew.trackTheme, crew.crewType].filter(Boolean);

    return (
        <Animated.View entering={rise(index)}>
            <Card onPress={() => onPress(crew.crewId)}>
                <View style={styles.cardHead}>
                    {crew.coverImageUrl ? (
                        <Image source={{ uri: resolveImageUrl(crew.coverImageUrl) }} style={styles.cover} />
                    ) : (
                        <View style={[styles.cover, styles.coverEmpty]}>
                            <Text style={styles.coverText}>{String(crew.crewName ?? '?').slice(0, 1)}</Text>
                        </View>
                    )}
                    <View style={styles.flex}>
                        <Text style={styles.crewName} numberOfLines={1}>{crew.crewName}</Text>
                        {tags.length > 0 && (
                            <Text style={styles.tags} numberOfLines={1}>{tags.map((t: string) => `#${t}`).join('  ')}</Text>
                        )}
                    </View>
                    <StatusChip status={crew.status} />
                </View>

                <View style={styles.memberRow}>
                    <Ionicons name="people-outline" size={15} color={V4.ink3} />
                    <Text style={styles.memberText}>
                        <Text style={styles.memberNow}>{crew.currentMembersCount}</Text> / {crew.maxMembers}명
                    </Text>
                    <View style={styles.flex} />
                    <Text style={styles.action}>{joined ? '관리하기' : '미리보기'}</Text>
                    <Ionicons name="chevron-forward" size={14} color={V4.ink3} />
                </View>
                <Progress percent={fill} height={6} delay={120 + index * 70} style={styles.bar} />
            </Card>
        </Animated.View>
    );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
    return (
        <Press scale={0.92} haptic="select" onPress={onPress} style={[styles.chip, active && styles.chipOn]}>
            <Text style={[styles.chipText, active && styles.chipTextOn]}>{label}</Text>
        </Press>
    );
}

export default function CrewFindView(props: any) {
    const {
        allCrews, myCrews, myJoinedCrews,
        searchKeyword, setSearchKeyword,
        allCategories, findCategory, setFindCategory,
        handleCrewPress, handleCreateCrew,
        inviteCode, setInviteCode, handleJoinByInvite,
    } = props;

    const [view, setView] = useState<'recommend' | 'find' | 'my'>('recommend');
    const [myStatus, setMyStatus] = useState<string | null>(null);
    const [acts, setActs] = useState<any[]>([]);

    const joinedIds = new Set((myJoinedCrews ?? []).map((c: any) => c.crewId));

    const previewCrews = ((myJoinedCrews?.length ? myJoinedCrews : allCrews) ?? []) as any[];
    const idsKey = previewCrews.slice(0, 3).map((c) => c.crewId).join(',');

    useEffect(() => {
        let alive = true;
        (async () => {
            const ids = previewCrews.slice(0, 3).map((c) => c.crewId);
            if (ids.length === 0) { setActs([]); return; }
            try {
                const feeds = await Promise.all(ids.map((id) => crewService.getCrewFeed(id).catch(() => [])));
                const merged = (feeds.flat() as any[]).filter(Boolean);
                merged.sort((a, b) =>
                    String(b?.checkinTime ?? b?.checkinDate ?? '').localeCompare(String(a?.checkinTime ?? a?.checkinDate ?? '')));
                if (alive) setActs(merged.slice(0, 8));
            } catch {
                if (alive) setActs([]);
            }
        })();
        return () => { alive = false; };
    }, [idsKey]);

    const recommend = [...((allCrews ?? []) as any[])]
        .filter((c) => !joinedIds.has(c.crewId))
        .sort((a, b) => (a.status === 'RECRUITING' ? -1 : 0) - (b.status === 'RECRUITING' ? -1 : 0));

    const myList = ((myCrews ?? []) as any[]).filter((c) => !myStatus || c.status === myStatus);

    const list = view === 'my' ? myList : view === 'find' ? (allCrews ?? []) : recommend;

    return (
        <Screen
            aura
            title="크루"
            subtitle="같이 달리면 더 멀리 갈 수 있어요."
            right={
                <Press onPress={handleCreateCrew} scale={0.88} haptic="medium" style={S4.red}>
                    <Glass tint={V4.red} interactive radius={R4.full} style={styles.createBtn}>
                        <Ionicons name="add" size={22} color={V4.onRed} />
                    </Glass>
                </Press>
            }
        >
            <Animated.View entering={rise(0)}>
                <Segment
                    tabs={TABS.map((t) => t.label)}
                    active={TABS.findIndex((t) => t.key === view)}
                    onChange={(i) => setView(TABS[i].key)}
                />
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <Banner onCreate={handleCreateCrew} onExplore={() => setView('find')} />
            </Animated.View>

            <Animated.View key={view} entering={FadeIn.duration(220)} style={styles.pane}>
                {view === 'recommend' && <ActivityPreview items={acts} />}

                {view === 'find' && (
                    <>
                        <View style={styles.search}>
                            <Ionicons name="search" size={18} color={V4.ink3} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="크루 이름 또는 태그로 검색"
                                placeholderTextColor={V4.ink4}
                                value={searchKeyword}
                                onChangeText={setSearchKeyword}
                            />
                        </View>

                        <View style={styles.invite}>
                            <Ionicons name="key-outline" size={18} color={V4.ink3} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="초대코드로 바로 가입"
                                placeholderTextColor={V4.ink4}
                                value={inviteCode}
                                onChangeText={setInviteCode}
                                autoCapitalize="characters"
                            />
                            <Press onPress={handleJoinByInvite} scale={0.92} haptic="medium" style={styles.inviteBtn}>
                                <Text style={styles.inviteBtnText}>가입</Text>
                            </Press>
                        </View>

                        {allCategories?.length > 0 && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.chipRow}
                                style={styles.hScrollWrap}
                            >
                                <Chip label="전체" active={!findCategory} onPress={() => setFindCategory('')} />
                                {allCategories.map((cat: string) => (
                                    <Chip key={cat} label={cat} active={findCategory === cat} onPress={() => setFindCategory(cat)} />
                                ))}
                            </ScrollView>
                        )}
                    </>
                )}

                {view === 'my' && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipRow}
                        style={styles.hScrollWrap}
                    >
                        {MY_STATUS.map((s) => (
                            <Chip key={s.label} label={s.label} active={myStatus === s.value} onPress={() => setMyStatus(s.value)} />
                        ))}
                    </ScrollView>
                )}

                <View style={styles.sectionRow}>
                    <Text style={styles.section}>
                        {view === 'recommend' ? '추천 크루' : view === 'find' ? '전체 크루' : '내 크루'}
                    </Text>
                    <Text style={styles.count}>{list.length}</Text>
                </View>

                {list.length === 0 ? (
                    <Card style={styles.empty}>
                        <Ionicons name="people-outline" size={30} color={V4.ink4} />
                        <Text style={styles.emptyText}>
                            {view === 'my' ? '참여 중인 크루가 없어요.' : '아직 크루가 없어요.'}
                        </Text>
                    </Card>
                ) : (
                    list.map((crew: any, i: number) => (
                        <CrewCard
                            key={crew.crewId}
                            crew={crew}
                            index={i}
                            joined={joinedIds.has(crew.crewId)}
                            onPress={handleCrewPress}
                        />
                    ))
                )}
            </Animated.View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    pane: { gap: 12 },

    createBtn: {
        width: 40, height: 40,
        alignItems: 'center', justifyContent: 'center',
    },

    banner: {
        borderRadius: R4.card, overflow: 'hidden',
        backgroundColor: V4.red, padding: 20, minHeight: 148,
    },
    bannerBody: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
    bannerTitle: { ...T.h, fontSize: 21, lineHeight: 27, color: V4.onRed },
    bannerSub: { ...T.small, color: 'rgba(255,255,255,0.86)', marginTop: 6 },
    bannerIcon: {
        width: 48, height: 48, borderRadius: 24, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    bannerFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 },
    dots: { flexDirection: 'row', gap: 5 },
    dot: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
    dotOn: { backgroundColor: V4.bg },
    bannerCta: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.bg, borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 8,
    },
    bannerCtaText: { ...T.caption, color: V4.red },

    sectionRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 10 },
    section: { ...T.h, color: V4.ink, marginBottom: 2 },
    count: { ...T.bodyB, color: V4.ink3 },

    hScrollWrap: { marginHorizontal: -20 },
    hScroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4, gap: 10 },
    act: { width: 196, backgroundColor: V4.surface, borderRadius: R4.md, padding: 14, gap: 8 },
    actTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    avatar: {
        width: 28, height: 28, borderRadius: 14, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    avatarText: { ...T.caption, color: V4.ink2 },
    actName: { flex: 1, ...T.bodyB, fontSize: 14, color: V4.ink },
    actTitle: { ...T.small, color: V4.ink2, minHeight: 36 },
    actFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    actMeta: { flex: 1, ...T.caption, color: V4.ink3 },
    actDate: { ...T.caption, color: V4.red, marginLeft: 6 },

    search: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 16, height: 50,
    },
    searchInput: { flex: 1, ...T.body, color: V4.ink, padding: 0 },
    invite: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingLeft: 16, paddingRight: 6, height: 50,
    },
    inviteBtn: { backgroundColor: V4.red, borderRadius: R4.full, paddingHorizontal: 18, paddingVertical: 10 },
    inviteBtnText: { ...T.caption, color: V4.onRed },

    chipRow: { paddingHorizontal: 20, gap: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: R4.full, backgroundColor: V4.surface },
    chipOn: { backgroundColor: V4.ink },
    chipText: { ...T.small, color: V4.ink2 },
    chipTextOn: { color: V4.bg },

    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    cover: { width: 48, height: 48, borderRadius: 16, backgroundColor: V4.surface },
    coverEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: V4.redSoft },
    coverText: { ...T.h, color: V4.red },
    crewName: { ...T.bodyB, fontSize: 16, color: V4.ink },
    tags: { ...T.small, color: V4.ink3, marginTop: 2 },

    status: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: V4.redSoft,
    },
    statusRed: { backgroundColor: V4.red },
    statusOff: { backgroundColor: V4.surface },
    liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: V4.bg },
    statusText: { ...T.caption, fontSize: 11, color: V4.red },
    statusTextRed: { color: V4.onRed },
    statusTextOff: { color: V4.ink3 },

    memberRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 },
    memberText: { ...T.small, color: V4.ink3 },
    memberNow: { fontFamily: 'Pretendard-SemiBold', color: V4.ink },
    action: { ...T.caption, color: V4.ink2 },
    bar: { marginTop: 10 },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 32 },
    emptyText: { ...T.body, color: V4.ink3 },
});
