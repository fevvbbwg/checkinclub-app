import React from 'react';
import {
    View, Text, StyleSheet, SafeAreaView,
    TouchableOpacity, TextInput, ScrollView,
    Image, Dimensions, ActivityIndicator
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';

const { width } = Dimensions.get('window');

const CATEGORIES = ['전체', '운동', '독서', '명상', '개인 성장', '건강', '외국어', '공부'];

export default function FindCrewForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    // 💡 방어 코드: props.crews가 없을 경우 빈 배열로 초기화
    const safeCrews = Array.isArray(props.crews) ? props.crews : [];

    const renderCrewCard = (crew: any, isHorizontal = false, isMyCrew = false) => (
        <View key={crew.crewId} style={[
            styles.card,
            isHorizontal && styles.horizontalCard,
            { backgroundColor: C.bg300, borderColor: C.border100 },
            theme.shadows.card,
        ]}>
            <Image
                source={{ uri: crew.coverImageUrl || 'https://via.placeholder.com/300x150/1A212D/A0AAB5?text=Check-In+Club' }}
                style={styles.cardImage}
            />

            <View style={{ padding: Spacing.lg }}>
                <Text style={[S.h4, { marginBottom: Spacing.xs }]}>{crew.crewName}</Text>
                <Text style={[S.bodyS, { marginBottom: Spacing.md, color: C.text400 }]}>
                    {crew.progress || '새로운 목표를 향해 달리는 중'}
                </Text>

                <View style={[S.rowCenter, { marginBottom: Spacing.lg }]}>
                    <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                        👤 {crew.currentMembersCount} / {crew.maxMembers} 멤버 참여 중
                    </Text>
                </View>

                <TouchableOpacity
                    style={[S.btnPrimary, { height: 44 }, theme.shadows.red]}
                    onPress={() => props.handleCrewPress(crew.crewId)}
                >
                    <Text style={S.btnPrimaryText}>
                        {isMyCrew ? '크루 확인하기' : '모임 들어가기'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderFindContent = () => (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <View style={[S.inputWrapper]}>
                <TextInput
                    style={[S.input]}
                    placeholder="경주단 검색"
                    placeholderTextColor={C.text500}
                    value={props.searchKeyword}
                    onChangeText={props.setSearchKeyword}
                />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.xxl }}>
                {CATEGORIES.map((cat, idx) => (
                    <TouchableOpacity
                        key={idx}
                        style={[styles.catBadge, { backgroundColor: C.bg300, borderColor: idx === 0 ? C.primary : C.border100 }]}
                    >
                        <Text style={[S.caption, { color: idx === 0 ? C.primary : C.text400, fontWeight: '600' }]}>{cat}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <Text style={S.sectionTitle}>추천 경주단</Text>
            {props.loading ? (
                <ActivityIndicator color={C.primary} style={{ marginVertical: 20 }} />
            ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
                    {/* 💡 safeCrews 사용 */}
                    {safeCrews.map((crew: any) => renderCrewCard(crew, true, false))}
                </ScrollView>
            )}

            <Text style={S.sectionTitle}>인기 경주단</Text>
            {/* 💡 safeCrews 사용 */}
            {safeCrews.map((crew: any) => renderCrewCard(crew, false, false))}

            <TouchableOpacity style={[styles.createBtn, { backgroundColor: C.bg300, borderColor: C.border100 }]} onPress={props.handleCreateCrew}>
                <Text style={[S.body, { color: C.text300, fontWeight: '700' }]}>+ 새로운 경주단 만들기</Text>
            </TouchableOpacity>
        </ScrollView>
    );

    const renderMyContent = () => (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {props.loading ? (
                <ActivityIndicator color={C.primary} style={{ marginTop: 50 }} />
            ) : safeCrews.length > 0 ? (
                // 💡 safeCrews 사용
                safeCrews.map((crew: any) => renderCrewCard(crew, false, true))
            ) : (
                <View style={{ alignItems: 'center', marginTop: 50 }}>
                    <Text style={[S.body, { color: C.text500 }]}>가입된 경주단이 없습니다.</Text>
                </View>
            )}

            <TouchableOpacity style={[styles.createBtn, { backgroundColor: C.bg300, borderColor: C.border100 }]} onPress={props.handleCreateCrew}>
                <Text style={[S.body, { color: C.text300, fontWeight: '700' }]}>+ 새로운 경주단 만들기</Text>
            </TouchableOpacity>
        </ScrollView>
    );

    return (
        <SafeAreaView style={S.screen}>
            <View style={[S.rowBetween, styles.header]}>
                <Text style={[S.h3, { letterSpacing: 0.5 }]}>
                    <Text style={S.textRed}>CHECK-IN</Text> CLUB
                </Text>
                <View style={[styles.profileCircle, { backgroundColor: C.primary }]}>
                    <Text style={{ color: '#fff', fontWeight: 'bold' }}>P</Text>
                </View>
            </View>

            <View style={[styles.tabContainer, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                {(['my', 'find'] as const).map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tabBtn, props.activeTab === tab && { backgroundColor: C.primary }]}
                        onPress={() => props.setActiveTab(tab)}
                    >
                        <Text style={[S.caption, { color: props.activeTab === tab ? '#fff' : C.text400, fontWeight: '700' }]}>
                            {tab === 'my' ? '내 크루' : '크루 찾기'}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {props.activeTab === 'my' ? renderMyContent() : renderFindContent()}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md },
    profileCircle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
    tabContainer: { flexDirection: 'row', marginHorizontal: Spacing.xl, marginBottom: Spacing.xl, borderWidth: 1, borderRadius: Radius.md, padding: Spacing.xs, overflow: 'hidden' },
    tabBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: Radius.sm },
    scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 180 },
    catBadge: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.full, borderWidth: 1, marginRight: Spacing.sm },
    card: { borderRadius: Radius.lg, borderWidth: 1, marginBottom: Spacing.lg, overflow: 'hidden' },
    horizontalCard: { width: width * 0.7, marginRight: Spacing.lg, marginBottom: Spacing.sm },
    cardImage: { width: '100%', height: 120 },
    matchBadge: { position: 'absolute', top: 100, right: Spacing.md, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: Radius.sm, borderWidth: 1 },
    createBtn: { borderRadius: Radius.lg, borderWidth: 1, paddingVertical: Spacing.lg, alignItems: 'center', marginTop: Spacing.sm, marginBottom: Spacing.xxxl },
});
