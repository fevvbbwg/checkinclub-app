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

    const goToRace = () => {
        if (!myGoalId) return;
        router.push({ pathname: '/goal/[goalId]/GoalRaceScreen', params: { goalId: String(myGoalId) } });
    };

    return (
        <View>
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
                    <View key={a.id ?? i} style={[styles.stepCard, softShadow]}>
                        <View style={styles.stepNo}><Text style={styles.stepNoText}>{i + 1}</Text></View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.stepTitle} numberOfLines={1}>{a.title}</Text>
                            {a.desc ? <Text style={styles.stepDesc} numberOfLines={2}>{a.desc}</Text> : null}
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
    designBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F1EBFF', borderWidth: 1, borderColor: '#E2D6FF', borderRadius: 20, padding: 16, marginBottom: 16 },
    designDisc: { width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
    designTitle: { fontSize: 15, fontFamily: 'SUIT-Bold', color: HC.purple },
    designDesc: { fontSize: 12, color: '#8073A0', fontFamily: 'SUIT', marginTop: 3 },

    sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
    sectionTitle: { fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text },
    linkText: { fontSize: 13, fontFamily: 'SUIT-SemiBold', color: HC.red },

    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 22, padding: 18 },
    empty: { alignItems: 'center', paddingVertical: 28 },
    emptyText: { fontSize: 13, color: HC.sub, fontFamily: 'SUIT', textAlign: 'center', lineHeight: 20, marginTop: 12, marginBottom: 16 },
    makeBtn: { backgroundColor: HC.red, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 11 },
    makeText: { fontSize: 14, fontFamily: 'SUIT-Bold', color: '#fff' },

    stepCard: { flexDirection: 'row', gap: 12, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, padding: 14, marginBottom: 10 },
    stepNo: { width: 28, height: 28, borderRadius: 9, backgroundColor: '#FFE3EC', alignItems: 'center', justifyContent: 'center' },
    stepNoText: { fontSize: 13, fontFamily: 'SUIT-Bold', color: HC.red },
    stepTitle: { fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text },
    stepDesc: { fontSize: 12, color: HC.sub, fontFamily: 'SUIT', marginTop: 3, lineHeight: 17 },
    stepMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
    stepChip: { fontSize: 11, fontFamily: 'SUIT-SemiBold', color: HC.purple, backgroundColor: '#F1EBFF', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    streakRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    streakText: { fontSize: 11, color: HC.faint, fontFamily: 'SUIT-SemiBold' },

    fullBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, paddingVertical: 14, marginTop: 4 },
    fullText: { fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text },
});
