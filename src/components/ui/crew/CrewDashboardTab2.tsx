import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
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

function Donut({ percent }: { percent: number }) {
    const size = 120;
    const stroke = 13;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const off = circ * (1 - Math.max(0, Math.min(100, percent)) / 100);
    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={size} height={size}>
                <Circle cx={size / 2} cy={size / 2} r={r} stroke="#EFE7F5" strokeWidth={stroke} fill="none" />
                <Circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    stroke={HC.red}
                    strokeWidth={stroke}
                    fill="none"
                    strokeDasharray={circ}
                    strokeDashoffset={off}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
            </Svg>
            <View style={styles.donutCenter}>
                <Text style={styles.donutBig}>{Math.round(percent)}%</Text>
                <Text style={styles.donutSm}>오늘 진행률</Text>
            </View>
        </View>
    );
}

function messageFor(p: number) {
    if (p >= 90) return '오늘 거의 다 왔어요! 🏁';
    if (p >= 50) return '오늘도 꾸준히 성장 중이에요! 💪';
    if (p >= 1) return '좋아요, 한 걸음씩 가봐요!';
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
        <View>
            <View style={[styles.card, softShadow]}>
                <Text style={styles.cardTitle}>오늘의 체크인 현황</Text>
                <View style={styles.statusRow}>
                    <Donut percent={myProgress} />
                    <View style={styles.charBox}>
                        <PixelIcon name="robot" size={56} />
                    </View>
                </View>
                <Text style={styles.message}>{messageFor(myProgress)}</Text>

                <View style={styles.meRow}>
                    <MeCell value={`${streak}일`} label="연속 체크인" />
                    <MeCell value={`${totalCheckins}회`} label="누적 체크인" />
                    <MeCell value={`${myProgress}%`} label="달성률" />
                </View>
            </View>

            <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>오늘의 미션</Text>
                {onDesignClick ? (
                    <TouchableOpacity style={styles.designBtn} onPress={onDesignClick} activeOpacity={0.85}>
                        <PixelIcon name="robot" size={14} />
                        <Text style={styles.designText}>AI 코스 설계</Text>
                    </TouchableOpacity>
                ) : null}
            </View>

            {myActions.length === 0 ? (
                <View style={[styles.card, softShadow, styles.empty]}>
                    <PixelIcon name="target" size={36} />
                    <Text style={styles.emptyText}>아직 코스가 없어요.{'\n'}AI 코스 설계로 나만의 미션을 만들어보세요.</Text>
                </View>
            ) : (
                myActions.map((a: any) => (
                    <View key={a.id} style={[styles.missionCard, softShadow]}>
                        <View style={styles.missionDisc}><PixelIcon name="target" size={22} /></View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.missionTitle} numberOfLines={1}>{a.title}</Text>
                            {a.desc ? <Text style={styles.missionDesc} numberOfLines={1}>{a.desc}</Text> : null}
                            <View style={styles.missionMeta}>
                                <PixelIcon name="fire" size={12} />
                                <Text style={styles.missionMetaText}>{a.currentStreak ?? 0}일 연속</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.checkBtn} onPress={() => handleGoToCheckIn?.(a.id)} activeOpacity={0.85}>
                            <Text style={styles.checkText}>체크인</Text>
                        </TouchableOpacity>
                    </View>
                ))
            )}
        </View>
    );
}

function MeCell({ value, label }: { value: string; label: string }) {
    return (
        <View style={styles.meCell}>
            <Text style={styles.meValue}>{value}</Text>
            <Text style={styles.meLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 22, padding: 18, marginBottom: 14 },
    cardTitle: { fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text, marginBottom: 12 },
    statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    charBox: { width: 96, height: 96, borderRadius: 24, backgroundColor: '#E2ECFF', alignItems: 'center', justifyContent: 'center' },
    donutCenter: { position: 'absolute', alignItems: 'center' },
    donutBig: { fontSize: 26, fontFamily: 'SUIT-Bold', color: HC.text },
    donutSm: { fontSize: 11, color: HC.faint, fontFamily: 'SUIT', marginTop: 2 },
    message: { textAlign: 'center', fontSize: 13, color: HC.sub, fontFamily: 'SUIT', marginTop: 14 },

    meRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
    meCell: { flex: 1, backgroundColor: '#FBF4FA', borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
    meValue: { fontSize: 16, fontFamily: 'SUIT-Bold', color: HC.text },
    meLabel: { fontSize: 10, color: HC.faint, fontFamily: 'SUIT', marginTop: 3 },

    sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, marginTop: 4 },
    sectionTitle: { fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text },
    designBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#F1EBFF', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
    designText: { fontSize: 12, fontFamily: 'SUIT-Bold', color: HC.purple },

    missionCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, padding: 14, marginBottom: 10 },
    missionDisc: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#FFE3EC', alignItems: 'center', justifyContent: 'center' },
    missionTitle: { fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text },
    missionDesc: { fontSize: 12, color: HC.sub, fontFamily: 'SUIT', marginTop: 2 },
    missionMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
    missionMetaText: { fontSize: 11, color: HC.faint, fontFamily: 'SUIT-SemiBold' },
    checkBtn: { backgroundColor: HC.red, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 9 },
    checkText: { fontSize: 13, fontFamily: 'SUIT-Bold', color: '#fff' },

    empty: { alignItems: 'center', paddingVertical: 30 },
    emptyText: { fontSize: 13, color: HC.sub, fontFamily: 'SUIT', textAlign: 'center', lineHeight: 20, marginTop: 12 },
});
