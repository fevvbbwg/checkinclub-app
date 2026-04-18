import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

export default function NotificationSettingsScreen() {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    // 스위치 상태들 (하드코딩)
    const [allNotify, setAllNotify] = useState(true);
    const [raceStart, setRaceStart] = useState(true);
    const [raceEnd, setRaceEnd] = useState(true);
    const [reminder, setReminder] = useState(true);
    const [crewActivity, setCrewActivity] = useState(true);
    const [achievement, setAchievement] = useState(true);
    const [like, setLike] = useState(false);
    const [comment, setComment] = useState(true);

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: '#E5E5E5' }]}>
            {/* 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>알림 설정</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* 1. 모든 알림 */}
                <View style={styles.sectionCard}>
                    <View style={styles.rowBetween}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Ionicons name="notifications-outline" size={24} color="black" />
                            <View style={{ marginLeft: 12 }}>
                                <Text style={styles.mainTitle}>모든 알림</Text>
                                <Text style={styles.subTitle}>전체 알림 켜기/끄기</Text>
                            </View>
                        </View>
                        <Switch value={allNotify} onValueChange={setAllNotify} trackColor={{ true: '#000' }} />
                    </View>
                </View>

                {/* 2. 레이스 알림 */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionLabel}>레이스 알림</Text>
                    <ToggleItem title="레이스 시작" desc="새 레이스가 시작됐을 때" value={raceStart} onValueChange={setRaceStart} />
                    <ToggleItem title="레이스 완료" desc="레이스를 완주했을 때" value={raceEnd} onValueChange={setRaceEnd} />
                    <ToggleItem title="체크인 리마인더" desc="체크인 알람 시간" value={reminder} onValueChange={setReminder} />
                </View>

                {/* 3. 경주단 알림 */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionLabel}>경주단 알림</Text>
                    <ToggleItem title="경주단 활동" desc="경주단 멤버의 활동" value={crewActivity} onValueChange={setCrewActivity} />
                </View>

                {/* 4. 소셜 알림 */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionLabel}>소셜 알림</Text>
                    <ToggleItem title="업적 획득" desc="새 뱃지나 메달 획득" value={achievement} onValueChange={setAchievement} />
                    <ToggleItem title="좋아요" desc="내 체크인에 좋아요" value={like} onValueChange={setLike} />
                    <ToggleItem title="댓글" desc="내 체크인에 댓글" value={comment} onValueChange={setComment} />
                </View>

                {/* 5. 방해 금지 */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionLabel}>방해 금지</Text>
                    <Text style={[styles.subTitle, { marginBottom: 20 }]}>이 시간대에는 알림을 받지 않습니다</Text>

                    <View style={S.rowBetween}>
                        <View style={{ flex: 0.45 }}>
                            <Text style={styles.timeLabel}>시작 시간</Text>
                            <View style={styles.timeBox}><Text>오후 10 : 00</Text></View>
                        </View>
                        <View style={{ flex: 0.45 }}>
                            <Text style={styles.timeLabel}>종료 시간</Text>
                            <View style={styles.timeBox}><Text>오전 07 : 00</Text></View>
                        </View>
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

// 토글 아이템 컴포넌트
function ToggleItem({ title, desc, value, onValueChange }: any) {
    return (
        <View style={[styles.rowBetween, { marginVertical: 12 }]}>
            <View>
                <Text style={styles.itemTitle}>{title}</Text>
                <Text style={styles.subTitle}>{desc}</Text>
            </View>
            <Switch value={value} onValueChange={onValueChange} trackColor={{ true: '#000' }} />
        </View>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
    headerTitle: { fontSize: 24, fontWeight: 'bold' },
    scrollContent: { padding: 16, paddingBottom: 40 },
    sectionCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#000' },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    sectionLabel: { fontSize: 14, color: '#666', marginBottom: 16 },
    mainTitle: { fontSize: 16, fontWeight: 'bold' },
    itemTitle: { fontSize: 15, fontWeight: '600' },
    subTitle: { fontSize: 12, color: '#AAA', marginTop: 2 },
    timeLabel: { fontSize: 12, color: '#666', marginBottom: 8 },
    timeBox: { borderWidth: 1, borderColor: '#000', borderRadius: 12, padding: 12, alignItems: 'center' }
});