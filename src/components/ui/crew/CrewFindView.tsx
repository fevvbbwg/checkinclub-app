import React, { useEffect, useState } from 'react';
import {
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import PixelIcon from '@components/pixel/PixelIcon';
import crewService from '@services/CrewService';
import { resolveImageUrl } from '@utils/image';

const HC = {
    red: '#FF3048',
    text: '#151A2D',
    sub: '#6F7588',
    faint: '#9A8BB5',
    purple: '#7E54C9',
    card: 'rgba(255,255,255,0.86)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const DONE_ST = ['COMPLETED', 'VERIFIED', 'APPROVED'];

const STATUS: Record<string, { label: string; color: string; bg: string }> = {
    RECRUITING: { label: '모집중', color: '#27905E', bg: '#DCF6EA' },
    IN_PROGRESS: { label: '활동중', color: '#FF3048', bg: '#FFE3EC' },
    COMPLETED: { label: '종료', color: '#8073A0', bg: '#EFEAF4' },
};

const softShadow = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 3,
};

const BANNERS = [
    { bg: '#FFE3EC', fg: '#FF3048', icon: 'fire', title: '함께 달리면 더 멀리', sub: '크루와 매일 체크인하고 동기부여 받아요' },
    { bg: '#ECE4FF', fg: '#7E54C9', icon: 'trophy', title: '이번 주 인기 크루', sub: '활발하게 달리는 크루를 만나보세요' },
    { bg: '#DCF6EA', fg: '#27905E', icon: 'people', title: '새 동료 모집 중', sub: '관심사가 맞는 레이서를 찾아봐요' },
    { bg: '#FFF0DA', fg: '#E08A1E', icon: 'flag', title: '나만의 크루 만들기', sub: '직접 크루를 만들고 리더가 되어보세요' },
];

const MY_STATUS: { label: string; value: string | null }[] = [
    { label: '전체', value: null },
    { label: '활동중', value: 'IN_PROGRESS' },
    { label: '대기중', value: 'RECRUITING' },
    { label: '종료', value: 'COMPLETED' },
];

function statusMeta(status?: string) {
    return STATUS[status ?? 'RECRUITING'] ?? STATUS.RECRUITING;
}

function fmtDate(s?: string) {
    if (!s) return '';
    return s.slice(5, 10).replace('-', '.');
}

function BannerCarousel({ onCreate, onExplore }: { onCreate: () => void; onExplore: () => void }) {
    const [idx, setIdx] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setIdx((p) => (p + 1) % BANNERS.length), 3500);
        return () => clearInterval(t);
    }, []);
    const b = BANNERS[idx];
    const isCreate = idx === BANNERS.length - 1;

    return (
        <TouchableOpacity activeOpacity={0.92} onPress={isCreate ? onCreate : onExplore}>
            <Animated.View key={idx} entering={FadeIn.duration(450)} style={[styles.banner, { backgroundColor: b.bg }, softShadow]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.bannerTitle, { color: b.fg }]}>{b.title}</Text>
                    <Text style={styles.bannerSub}>{b.sub}</Text>
                    <View style={[styles.bannerCta, { backgroundColor: b.fg }]}>
                        <Text style={styles.bannerCtaText}>{isCreate ? '크루 만들기' : '둘러보기'}</Text>
                        <PixelIcon name="play" size={9} tint="#fff" />
                    </View>
                </View>
                <View style={styles.bannerIcon}><PixelIcon name={b.icon} size={48} /></View>
                <View style={styles.bannerDots}>
                    {BANNERS.map((_, i) => (
                        <View key={i} style={[styles.dot, i === idx && { backgroundColor: b.fg, width: 16 }]} />
                    ))}
                </View>
            </Animated.View>
        </TouchableOpacity>
    );
}

