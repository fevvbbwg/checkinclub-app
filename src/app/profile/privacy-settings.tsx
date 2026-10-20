import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';
import { submitDataRequest } from '@/services/reportService';

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

export default function PrivacySettingsScreen() {
    const [visibility, setVisibility] = useState('public');
    const [feedPublic, setFeedPublic] = useState(true);
    const [statsPublic, setStatsPublic] = useState(true);
    const [crewPublic, setCrewPublic] = useState(true);
    const [allowMessage, setAllowMessage] = useState(true);
    const [requesting, setRequesting] = useState(false);
    const [requestMessage, setRequestMessage] = useState('');

    const requestData = async (type: 'EXPORT' | 'DELETE') => {
        if (requesting) return;
        setRequesting(true); setRequestMessage('');
        try {
            await submitDataRequest(type, type === 'EXPORT' ? '내 데이터 내보내기 요청' : '회원 탈퇴 및 데이터 삭제 요청');
            setRequestMessage(type === 'EXPORT' ? '내보내기 요청이 관리자에게 전달되었습니다.' : '회원 탈퇴 요청이 관리자에게 전달되었습니다.');
        } catch (error: any) {
            setRequestMessage(error?.response?.data?.message || '요청을 보내지 못했습니다. 다시 시도해 주세요.');
        } finally { setRequesting(false); }
    };

    const confirmDelete = () => {
        if (Platform.OS === 'web') {
            if ((globalThis as any).confirm('계정 삭제 요청을 관리자에게 보내시겠습니까?')) void requestData('DELETE');
            return;
        }
        Alert.alert('회원 탈퇴 요청', '계정 삭제 요청을 관리자에게 보내시겠습니까?', [
            { text: '취소', style: 'cancel' },
            { text: '요청하기', style: 'destructive', onPress: () => void requestData('DELETE') },
        ]);
    };

    return (
        <Screen showBack aura title="개인정보 설정" subtitle="프라이버시 관리">
            {/* 1. 프로필 공개 범위 */}
            <Animated.View entering={rise(0)}>
                <Text style={styles.section}>프로필 공개 범위</Text>
                <Card padding={0}>
                    <RadioItem
                        label="공개"
                        desc="모든 사람이 볼 수 있습니다"
                        selected={visibility === 'public'}
                        onPress={() => setVisibility('public')}
                    />
                    <RadioItem
                        label="크루 멤버만"
                        desc="모든 사람이 볼 수 있습니다"
                        selected={visibility === 'crew'}
                        onPress={() => setVisibility('crew')}
                        divider
                    />
                    <RadioItem
                        label="비공개"
                        desc="나만 볼 수 있습니다"
                        selected={visibility === 'private'}
                        onPress={() => setVisibility('private')}
                        divider
                    />
                </Card>
            </Animated.View>

            {/* 2. 활동 공개 설정 */}
            <Animated.View entering={rise(1)}>
                <Text style={styles.section}>활동 공개 설정</Text>
                <Card padding={0}>
                    <ToggleItem title="활동 피드 공개" desc="내 체크인 활동을 공개" value={feedPublic} onValueChange={setFeedPublic} />
                    <ToggleItem title="통계 공개" desc="레이스 통계 및 기록 공개" value={statsPublic} onValueChange={setStatsPublic} divider />
                    <ToggleItem title="크루 목록 공개" desc="가입한 크루 공개" value={crewPublic} onValueChange={setCrewPublic} divider />
                </Card>
            </Animated.View>

            {/* 3. 커뮤니케이션 */}
            <Animated.View entering={rise(2)}>
                <Text style={styles.section}>커뮤니케이션</Text>
                <Card padding={0}>
                    <ToggleItem title="메세지 허용" desc="다른 사용자가 메세지를 보낼 수 있습니다" value={allowMessage} onValueChange={setAllowMessage} />
                </Card>
            </Animated.View>

            {/* 4. 데이터 관리 */}
            <Animated.View entering={rise(3)}>
                <Text style={styles.section}>데이터 관리</Text>
                <Card padding={0}>
                    <Press scale={0.98} style={styles.row} onPress={() => void requestData('EXPORT')} disabled={requesting}>
                        <View style={styles.iconTile}>
                            <Ionicons name="download-outline" size={18} color={V4.ink} />
                        </View>
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>내 데이터 내보내기 요청</Text>
                            <Text style={styles.rowSub}>관리자에게 내 데이터 내보내기를 요청합니다.</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={V4.ink4} />
                    </Press>
                    <Press scale={0.98} style={[styles.row, styles.divider]} onPress={confirmDelete} disabled={requesting}>
                        <View style={styles.iconTile}><Ionicons name="trash-outline" size={18} color={V4.red} /></View>
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>회원 탈퇴 요청</Text>
                            <Text style={styles.rowSub}>관리자에게 계정 삭제를 요청합니다.</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={V4.ink4} />
                    </Press>
                </Card>
                {!!requestMessage && <Text accessibilityRole="alert" style={styles.requestMessage}>{requestMessage}</Text>}
            </Animated.View>

            {/* 5. 하단 안내문 — 읽을거리라 카드가 아니라 회색 면 */}
            <Animated.View entering={rise(4)} style={styles.note}>
                <View style={styles.noteHead}>
                    <Ionicons name="shield-half-outline" size={16} color={V4.ink2} />
                    <Text style={styles.noteTitle}>개인정보 보호</Text>
                </View>
                <Text style={styles.noteText}>
                    귀하의 개인정보는 안전하게 보호합니다. 자세한 내용은 개인정보 처리 방침을 참고해주세요.
                </Text>
            </Animated.View>
        </Screen>
    );
}

/** 고른 범위에만 빨간 체크가 튀어나온다 */
function RadioItem({ label, desc, selected, onPress, divider }: any) {
    return (
        <Press scale={0.98} haptic="select" onPress={onPress} style={[styles.row, divider && styles.divider]}>
            <View style={styles.flex}>
                <Text style={styles.rowTitle}>{label}</Text>
                <Text style={styles.rowSub}>{desc}</Text>
            </View>
            {selected ? (
                <Animated.View entering={ZoomIn.springify().damping(12).stiffness(260)} style={styles.check}>
                    <Ionicons name="checkmark" size={14} color={V4.onRed} />
                </Animated.View>
            ) : (
                <View style={styles.checkOff} />
            )}
        </Press>
    );
}

function ToggleItem({ title, desc, value, onValueChange, divider }: any) {
    return (
        <View style={[styles.row, divider && styles.divider]}>
            <View style={styles.flex}>
                <Text style={styles.rowTitle}>{title}</Text>
                <Text style={styles.rowSub}>{desc}</Text>
            </View>
            <Switch value={value} onValueChange={onValueChange} trackColor={{ true: V4.red, false: V4.surface2 }} />
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    section: { ...T.caption, color: V4.ink3, marginBottom: 8, marginLeft: 4 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    iconTile: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    rowTitle: { ...T.bodyB, color: V4.ink },
    rowSub: { ...T.small, color: V4.ink3, marginTop: 1 },

    check: {
        width: 22, height: 22, borderRadius: 11, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    checkOff: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: V4.ink4 },

    requestMessage: { ...T.small, color: V4.ink2, marginTop: 8 },
    note: { backgroundColor: V4.surface, borderRadius: R4.card, padding: 18, gap: 8, marginTop: 4 },
    noteHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    noteTitle: { ...T.bodyB, fontSize: 14, color: V4.ink2 },
    noteText: { ...T.small, color: V4.ink3, lineHeight: 19 },
});
