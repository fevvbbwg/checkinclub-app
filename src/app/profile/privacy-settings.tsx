import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

export default function PrivacySettingsScreen() {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    // 상태 관리 (하드코딩 초기값)
    const [visibility, setVisibility] = useState('public'); // public, crew, private
    const [feedPublic, setFeedPublic] = useState(true);
    const [statsPublic, setStatsPublic] = useState(true);
    const [crewPublic, setCrewPublic] = useState(true);
    const [allowMessage, setAllowMessage] = useState(true);

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: '#E5E5E5' }]}>
            {/* 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>개인정보 설정</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* 1. 프로필 공개 범위 */}
                <View style={styles.sectionCard}>
                    <View style={[S.rowCenter, { marginBottom: 16 }]}>
                        <Ionicons name="eye-outline" size={20} color="#3B82F6" />
                        <Text style={styles.sectionTitle}> 프로필 공개 범위</Text>
                    </View>

                    <RadioItem
                        label="공개"
                        desc="모든 사람이 볼 수 있습니다"
                        selected={visibility === 'public'}
                        onPress={() => setVisibility('public')}
                    />
                    <RadioItem
                        label="경주단 멤버만"
                        desc="모든 사람이 볼 수 있습니다"
                        selected={visibility === 'crew'}
                        onPress={() => setVisibility('crew')}
                    />
                    <RadioItem
                        label="비공개"
                        desc="나만 볼 수 있습니다"
                        selected={visibility === 'private'}
                        onPress={() => setVisibility('private')}
                        isLast={true}
                    />
                </View>

                {/* 2. 활동 공개 설정 */}
                <View style={styles.sectionCard}>
                    <Text style={styles.groupLabel}>활동 공개 설정</Text>
                    <ToggleItem title="활동 피드 공개" desc="내 체크인 활동을 공개" value={feedPublic} onValueChange={setFeedPublic} />
                    <ToggleItem title="통계 공개" desc="레이스 통계 및 기록 공개" value={statsPublic} onValueChange={setStatsPublic} />
                    <ToggleItem title="경주단 목록 공개" desc="가입한 경주단 공개" value={crewPublic} onValueChange={setCrewPublic} />
                </View>

                {/* 3. 커뮤니케이션 */}
                <View style={styles.sectionCard}>
                    <Text style={styles.groupLabel}>커뮤니케이션</Text>
                    <ToggleItem title="메세지 허용" desc="다른 사용자가 메세지를 보낼 수 있습니다" value={allowMessage} onValueChange={setAllowMessage} isLast={true} />
                </View>

                {/* 4. 데이터 관리 */}
                <View style={styles.sectionCard}>
                    <View style={[S.rowCenter, { marginBottom: 16 }]}>
                        <Ionicons name="shield-checkmark-outline" size={18} color="black" />
                        <Text style={styles.groupLabel}> 데이터 관리</Text>
                    </View>
                    <TouchableOpacity style={styles.downloadBtn}>
                        <Ionicons name="download-outline" size={18} color="black" />
                        <Text style={styles.downloadBtnText}> 내 데이터 다운로드</Text>
                    </TouchableOpacity>
                    <Text style={styles.footerNote}>귀하의 모든 데이터를 다운로드할 수 있습니다. 요청 후 24시간 이내에 이메일로 전송됩니다.</Text>
                </View>

                {/* 5. 하단 안내문 */}
                <View style={styles.infoBox}>
                    <View style={S.rowCenter}>
                        <Ionicons name="shield-half-outline" size={20} color="#4A5568" />
                        <Text style={styles.infoBoxTitle}> 개인정보 보호</Text>
                    </View>
                    <Text style={styles.infoBoxText}>
                        귀하의 개인정보는 안전하게 보호합니다. 자세한 내용은 개인정보 처리 방침을 참고해주세요.
                    </Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

// 라디오 버튼 아이템
function RadioItem({ label, desc, selected, onPress, isLast }: any) {
    return (
        <TouchableOpacity style={[styles.radioItem, isLast && { marginBottom: 0 }]} onPress={onPress}>
            <View style={[styles.radioCircle, selected && styles.radioSelected]}>
                {selected && <View style={styles.radioInner} />}
            </View>
            <View style={{ flex: 1, marginLeft: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.radioLabel}>{label}</Text>
                    <Text style={styles.radioDesc}> {desc}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

// 토글 아이템
function ToggleItem({ title, desc, value, onValueChange, isLast }: any) {
    return (
        <View style={[styles.toggleRow, isLast && { marginBottom: 0 }]}>
            <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>{title}</Text>
                <Text style={styles.toggleDesc}>{desc}</Text>
            </View>
            <Switch value={value} onValueChange={onValueChange} trackColor={{ true: '#000' }} />
        </View>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
    headerTitle: { fontSize: 24, fontWeight: 'bold' },
    scrollContent: { padding: 16, paddingBottom: 40 },
    sectionCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#000' },
    sectionTitle: { fontSize: 16, fontWeight: 'bold' },
    groupLabel: { fontSize: 14, fontWeight: 'bold', marginBottom: 16 },
    radioItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    radioCircle: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#000', justifyContent: 'center', alignItems: 'center' },
    radioSelected: { backgroundColor: '#fff' },
    radioInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#000' },
    radioLabel: { fontSize: 14, fontWeight: 'bold' },
    radioDesc: { fontSize: 11, color: '#666' },
    toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    toggleTitle: { fontSize: 15, fontWeight: 'bold' },
    toggleDesc: { fontSize: 11, color: '#AAA', marginTop: 2 },
    downloadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#000', borderRadius: 12, padding: 12 },
    downloadBtnText: { fontSize: 14, fontWeight: 'bold' },
    footerNote: { fontSize: 11, color: '#666', marginTop: 12, textAlign: 'center' },
    infoBox: { backgroundColor: '#E0D7FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#C0B3FF' },
    infoBoxTitle: { fontSize: 14, fontWeight: 'bold', color: '#4A5568' },
    infoBoxText: { fontSize: 11, color: '#4A5568', marginTop: 8, lineHeight: 16 }
});