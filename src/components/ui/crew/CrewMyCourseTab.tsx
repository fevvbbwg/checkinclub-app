import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';

const HC = {
    red: '#FF3048',
    purple: '#7E54C9',
    text: '#151A2D',
    sub: '#6F7588',
    faint: '#9A8BB5',
    card: 'rgba(255,255,255,0.9)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 3,
};

export default function CrewMyCourseTab(props: any) {
    const myActions = props.myActions ?? [];
    const myGoalId = props.myGoalId;
    const onDesignClick = props.onDesignClick;
    const todayAllDone = !!props.todayAllDone;
    const todayDone = props.todayCompletedCount ?? 0;
    const todayTotal = props.todayTotalCount ?? 0;

    const goToRace = () => {
        if (!myGoalId) return;
        router.push({ pathname: '/goal/[goalId]/GoalRaceScreen', params: { goalId: String(myGoalId) } });
    };

    return (
        <View>
            {myActions.length > 0 && (
                <View style={[styles.todayBar, todayAllDone ? styles.todayBarDone : styles.todayBarPending, softShadow]}>
                    <View style={[styles.todayIcon, { backgroundColor: todayAllDone ? '#DCF6EA' : '#FFE3EC' }]}>
                        <PixelIcon name={todayAllDone ? 'check' : 'flag'} size={16} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.todayTitle, { color: todayAllDone ? '#27905E' : HC.red }]}>
                            {todayAllDone ? '오늘 체크인 마감 완료!' : '오늘 체크인 진행 중'}
                        </Text>
                        <Text style={styles.todaySub}>
                            {todayTotal > 0 ? `오늘 ${todayDone}/${todayTotal} 행동 완료` : '오늘 할 일을 불러오는 중...'}
                        </Text>
                    </View>
                    {todayAllDone && <View style={styles.doneBadge}><Text style={styles.doneBadgeText}>DONE</Text></View>}
                </View>
            )}

            <TouchableOpacity style={[styles.designBanner, softShadow]} onPress={onDesignClick} activeOpacity={0.9}>
                <View style={styles.designDisc}><PixelIcon name="robot" size={26} /></View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.designTitle}>AI 감독관과 코스 만들기</Text>
                    <Text style={styles.designDesc}>나에게 맞는 레이스 코스를 설계·관리해요</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={HC.purple} />
            </TouchableOpacity>

            <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>내 레이스 코스</Text>
                {myGoalId ? (
                    <TouchableOpacity onPress={goToRace} activeOpacity={0.8}>
                        <Text style={styles.linkText}>레이스 보기 ›</Text>
                    </TouchableOpacity>
                ) : null}
            </View>

            {myActions.length === 0 ? (
                <View style={[styles.card, softShadow, styles.empty]}>
                    <PixelIcon name="flag" size={38} />
                    <Text style={styles.emptyText}>아직 코스가 없어요.{'\n'}AI 감독관과 나만의 코스를 만들어보세요.</Text>
                    <TouchableOpacity style={styles.makeBtn} onPress={onDesignClick} activeOpacity={0.88}>
                        <Text style={styles.makeText}>＋ 코스 만들기</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                myActions.map((a: any, i: number) => (
                    <View key={a.id ?? i} style={[styles.stepCard, softShadow, a.todayDone && styles.stepCardDone]}>
                        <View style={[styles.stepNo, a.todayDone && { backgroundColor: '#DCF6EA' }]}>
                            {a.todayDone ? <PixelIcon name="check" size={13} /> : <Text style={styles.stepNoText}>{i + 1}</Text>}
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={styles.stepTitleRow}>
                                <Text style={styles.stepTitle}>{a.title}</Text>
                                <View style={[styles.todayTag, { backgroundColor: a.todayDone ? '#DCF6EA' : '#FFF0DA' }]}>
                                    <Text style={[styles.todayTagText, { color: a.todayDone ? '#27905E' : '#C77E1A' }]}>
                                        {a.todayDone ? '오늘 완료' : '오늘 대기'}
                                    </Text>
                                </View>
                            </View>
                            {a.desc ? <Text style={styles.stepDesc}>{a.desc}</Text> : null}
                            <View style={styles.stepMeta}>
                                {a.difficultyLevel ? <Text style={styles.stepChip}>난이도 {a.difficultyLevel}</Text> : null}
                                <View style={styles.streakRow}>
                                    <PixelIcon name="fire" size={11} />
                                    <Text style={styles.streakText}>{a.currentStreak ?? 0}일 연속</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                ))
            )}

            {myActions.length > 0 && myGoalId ? (
                <TouchableOpacity style={[styles.fullBtn, softShadow]} onPress={goToRace} activeOpacity={0.88}>
                    <PixelIcon name="flag" size={16} />
                    <Text style={styles.fullText}>레이스 코스 전체 보기</Text>
                </TouchableOpacity>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    todayBar: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 18, padding: 14, marginBottom: 12 },
    todayBarDone: { backgroundColor: '#EAF9F1', borderColor: '#BEE9D2' },
    todayBarPending: { backgroundColor: 'rgba(255,255,255,0.9)', borderColor: '#FFD7E4' },
    todayIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    todayTitle: { fontSize: 14, fontFamily: 'Pretendard-Bold' },
    todaySub: { fontSize: 11.5, fontFamily: 'Maru', color: HC.sub, marginTop: 2 },
    doneBadge: { backgroundColor: '#27C36A', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    doneBadgeText: { fontSize: 10.5, fontFamily: 'Pretendard-Bold', color: '#fff', letterSpacing: 0.5 },
    stepCardDone: { borderColor: '#BEE9D2', backgroundColor: '#F4FCF7' },
    stepTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    todayTag: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
    todayTagText: { fontSize: 10, fontFamily: 'Maru' },

    designBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F1EBFF', borderWidth: 1, borderColor: '#E2D6FF', borderRadius: 20, padding: 16, marginBottom: 16 },
    designDisc: { width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
    designTitle: { fontSize: 15, fontFamily: 'Maru', color: HC.purple },
    designDesc: { fontSize: 12, color: '#8073A0', fontFamily: 'Maru', marginTop: 3 },

    sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
    sectionTitle: { fontSize: 14, fontFamily: 'Maru', color: HC.text },
    linkText: { fontSize: 13, fontFamily: 'Maru', color: HC.red },

    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 22, padding: 18 },
    empty: { alignItems: 'center', paddingVertical: 28 },
    emptyText: { fontSize: 13, color: HC.sub, fontFamily: 'Maru', textAlign: 'center', lineHeight: 20, marginTop: 12, marginBottom: 16 },
    makeBtn: { backgroundColor: HC.red, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 11 },
    makeText: { fontSize: 14, fontFamily: 'Maru', color: '#fff' },

    stepCard: { flexDirection: 'row', gap: 12, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, padding: 14, marginBottom: 10 },
    stepNo: { width: 28, height: 28, borderRadius: 9, backgroundColor: '#FFE3EC', alignItems: 'center', justifyContent: 'center' },
    stepNoText: { fontSize: 13, fontFamily: 'Maru', color: HC.red },
    stepTitle: { fontSize: 14, fontFamily: 'Maru', color: HC.text },
    stepDesc: { fontSize: 12, color: HC.sub, fontFamily: 'Maru', marginTop: 3, lineHeight: 17 },
    stepMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
    stepChip: { fontSize: 11, fontFamily: 'Maru', color: HC.purple, backgroundColor: '#F1EBFF', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    streakRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    streakText: { fontSize: 11, color: HC.faint, fontFamily: 'Maru' },

    fullBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, paddingVertical: 14, marginTop: 4 },
    fullText: { fontSize: 14, fontFamily: 'Maru', color: HC.text },
});
