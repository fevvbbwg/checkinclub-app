import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';

/**
 * AccountSettingsScreen
 * 이제 주요 액션(로그아웃, 탈퇴)은 ProfileView에서 담당하므로,
 * 여기서는 계정 정보 확인 및 세부 설정만 관리합니다.
 */
export default function AccountSettingsScreen() {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: '#E5E5E5' }]}>
            {/* 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text100} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>계정 관리</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* 계정 정보 카드 */}
                <View style={styles.sectionCard}>
                    <View style={S.rowCenter}>
                        <Ionicons name="person-outline" size={20} color="#666" />
                        <Text style={styles.label}> 기본 정보</Text>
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

                <View style={styles.infoBox}>
                    <Text style={styles.infoText}>
                    </Text>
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
        borderBottomWidth: 1.5,
        borderBottomColor: '#eee'
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '400'
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 40
    },
    sectionCard: {
        backgroundColor: '#fff',
        borderRadius: 22,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1.5,
        borderColor: '#000'
    },
    label: {
        fontSize: 12,
        fontWeight: '400',
        color: '#000'
    },
    valueText: {
        fontSize: 12,
        fontWeight: '400',
        color: '#000'
    },
    subText: {
        fontSize: 12,
        color: '#AAA',
        marginTop: 4
    },
    verifyBadge: {
        backgroundColor: '#6FD79A',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8
    },
    verifyText: {
        fontSize: 12,
        color: '#1E3F94',
        fontWeight: '400'
    },
    infoBox: {
        padding: 20,
        alignItems: 'center'
    },
    infoText: {
        fontSize: 12,
        color: '#888',
        textAlign: 'center',
        lineHeight: 18
    }
});
