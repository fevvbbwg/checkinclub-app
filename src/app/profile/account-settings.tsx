import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
// 🆕 authService 임포트 추가!
import authService from "@services/authService";

export default function AccountSettingsScreen() {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);

    // 🏆 [수정] 소셜 로그인 포함 모든 로그아웃 처리 핸들러
    const handleLogout = () => {
        Alert.alert('로그아웃', '정말 로그아웃 하시겠습니까?', [
            { text: '취소', style: 'cancel' },
            {
                text: '확인',
                onPress: async () => {
                    try {
                        // 1. 서버에 로그아웃 알림 + 내 폰의 모든 토큰(소셜 포함) 삭제
                        await authService.logout();

                        console.log("로그아웃 성공: 모든 토큰 삭제 완료");

                        // 2. 로그인 화면으로 완전히 튕겨내기
                        // replace를 써야 뒤로가기로 다시 설정창에 못 들어옵니다.
                        router.replace('/login/LoginScreen' as any);
                    } catch (error) {
                        console.error("로그아웃 처리 중 에러:", error);
                        // 에러가 나더라도 사용자는 로그인 화면으로 보내주는 게 매너!
                        router.replace('/login/LoginScreen' as any);
                    }
                }
            }
        ]);
    };

    // 회원 탈퇴 핸들러 (UI만 유지)
    const handleDeleteAccount = () => {
        Alert.alert('회원 탈퇴', '탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다. 정말 탈퇴하시겠습니까?', [
            { text: '취소', style: 'cancel' },
            { text: '탈퇴하기', style: 'destructive', onPress: () => console.log('회원 탈퇴 로직 필요') }
        ]);
    };

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: '#E5E5E5' }]}>
            {/* 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>계정 관리</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={styles.sectionCard}>
                    <View style={S.rowCenter}>
                        <Ionicons name="person-outline" size={20} color="#666" />
                        <Text style={styles.label}> 이메일</Text>
                    </View>
                    <View style={[S.rowBetween, { marginTop: 20 }]}>
                        <View>
                            <Text style={styles.valueText}>user@gmail.com</Text>
                            <Text style={styles.subText}>계정 이메일</Text>
                        </View>
                        <View style={styles.verifyBadge}>
                            <Text style={styles.verifyText}>인증됨</Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <View style={S.rowCenter}>
                        <Ionicons name="exit-outline" size={24} color="black" />
                        <Text style={styles.logoutText}> 로그아웃</Text>
                    </View>
                </TouchableOpacity>

                {/* 5. 위험 구역 */}
                <View style={styles.dangerZone}>
                    <View style={[S.rowCenter, { marginBottom: 16 }]}>
                        <Ionicons name="warning" size={20} color="#E53935" />
                        <Text style={styles.dangerLabel}> 위험 구역</Text>
                    </View>
                    <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
                        <Text style={styles.deleteBtnText}>회원 탈퇴</Text>
                    </TouchableOpacity>
                    <Text style={styles.dangerNote}>탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다.</Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee'
    },
    headerTitle: { fontSize: 24, fontWeight: 'bold' },
    scrollContent: { padding: 16, paddingBottom: 40 },
    sectionCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#000'
    },
    label: { fontSize: 14, fontWeight: 'bold', color: '#000' },
    valueText: { fontSize: 15, fontWeight: 'bold', color: '#000' },
    subText: { fontSize: 11, color: '#AAA', marginTop: 4 },
    verifyBadge: { backgroundColor: '#90FF90', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    verifyText: { fontSize: 11, color: '#44BB44', fontWeight: 'bold' },
    outlineBtn: {
        borderWidth: 1,
        borderColor: '#000',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        marginTop: 20
    },
    outlineBtnText: { fontSize: 16, fontWeight: 'bold' },
    socialItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F0F0F0',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12
    },
    providerText: { fontSize: 16, fontWeight: 'bold' },
    unlinkBtn: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#000',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10
    },
    unlinkText: { fontSize: 13, fontWeight: 'bold' },
    logoutBtn: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#000',
        marginBottom: 16
    },
    logoutText: { fontSize: 16, fontWeight: 'bold' },
    dangerZone: {
        backgroundColor: '#FFD1D1',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#000'
    },
    dangerLabel: { fontSize: 14, fontWeight: 'bold', color: '#E53935' },
    deleteBtn: {
        backgroundColor: '#FF0000',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginBottom: 12
    },
    deleteBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    dangerNote: { fontSize: 12, color: '#E53935', fontWeight: 'bold', textAlign: 'center' }
});

function SocialLinkItem({ provider, email, isLast }: any) {
    return (
        <View style={[styles.socialItem, isLast && { marginBottom: 0 }]}>
            <View>
                <Text style={styles.providerText}>{provider}</Text>
                <Text style={styles.subText}>{email}</Text>
            </View>
            <TouchableOpacity style={styles.unlinkBtn}>
                <Text style={styles.unlinkText}>연결 해제</Text>
            </TouchableOpacity>
        </View>
    );
}
