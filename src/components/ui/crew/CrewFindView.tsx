import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import PixelIcon from '@components/pixel/PixelIcon';

const HC = {
    red: '#FF3048',
    text: '#151A2D',
    sub: '#6F7588',
    faint: '#9A8BB5',
    card: 'rgba(255,255,255,0.86)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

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

const MY_STATUS: { label: string; value: string | null }[] = [
    { label: '전체', value: null },
    { label: '활동중', value: 'IN_PROGRESS' },
    { label: '대기중', value: 'RECRUITING' },
    { label: '종료', value: 'COMPLETED' },
];

function statusMeta(status?: string) {
    return STATUS[status ?? 'RECRUITING'] ?? STATUS.RECRUITING;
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
                <View style={[styles.crewDisc, featured && styles.crewDiscLg]}>
                    <PixelIcon name="trophy" size={featured ? 30 : 24} />
                </View>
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

export default function CrewFindView(props: any) {
    const {
        activeTab, setActiveTab,
        allCrews, myCrews, myJoinedCrews,
        searchKeyword, setSearchKeyword,
        allCategories, findCategory, setFindCategory,
        handleCrewPress, handleCreateCrew,
        inviteCode, setInviteCode, handleJoinByInvite,
    } = props;

    const [myStatus, setMyStatus] = useState<string | null>(null);

    const isFind = activeTab !== 'my';
    const list = isFind
        ? allCrews
        : (myCrews ?? []).filter((c: any) => !myStatus || c.status === myStatus);
    const featured = list[0];
    const rest = list.slice(1);
    const joinedIds = new Set((myJoinedCrews ?? []).map((c: any) => c.crewId));

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                <View style={styles.header}>
                    <Text style={styles.title}>{isFind ? '크루 찾기' : '내 크루'}</Text>
                    <View style={styles.headerRight}>
                        <PixelIcon name="chick" size={24} />
                        <TouchableOpacity style={styles.createBtn} onPress={handleCreateCrew} activeOpacity={0.85}>
                            <PixelIcon name="plus" size={12} tint="#fff" />
                            <Text style={styles.createText}>크루 만들기</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.tabs}>
                    <TouchableOpacity style={[styles.tab, isFind && styles.tabOn]} onPress={() => setActiveTab('find')} activeOpacity={0.8}>
                        <Text style={[styles.tabText, isFind && styles.tabTextOn]}>크루 찾기</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.tab, !isFind && styles.tabOn]} onPress={() => setActiveTab('my')} activeOpacity={0.8}>
                        <Text style={[styles.tabText, !isFind && styles.tabTextOn]}>내 크루</Text>
                    </TouchableOpacity>
                </View>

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

                {isFind && (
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
                )}

                {isFind && allCategories?.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                        <Chip label="전체" active={!findCategory} onPress={() => setFindCategory('')} />
                        {allCategories.map((cat: string) => (
                            <Chip key={cat} label={cat} active={findCategory === cat} onPress={() => setFindCategory(cat)} />
                        ))}
                    </ScrollView>
                )}

                {!isFind && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                        {MY_STATUS.map((s) => (
                            <Chip key={s.label} label={s.label} active={myStatus === s.value} onPress={() => setMyStatus(s.value)} />
                        ))}
                    </ScrollView>
                )}

                {list.length === 0 ? (
                    <View style={[styles.card, softShadow, styles.empty]}>
                        <PixelIcon name="people" size={40} />
                        <Text style={styles.emptyText}>{isFind ? '아직 크루가 없어요.' : '참여 중인 크루가 없어요.'}</Text>
                    </View>
                ) : (
                    <>
                        <Text style={styles.sectionLabel}>{isFind ? '인기 크루' : '내 크루'}</Text>
                        {featured && (
                            <CrewCard crew={featured} featured joined={joinedIds.has(featured.crewId)} onPress={handleCrewPress} />
                        )}

                        {rest.length > 0 && (
                            <>
                                <Text style={[styles.sectionLabel, { marginTop: 18 }]}>{isFind ? '추천 크루' : ' '}</Text>
                                {rest.map((crew: any) => (
                                    <CrewCard key={crew.crewId} crew={crew} joined={joinedIds.has(crew.crewId)} onPress={handleCrewPress} />
                                ))}
                            </>
                        )}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
    return (
        <TouchableOpacity style={[styles.chip, active && styles.chipOn]} onPress={onPress} activeOpacity={0.8}>
            <Text style={[styles.chipText, active && styles.chipTextOn]}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    scroll: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 150 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    title: { fontSize: 22, fontFamily: 'SUIT-Bold', color: HC.text, letterSpacing: -0.4 },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    createEmoji: { fontSize: 20 },
    createBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: HC.red, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 8 },
    createText: { fontSize: 12, fontFamily: 'SUIT-Bold', color: '#fff' },

    inviteCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, paddingLeft: 12, paddingRight: 8, height: 52, marginBottom: 14 },
    inviteDisc: { width: 30, height: 30, borderRadius: 9, backgroundColor: '#ECE4FF', alignItems: 'center', justifyContent: 'center' },
    inviteInput: { flex: 1, fontSize: 14, color: HC.text, fontFamily: 'SUIT', padding: 0 },
    inviteBtn: { backgroundColor: HC.red, borderRadius: 11, paddingHorizontal: 16, paddingVertical: 9 },
    inviteBtnText: { fontSize: 13, fontFamily: 'SUIT-Bold', color: '#fff' },

    tabs: { flexDirection: 'row', gap: 6, backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: 14, padding: 5, marginBottom: 14 },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10 },
    tabOn: { backgroundColor: '#fff' },
    tabText: { fontSize: 13, fontFamily: 'SUIT-SemiBold', color: HC.faint },
    tabTextOn: { color: HC.red },

    search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, paddingHorizontal: 14, height: 48, marginBottom: 14 },
    searchInput: { flex: 1, fontSize: 14, color: HC.text, fontFamily: 'SUIT', padding: 0 },

    chipRow: { gap: 8, paddingBottom: 14, paddingRight: 8 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: HC.cardBorder },
    chipOn: { backgroundColor: HC.red, borderColor: HC.red },
    chipText: { fontSize: 12, fontFamily: 'SUIT-SemiBold', color: HC.sub },
    chipTextOn: { color: '#fff' },

    sectionLabel: { fontSize: 13, fontFamily: 'SUIT-Bold', color: HC.sub, marginBottom: 10, marginLeft: 2 },

    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 22, padding: 16, marginBottom: 12 },
    cardFeatured: { backgroundColor: 'rgba(255,255,255,0.92)', borderColor: '#FFD7E4' },
    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    crewDisc: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFF0DA', alignItems: 'center', justifyContent: 'center' },
    crewDiscLg: { width: 54, height: 54, borderRadius: 16 },
    crewName: { fontSize: 15, fontFamily: 'SUIT-Bold', color: HC.text },
    crewNameLg: { fontSize: 17 },
    tagRow: { flexDirection: 'row', gap: 6, marginTop: 3 },
    tag: { fontSize: 11, fontFamily: 'SUIT-Medium', color: HC.faint },
    statusBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    statusText: { fontSize: 11, fontFamily: 'SUIT-Bold' },

    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
    metaText: { fontSize: 12, fontFamily: 'SUIT-SemiBold', color: HC.sub },

    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
    barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#EFE7F5', overflow: 'hidden' },
    barFill: { height: 6, borderRadius: 3, backgroundColor: HC.red },
    barPct: { fontSize: 12, fontFamily: 'SUIT-Bold', color: HC.red, width: 36, textAlign: 'right' },

    cardFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
    footLabel: { fontSize: 11, color: HC.faint, fontFamily: 'SUIT' },
    actionBtn: { borderWidth: 1.5, borderColor: '#FFC0D0', backgroundColor: '#fff', borderRadius: 11, paddingHorizontal: 14, paddingVertical: 7 },
    actionText: { fontSize: 12, fontFamily: 'SUIT-Bold', color: HC.red },

    empty: { alignItems: 'center', paddingVertical: 32 },
    emptyText: { fontSize: 13, color: HC.sub, fontFamily: 'SUIT', marginTop: 12 },
});