function ActivityPreview({ items }: { items: any[] }) {
    if (!items || items.length === 0) return null;
    return (
        <View style={{ marginBottom: 6 }}>
            <Text style={styles.sectionLabel}>크루 활동 미리보기</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 14, paddingRight: 8 }}>
                {items.map((a, i) => {
                    const done = DONE_ST.includes(a?.status);
                    return (
                        <View key={i} style={[styles.actCard, softShadow]}>
                            <View style={styles.actTop}>
                                <View style={[styles.actDisc, { backgroundColor: done ? '#DCF6EA' : '#FFE3EC' }]}>
                                    <PixelIcon name={done ? 'check' : 'fire'} size={13} />
                                </View>
                                <Text style={styles.actName} numberOfLines={1}>{a?.nickname || a?.username || '레이서'}</Text>
                            </View>
                            <Text style={styles.actTitle} numberOfLines={2}>{a?.actionTitle || '체크인'}</Text>
                            <View style={styles.actFoot}>
                                <Text style={styles.actMeta} numberOfLines={1}>{a?.goalTitle || ''}</Text>
                                <Text style={styles.actDate}>{fmtDate(a?.checkinDate)}</Text>
                            </View>
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
}

function CrewCard({ crew, joined, featured, onPress }: any) {
    const meta = statusMeta(crew.status);
    const max = crew.maxMembers || 1;
    const fill = Math.max(0, Math.min(100, Math.round((crew.currentMembersCount / max) * 100)));

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => onPress(crew.crewId)}
            style={[styles.card, softShadow, featured && styles.cardFeatured]}
        >
            <View style={styles.cardHead}>
                {crew.coverImageUrl ? (
                    <Image source={{ uri: resolveImageUrl(crew.coverImageUrl) }} style={[styles.crewDisc, featured && styles.crewDiscLg]} />
                ) : (
                    <View style={[styles.crewDisc, featured && styles.crewDiscLg]}>
                        <PixelIcon name="trophy" size={featured ? 30 : 24} />
                    </View>
                )}
                <View style={{ flex: 1 }}>
                    <Text style={[styles.crewName, featured && styles.crewNameLg]} numberOfLines={1}>{crew.crewName}</Text>
                    <View style={styles.tagRow}>
                        {crew.trackTheme ? <Text style={styles.tag}>#{crew.trackTheme}</Text> : null}
                        {crew.crewType ? <Text style={styles.tag}>#{crew.crewType}</Text> : null}
                    </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: meta.bg }]}>
                    <Text style={[styles.statusText, { color: meta.color }]}>{meta.label}</Text>
                </View>
            </View>

            <View style={styles.metaRow}>
                <PixelIcon name="people" size={14} />
                <Text style={styles.metaText}>{crew.currentMembersCount} / {crew.maxMembers}명</Text>
            </View>

            <View style={styles.barRow}>
                <View style={styles.barTrack}><View style={[styles.barFill, { width: `${fill}%` }]} /></View>
                <Text style={styles.barPct}>{fill}%</Text>
            </View>

            <View style={styles.cardFoot}>
                <Text style={styles.footLabel}>정원 채움률</Text>
                <View style={styles.actionBtn}>
                    <Text style={styles.actionText}>{joined ? '관리하기' : '미리보기'}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
    return (
        <TouchableOpacity style={[styles.chip, active && styles.chipOn]} onPress={onPress} activeOpacity={0.8}>
            <Text style={[styles.chipText, active && styles.chipTextOn]}>{label}</Text>
        </TouchableOpacity>
    );
}

const TABS: { key: 'recommend' | 'find' | 'my'; label: string }[] = [
    { key: 'recommend', label: '추천' },
    { key: 'find', label: '둘러보기' },
    { key: 'my', label: '내 크루' },
];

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
        <SafeAreaView style={{ flex: 1 }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                <View style={styles.header}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.bigTitle}>Explore</Text>
                        <Text style={styles.bigSub}>함께 달릴 크루를 찾고, 활동을 둘러보세요</Text>
                    </View>
                    <TouchableOpacity style={styles.createBtn} onPress={handleCreateCrew} activeOpacity={0.85}>
                        <PixelIcon name="plus" size={12} tint="#fff" />
                        <Text style={styles.createText}>만들기</Text>
                    </TouchableOpacity>
                </View>

                <BannerCarousel onCreate={handleCreateCrew} onExplore={() => setView('find')} />

                <View style={styles.tabs}>
                    {TABS.map((t) => {
                        const on = view === t.key;
                        return (
                            <TouchableOpacity key={t.key} style={[styles.tab, on && styles.tabOn]} onPress={() => setView(t.key)} activeOpacity={0.85}>
                                <Text style={[styles.tabText, on && styles.tabTextOn]}>{t.label}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {view === 'recommend' && <ActivityPreview items={acts} />}

                {view === 'find' && (
                    <>
                        <View style={[styles.search, softShadow]}>
                            <PixelIcon name="people" size={16} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="크루 이름 또는 태그로 검색"
                                placeholderTextColor={HC.faint}
                                value={searchKeyword}
                                onChangeText={setSearchKeyword}
                            />
                        </View>

                        <View style={[styles.inviteCard, softShadow]}>
                            <View style={styles.inviteDisc}><PixelIcon name="key" size={18} /></View>
                            <TextInput
                                style={styles.inviteInput}
                                placeholder="초대코드로 바로 가입"
                                placeholderTextColor={HC.faint}
                                value={inviteCode}
                                onChangeText={setInviteCode}
                                autoCapitalize="characters"
                            />
                            <TouchableOpacity style={styles.inviteBtn} onPress={handleJoinByInvite} activeOpacity={0.85}>
                                <Text style={styles.inviteBtnText}>가입</Text>
                            </TouchableOpacity>
                        </View>

                        {allCategories?.length > 0 && (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                                <Chip label="전체" active={!findCategory} onPress={() => setFindCategory('')} />
                                {allCategories.map((cat: string) => (
                                    <Chip key={cat} label={cat} active={findCategory === cat} onPress={() => setFindCategory(cat)} />
                                ))}
                            </ScrollView>
                        )}
                    </>
                )}

                {view === 'my' && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                        {MY_STATUS.map((s) => (
                            <Chip key={s.label} label={s.label} active={myStatus === s.value} onPress={() => setMyStatus(s.value)} />
                        ))}
                    </ScrollView>
                )}

                <Text style={styles.sectionLabel}>
                    {view === 'recommend' ? '추천 크루' : view === 'find' ? '전체 크루' : '내 크루'}
                </Text>

                {list.length === 0 ? (
                    <View style={[styles.card, softShadow, styles.empty]}>
                        <PixelIcon name="people" size={40} />
                        <Text style={styles.emptyText}>
                            {view === 'my' ? '참여 중인 크루가 없어요.' : '아직 크루가 없어요.'}
                        </Text>
                    </View>
                ) : (
                    list.map((crew: any, i: number) => (
                        <CrewCard
                            key={crew.crewId}
                            crew={crew}
                            featured={view !== 'my' && i === 0}
                            joined={joinedIds.has(crew.crewId)}
                            onPress={handleCrewPress}
                        />
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    scroll: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 150 },

    header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 },
    bigTitle: { fontSize: 34, fontFamily: 'Pretendard-Bold', color: HC.text, letterSpacing: -0.6 },
    bigSub: { fontSize: 13, fontFamily: 'Maru', color: HC.sub, marginTop: 4 },
    createBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: HC.red, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 9, marginTop: 4 },
    createText: { fontSize: 12, fontFamily: 'Maru', color: '#fff' },

    banner: { flexDirection: 'row', borderRadius: 22, padding: 18, paddingBottom: 26, marginBottom: 16, overflow: 'hidden', minHeight: 132 },
    bannerTitle: { fontSize: 19, fontFamily: 'Pretendard-Bold', letterSpacing: -0.3 },
    bannerSub: { fontSize: 12.5, fontFamily: 'Maru', color: HC.sub, marginTop: 6, lineHeight: 18 },
    bannerCta: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, marginTop: 12 },
    bannerCtaText: { fontSize: 12, fontFamily: 'Maru', color: '#fff' },
    bannerIcon: { position: 'absolute', right: 18, top: 22, opacity: 0.85 },
    bannerDots: { position: 'absolute', bottom: 12, left: 18, flexDirection: 'row', gap: 5 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.12)' },

    tabs: { flexDirection: 'row', gap: 6, backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: 14, padding: 5, marginBottom: 16 },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10 },
    tabOn: { backgroundColor: '#fff' },
    tabText: { fontSize: 13, fontFamily: 'Maru', color: HC.faint },
    tabTextOn: { color: HC.red },

    search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, paddingHorizontal: 14, height: 48, marginBottom: 12 },
    searchInput: { flex: 1, fontSize: 14, color: HC.text, fontFamily: 'Maru', padding: 0 },

    inviteCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, paddingLeft: 12, paddingRight: 8, height: 52, marginBottom: 14 },
    inviteDisc: { width: 30, height: 30, borderRadius: 9, backgroundColor: '#ECE4FF', alignItems: 'center', justifyContent: 'center' },
    inviteInput: { flex: 1, fontSize: 14, color: HC.text, fontFamily: 'Maru', padding: 0 },
    inviteBtn: { backgroundColor: HC.red, borderRadius: 11, paddingHorizontal: 16, paddingVertical: 9 },
    inviteBtnText: { fontSize: 13, fontFamily: 'Maru', color: '#fff' },

    chipRow: { gap: 8, paddingBottom: 14, paddingRight: 8 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: HC.cardBorder },
    chipOn: { backgroundColor: HC.red, borderColor: HC.red },
    chipText: { fontSize: 12, fontFamily: 'Maru', color: HC.sub },
    chipTextOn: { color: '#fff' },

    sectionLabel: { fontSize: 13, fontFamily: 'Maru', color: HC.sub, marginBottom: 10, marginLeft: 2 },

    actCard: { width: 196, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, padding: 13 },
    actTop: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 8 },
    actDisc: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    actName: { flex: 1, fontSize: 12.5, fontFamily: 'Maru', color: HC.text },
    actTitle: { fontSize: 13.5, fontFamily: 'Pretendard-SemiBold', color: HC.text, lineHeight: 19, minHeight: 38 },
    actFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
    actMeta: { flex: 1, fontSize: 11, fontFamily: 'Maru', color: HC.faint },
    actDate: { fontSize: 11, fontFamily: 'Maru', color: HC.purple, marginLeft: 6 },

    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 22, padding: 16, marginBottom: 12 },
    cardFeatured: { backgroundColor: 'rgba(255,255,255,0.92)', borderColor: '#FFD7E4' },
    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    crewDisc: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFF0DA', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    crewDiscLg: { width: 54, height: 54, borderRadius: 16 },
    crewName: { fontSize: 15, fontFamily: 'Maru', color: HC.text },
    crewNameLg: { fontSize: 17 },
    tagRow: { flexDirection: 'row', gap: 6, marginTop: 3 },
    tag: { fontSize: 11, fontFamily: 'Maru', color: HC.faint },
    statusBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    statusText: { fontSize: 11, fontFamily: 'Maru' },

    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
    metaText: { fontSize: 12, fontFamily: 'Maru', color: HC.sub },

    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
    barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#EFE7F5', overflow: 'hidden' },
    barFill: { height: 6, borderRadius: 3, backgroundColor: HC.red },
    barPct: { fontSize: 12, fontFamily: 'Maru', color: HC.red, width: 36, textAlign: 'right' },

    cardFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
    footLabel: { fontSize: 11, color: HC.faint, fontFamily: 'Maru' },
    actionBtn: { borderWidth: 1.5, borderColor: '#FFC0D0', backgroundColor: '#fff', borderRadius: 11, paddingHorizontal: 14, paddingVertical: 7 },
    actionText: { fontSize: 12, fontFamily: 'Maru', color: HC.red },

    empty: { alignItems: 'center', paddingVertical: 32 },
    emptyText: { fontSize: 13, color: HC.sub, fontFamily: 'Maru', marginTop: 12 },
});
