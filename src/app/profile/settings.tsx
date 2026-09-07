import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

export default function SettingsScreen() {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: '#E5E5E5' }]}>
            {/* 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text100} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>설정</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* 설정 메뉴 그룹 */}
                <View style={styles.menuGroup}>
                    <SettingItem
                        icon="notifications-outline"
                        title="알림설정"
                        subTitle="푸시 알림 관리"
                        onPress={() => router.push('/profile/notification-settings')}
                    />
                    <SettingItem
                        icon="shield-checkmark-outline"
                        title="개인정보 설정"
                        subTitle="프라이버시 관리"
                        onPress={() => router.push('/profile/privacy-settings')}
                    />
                    <SettingItem
                        icon="person-outline"
                        title="계정 관리"
                        subTitle="계정 설정 및 연동"
                        onPress={() => router.push('/profile/account-settings')}
                    />
                    <SettingItem
                        icon="smartphone-outline"
                        title="앱 설정"
                        subTitle="앱 환경 설정"
                        isLast={true}
                        // [수정] 앱 설정 페이지 연결 추가
                        onPress={() => router.push('/profile/app-settings')}
                    />
                </View>

                {/* 앱 정보 카드 */}
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>레이스 챌린지 앱</Text>
                    <Text style={styles.versionText}>버전 1.0.0</Text>
                    <Text style={styles.copyright}>© 2026 Race Challenge. All rights reserved.</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// 개별 메뉴 아이템 컴포넌트
function SettingItem({ icon, title, subTitle, isLast, onPress }: any) {
    return (
        <TouchableOpacity
            style={[styles.menuItem, isLast && { borderBottomWidth: 0 }]}
            onPress={onPress} // 클릭 이벤트 연결
            activeOpacity={0.7}
        >
            <View style={styles.iconCircle}>
                <Ionicons name={icon} size={20} color="#666" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.itemTitle}>{title}</Text>
                <Text style={styles.itemSubTitle}>{subTitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#CCC" />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff' },
    headerTitle: { fontSize: 24, fontWeight: '400' },
    scrollContent: { padding: 16 },
    menuGroup: { backgroundColor: '#fff', borderRadius: 22, paddingHorizontal: 16, borderWidth: 1.5, borderColor: '#000', overflow: 'hidden' },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1.5, borderBottomColor: '#EEE' },
    iconCircle: { width: 36, height: 36, borderRadius: 20, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' },
    itemTitle: { fontSize: 12, fontWeight: '400', color: '#000' },
    itemSubTitle: { fontSize: 12, color: '#AAA', marginTop: 2 },
    infoCard: { marginTop: 20, backgroundColor: '#fff', borderRadius: 22, padding: 32, alignItems: 'center', borderWidth: 1.5, borderColor: '#000' },
    infoTitle: { fontSize: 12, fontWeight: '400', marginBottom: 8 },
    versionText: { fontSize: 12, fontWeight: '400', marginBottom: 24 },
    copyright: { fontSize: 12, fontWeight: '400', color: '#000' },
});