import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';

import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import { T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

export default function AppSettingsScreen() {
    // 다크모드 스위치만 ThemeContext 에 기대고, 이 화면의 색은 v4 토큰으로 고정한다
    const { isDark, setDark } = useTheme();

    // 상태 관리
    const [language, setLanguage] = useState('ko'); // ko, en, jp

    const handleClearCache = () => {
        Alert.alert('캐시 삭제', '캐시를 삭제하면 앱 성능이 일시적으로 느려질 수 있습니다. 삭제하시겠습니까?', [
            { text: '취소', style: 'cancel' },
            { text: '삭제', onPress: () => Alert.alert('완료', '캐시가 삭제되었습니다.') }
        ]);
    };

    return (
        <Screen showBack aura title="앱 설정" subtitle="앱 환경 설정">
            {/* 1. 언어 설정 */}
            <Animated.View entering={rise(0)}>
                <Text style={styles.section}>언어</Text>
                <Card padding={0}>
                    <LanguageItem label="한국어" selected={language === 'ko'} onPress={() => setLanguage('ko')} />
                    <LanguageItem label="English" selected={language === 'en'} onPress={() => setLanguage('en')} divider />
                    <LanguageItem label="日本語" selected={language === 'jp'} onPress={() => setLanguage('jp')} divider />
                </Card>
            </Animated.View>

            {/* 2. 다크모드 */}
            <Animated.View entering={rise(1)}>
                <Text style={styles.section}>화면</Text>
                <Card padding={0}>
                    <View style={styles.row}>
                        <IconTile icon="moon-outline" />
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>다크모드 활성화</Text>
                            <Text style={styles.rowSub}>어두운 테마 활성화</Text>
                        </View>
                        <Switch
                            value={isDark}
                            onValueChange={(v) => { if (v !== isDark) setDark(v); }}
                            trackColor={{ true: V4.red, false: V4.surface2 }}
                        />
                    </View>
                </Card>
            </Animated.View>

            {/* 3. 저장 공간 */}
            <Animated.View entering={rise(2)}>
                <Text style={styles.section}>저장 공간</Text>
                <Card padding={0}>
                    <InfoRow label="캐시 사용량" value="45.2 MB" />
                    <InfoRow label="이미지 캐시" value="38.1 MB" divider />
                    <Press scale={0.98} onPress={handleClearCache} style={[styles.row, styles.divider]}>
                        <IconTile icon="trash-outline" />
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>캐시 삭제</Text>
                            <Text style={styles.rowSub}>캐시를 삭제하면 앱 성능이 일시적으로 느려질 수 있습니다.</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={V4.ink4} />
                    </Press>
                </Card>
            </Animated.View>

            {/* 4. 앱 정보 */}
            <Animated.View entering={rise(3)}>
                <Text style={styles.section}>앱 정보</Text>
                <Card padding={0}>
                    <InfoRow label="버전" value="1.0.0" />
                    <InfoRow label="빌드" value="2026.03.16" divider />
                    <InfoRow label="최신 버전" value="최신 상태" divider />
                </Card>
            </Animated.View>

            {/* 5. 오픈소스 라이선스 */}
            <Animated.View entering={rise(4)}>
                <Card padding={0}>
                    <Press scale={0.98} style={styles.row}>
                        <IconTile icon="document-text-outline" />
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>라이선스 보기</Text>
                            <Text style={styles.rowSub}>이 앱에서 사용된 오픈소스 라이브러리 정보</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={V4.ink4} />
                    </Press>
                </Card>
            </Animated.View>

            <Text style={styles.copyright}>레이스 챌린지 앱{"\n"}© 2026 Race Challenge. All rights reserved.</Text>
        </Screen>
    );
}

function IconTile({ icon }: { icon: IconName }) {
    return (
        <View style={styles.iconTile}>
            <Ionicons name={icon} size={18} color={V4.ink} />
        </View>
    );
}

function InfoRow({ label, value, divider }: { label: string; value: string; divider?: boolean }) {
    return (
        <View style={[styles.infoRow, divider && styles.divider]}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
    );
}

/** 고른 언어에만 빨간 체크가 튀어나온다 */
function LanguageItem({ label, selected, onPress, divider }: any) {
    return (
        <Press scale={0.98} haptic="select" onPress={onPress} style={[styles.row, divider && styles.divider]}>
            <Text style={[styles.flex, styles.rowTitle, !selected && styles.langOff]}>{label}</Text>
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
    langOff: { fontFamily: 'Pretendard', color: V4.ink2 },

    check: {
        width: 22, height: 22, borderRadius: 11, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    checkOff: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: V4.ink4 },

    infoRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingVertical: 14,
    },
    infoLabel: { ...T.small, color: V4.ink3 },
    infoValue: { ...T.bodyB, fontSize: 14, color: V4.ink },

    copyright: { ...T.caption, color: V4.ink4, textAlign: 'center', marginTop: 8, lineHeight: 18 },
});
