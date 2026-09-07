import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';

export default function AppSettingsScreen() {
    const { theme, isDark, setDark } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);

    // 상태 관리
    const [language, setLanguage] = useState('ko'); // ko, en, jp

    const handleClearCache = () => {
        Alert.alert('캐시 삭제', '캐시를 삭제하면 앱 성능이 일시적으로 느려질 수 있습니다. 삭제하시겠습니까?', [
            { text: '취소', style: 'cancel' },
            { text: '삭제', onPress: () => Alert.alert('완료', '캐시가 삭제되었습니다.') }
        ]);
    };

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: '#E5E5E5' }]}>
            {/* 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text100} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>앱 설정</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* 1. 언어 설정 */}
                <View style={[styles.sectionCard, { borderColor: '#5B8DEF', borderWidth: 2 }]}>
                    <View style={S.rowCenter}>
                        <Ionicons name="globe-outline" size={20} color={theme.colors.text100} />
                        <Text style={styles.label}> 언어</Text>
                    </View>
                    <View style={{ marginTop: 20 }}>
                        <LanguageItem label="한국어" selected={language === 'ko'} onPress={() => setLanguage('ko')} />
                        <LanguageItem label="English" selected={language === 'en'} onPress={() => setLanguage('en')} />
                        <LanguageItem label="日本語" selected={language === 'jp'} onPress={() => setLanguage('jp')} isLast={true} />
                    </View>
                </View>

                {/* 2. 다크모드 */}
                <View style={styles.sectionCard}>
                    <View style={S.rowCenter}>
                        <Ionicons name="moon-outline" size={20} color={theme.colors.text100} />
                        <Text style={styles.label}> 다크모드</Text>
                    </View>
                    <View style={[S.rowBetween, { marginTop: 20 }]}>
                        <View>
                            <Text style={styles.itemTitle}>다크모드 활성화</Text>
                            <Text style={styles.subText}>어두운 테마 활성화</Text>
                        </View>
                        <Switch value={isDark} onValueChange={(v) => { if (v !== isDark) setDark(v); }} trackColor={{ true: theme.colors.primary }} />
                    </View>
                </View>

                {/* 3. 저장 공간 */}
                <View style={styles.sectionCard}>
                    <View style={S.rowCenter}>
                        <Ionicons name="trash-outline" size={20} color={theme.colors.text100} />
                        <Text style={styles.label}> 저장 공간</Text>
                    </View>
                    <View style={{ marginTop: 20 }}>
                        <View style={S.rowBetween}>
                            <Text style={styles.infoLabel}>캐시 사용량</Text>
                            <Text style={styles.infoValue}>45.2 MB</Text>
                        </View>
                        <View style={[S.rowBetween, { marginTop: 4 }]}>
                            <Text style={styles.infoLabel}>이미지 캐시</Text>
                            <Text style={styles.infoValue}>38.1 MB</Text>
                        </View>
                        <TouchableOpacity style={styles.outlineBtn} onPress={handleClearCache}>
                            <Ionicons name="trash-outline" size={18} color={theme.colors.text100} />
                            <Text style={styles.outlineBtnText}> 캐시 삭제</Text>
                        </TouchableOpacity>
                        <Text style={styles.footerNote}>캐시를 삭제하면 앱 성능이 일시적으로 느려질 수 있습니다.</Text>
                    </View>
                </View>

                {/* 4. 앱 정보 */}
                <View style={styles.sectionCard}>
                    <View style={S.rowCenter}>
                        <Ionicons name="information-circle-outline" size={20} color={theme.colors.text100} />
                        <Text style={styles.label}> 앱 정보</Text>
                    </View>
                    <View style={{ marginTop: 20 }}>
                        <View style={S.rowBetween}>
                            <Text style={styles.infoLabel}>버전</Text>
                            <Text style={styles.infoValue}>1.0.0</Text>
                        </View>
                        <View style={[S.rowBetween, { marginTop: 4 }]}>
                            <Text style={styles.infoLabel}>빌드</Text>
                            <Text style={styles.infoValue}>2026.03.16</Text>
                        </View>
                        <View style={[S.rowBetween, { marginTop: 4 }]}>
                            <Text style={styles.infoLabel}>최신 버전</Text>
                            <Text style={[styles.infoValue, { fontWeight: '400' }]}>최신 상태</Text>
                        </View>
                    </View>
                </View>

                {/* 5. 오픈소스 라이선스 */}
                <View style={styles.sectionCard}>
                    <View style={S.rowCenter}>
                        <Ionicons name="phone-portrait-outline" size={20} color={theme.colors.text100} />
                        <Text style={styles.label}> 오픈소스 라이선스</Text>
                    </View>
                    <TouchableOpacity style={[styles.outlineBtn, { marginTop: 20 }]}>
                        <Text style={styles.outlineBtnText}>라이선스 보기</Text>
                    </TouchableOpacity>
                    <Text style={styles.footerNote}>이 앱에서 사용된 오픈소스 라이브러리 정보</Text>
                </View>

                <Text style={styles.bottomCopyright}>레이스 챌린지 앱{"\n"}© 2026 Race Challenge. All rights reserved.</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

function LanguageItem({ label, selected, onPress, isLast }: any) {
    return (
        <TouchableOpacity style={[styles.langRow, isLast && { marginBottom: 0 }]} onPress={onPress}>
            <View style={styles.radioCircle}>{selected && <View style={styles.radioInner} />}</View>
            <Text style={[styles.langLabel, selected && { fontWeight: '400' }]}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1.5, borderBottomColor: '#eee' },
    headerTitle: { fontSize: 24, fontWeight: '400' },
    scrollContent: { padding: 16, paddingBottom: 40 },
    sectionCard: { backgroundColor: '#fff', borderRadius: 22, padding: 20, marginBottom: 16, borderWidth: 1.5, borderColor: '#000' },
    label: { fontSize: 12, fontWeight: '400' },
    langRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    radioCircle: { width: 12, height: 12, borderRadius: 8, borderWidth: 2, borderColor: '#000', justifyContent: 'center', alignItems: 'center' },
    radioInner: { width: 6, height: 6, borderRadius: 6, backgroundColor: '#000' },
    langLabel: { fontSize: 12, marginLeft: 16 },
    itemTitle: { fontSize: 12, fontWeight: '400' },
    subText: { fontSize: 12, color: '#AAA', marginTop: 2 },
    infoLabel: { fontSize: 12, color: '#666' },
    infoValue: { fontSize: 12, fontWeight: '400' },
    outlineBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#000', borderRadius: 18, padding: 12, marginTop: 16 },
    outlineBtnText: { fontSize: 12, fontWeight: '400' },
    footerNote: { fontSize: 12, color: '#AAA', marginTop: 8, textAlign: 'center' },
    bottomCopyright: { textAlign: 'center', fontSize: 12, fontWeight: '400', marginTop: 10, lineHeight: 18 }
});