import React from 'react';
import {
    View, Text, StyleSheet, SafeAreaView,
    TouchableOpacity, TextInput, ScrollView,
    Image, Dimensions, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';

const { width } = Dimensions.get('window');

const CATEGORIES = ['전체', '운동', '독서', '명상', '개인 성장', '건강', '외국어', '공부'];

export default function FindCrewView(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const safeCrews = Array.isArray(props.crews) ? props.crews : [];

    const getStatusInfo = (status?: string) => {
        switch (status) {
            case 'RECRUITING':
                return { label: '모집 중', color: C.primary, bg: C.primaryGlow, icon: 'megaphone-outline' };
            case 'IN_PROGRESS':
                return { label: '진행 중', color: C.text100, bg: C.bg500, icon: 'flame-outline' };
            case 'COMPLETED':
                return { label: '모집 마감', color: C.text400, bg: C.bg400, icon: 'lock-closed-outline' };
            default:
                return { label: '모집 중', color: C.primary, bg: C.primaryGlow, icon: 'megaphone-outline' };
        }
    };

    const getFullImageUrl = (url?: string) => {
        if (!url) return 'https://via.placeholder.com/300x150/1A212D/A0AAB5?text=Check-In+Club';
        if (url.startsWith('http')) return url;
        
        // 백엔드 정적 리소스 매핑 규칙 반영 (/images/checkins/파일명)
        const baseUrl = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        
        // /uploads/ 경로로 넘어올 경우 /images/ 경로로 치환 방어 코드
        path = path.replace(/^\/uploads\//, '/images/');
        
        return `${baseUrl}${path}`;
    };

    const renderCrewCard = (crew: any, isHorizontal = false, isMyCrew = false) => {
        const isJoined =
            isMyCrew ||
            props.myJoinedCrews?.some((joinedCrew: any) => joinedCrew.crewId === crew.crewId);

        const statusInfo = getStatusInfo(crew.status);
        const fillPercent = crew.maxMembers > 0 ? (crew.currentMembersCount / crew.maxMembers) * 100 : 0;

        return (
            <View key={crew.crewId} style={[
                styles.card,
                isHorizontal && styles.horizontalCard,
                { backgroundColor: C.bg300, borderColor: C.border100 },
                theme.shadows.card,
            ]}>
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: getFullImageUrl(crew.coverImageUrl) }}
                        style={styles.cardImage}
                    />
                    <View style={styles.imageOverlay} />
                    
                    {/* 상태 배지 (절대 위치) */}
                    <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg, borderColor: statusInfo.color + '40' }]}>
                        <Ionicons name={statusInfo.icon as any} size={12} color={statusInfo.color} />
                        <Text style={[S.caption, { color: statusInfo.color, fontWeight: '700', marginLeft: Spacing.xs }]}>
                            {statusInfo.label}
                        </Text>
                    </View>
                </View>

                <View style={{ padding: Spacing.lg }}>
                    <Text style={[S.h4, { marginBottom: Spacing.xs }]} numberOfLines={1}>
                        {crew.crewName}
                    </Text>
                    <Text style={[S.bodyS, { marginBottom: Spacing.lg, color: C.text400, minHeight: 40 }]} numberOfLines={2}>
                        {crew.progress || '새로운 크루 목표를 향해 달리는 중'}
                    </Text>

                    {/* 세련된 프로그레스 바 영역 */}
                    <View style={{ marginBottom: Spacing.lg }}>
                        <View style={[S.rowBetween, { marginBottom: Spacing.xs }]}>
                            <View style={S.rowCenter}>
                                <Ionicons name="people" size={14} color={C.text300} />
                                <Text style={[S.caption, { color: C.text300, marginLeft: Spacing.xs }]}>멤버 현황</Text>
                            </View>
                            <Text style={[S.caption, { color: C.text100, fontWeight: '700' }]}>
                                {crew.currentMembersCount} <Text style={{ color: C.text500 }}>/ {crew.maxMembers}</Text>
                            </Text>
                        </View>
                        <View style={[styles.progressBarBg, { backgroundColor: C.bg500 }]}>
                            <View style={[styles.progressBarFill, { backgroundColor: statusInfo.color, width: `${Math.min(fillPercent, 100)}%` }]} />
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[
                            S.btnPrimary, 
                            { 
                                height: 44, 
                                backgroundColor: isJoined ? C.bg400 : C.primary,
                                borderColor: isJoined ? C.border100 : C.primaryBorder
                            }, 
                            !isJoined && theme.shadows.red
                        ]}
                        onPress={() => props.handleCrewPress(crew.crewId)}
                    >
                        <Text style={[S.btnPrimaryText, isJoined && { color: C.text300 }]}>
                            {isJoined ? '내 크루 보기' : '미리보기 및 가입'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    const renderFindContent = () => (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* 상단 검색 영역 */}
            <View style={[S.inputWrapper, { marginBottom: Spacing.lg }]}>
                <View style={[styles.searchBox, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                    <Ionicons name="search" size={20} color={C.text400} style={{ marginRight: Spacing.sm }} />
                    <TextInput
                        style={[S.input, { flex: 1, borderWidth: 0, paddingHorizontal: 0, height: 44, backgroundColor: 'transparent' }]}
                        placeholder="어떤 크루를 찾으시나요?"
                        placeholderTextColor={C.text500}
                        value={props.searchKeyword}
                        onChangeText={props.setSearchKeyword}
                    />
                </View>
            </View>

            {/* 초대코드 섹션 (접은듯한 아코디언 혹은 간결한 바) */}
            <View style={[styles.inviteJoinBox, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                <View style={S.rowBetween}>
                    <View style={S.rowCenter}>
                        <Ionicons name="mail-open-outline" size={18} color={C.primary} style={{ marginRight: Spacing.sm }} />
                        <Text style={[S.h6, { color: C.text100 }]}>초대코드로 가입</Text>
                    </View>
                </View>
                <View style={[S.rowBetween, { marginTop: Spacing.md }]}>
                    <TextInput
                        style={[S.input, { flex: 1, height: 44, marginRight: Spacing.sm }]}
                        placeholder="코드를 입력하세요"
                        placeholderTextColor={C.text500}
                        value={props.inviteCode}
                        onChangeText={props.setInviteCode}
                    />
                    <TouchableOpacity
                        style={[S.btnPrimary, { width: 80, height: 44 }]}
                        onPress={props.handleJoinByInvite}
                    >
                        <Text style={S.btnPrimaryText}>확인</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* 카테고리 칩 */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.xl }}>
                {CATEGORIES.map((cat, idx) => (
                    <TouchableOpacity
                        key={idx}
                        style={[
                            styles.catBadge, 
                            { backgroundColor: idx === 0 ? C.primaryGlow : C.bg300, borderColor: idx === 0 ? C.primaryBorder : C.border100 }
                        ]}
                    >
                        <Text style={[S.caption, { color: idx === 0 ? C.primary : C.text400, fontWeight: idx === 0 ? '700' : '500' }]}>{cat}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                <Text style={S.sectionTitle}>추천 경주단</Text>
                <TouchableOpacity>
                    <Text style={[S.caption, { color: C.text400 }]}>더보기</Text>
                </TouchableOpacity>
            </View>
            
            {props.loading ? (
                <ActivityIndicator color={C.primary} style={{ marginVertical: 40 }} />
            ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.xl, paddingRight: Spacing.xl }}>
                    {safeCrews.slice(0, 5).map((crew: any) => renderCrewCard(crew, true, false))}
                </ScrollView>
            )}

            <Text style={[S.sectionTitle, { marginTop: Spacing.md }]}>인기 경주단</Text>
            {safeCrews.map((crew: any) => renderCrewCard(crew, false, false))}

            <TouchableOpacity style={[styles.createBtn, { backgroundColor: C.bg300, borderColor: C.border100 }]} onPress={props.handleCreateCrew}>
                <Ionicons name="add-circle-outline" size={20} color={C.text300} />
                <Text style={[S.body, { color: C.text300, fontWeight: '700', marginLeft: Spacing.sm }]}>새로운 경주단 만들기</Text>
            </TouchableOpacity>
        </ScrollView>
    );

    const renderMyContent = () => (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {props.loading ? (
                <ActivityIndicator color={C.primary} style={{ marginTop: 50 }} />
            ) : safeCrews.length > 0 ? (
                safeCrews.map((crew: any) => renderCrewCard(crew, false, true))
            ) : (
                <View style={S.emptyBox}>
                    <Ionicons name="flag-outline" size={40} color={C.text400} />
                    <Text style={[S.body, { color: C.text300, marginTop: Spacing.md }]}>가입된 경주단이 없습니다.</Text>
                </View>
            )}

            <TouchableOpacity style={[styles.createBtn, { backgroundColor: C.bg300, borderColor: C.border100 }]} onPress={props.handleCreateCrew}>
                <Ionicons name="add-circle-outline" size={20} color={C.text300} />
                <Text style={[S.body, { color: C.text300, fontWeight: '700', marginLeft: Spacing.sm }]}>새로운 경주단 만들기</Text>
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

            <View style={[styles.tabContainer, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                {(['my', 'find'] as const).map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[
                            styles.tabBtn, 
                            props.activeTab === tab && { backgroundColor: C.bg200, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } }
                        ]}
                        onPress={() => props.setActiveTab(tab)}
                    >
                        <Text style={[S.caption, { color: props.activeTab === tab ? C.primary : C.text400, fontWeight: props.activeTab === tab ? '700' : '500' }]}>
                            {tab === 'my' ? '내 크루 목록' : '새로운 크루 찾기'}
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
    tabContainer: { flexDirection: 'row', marginHorizontal: Spacing.xl, marginBottom: Spacing.xl, borderRadius: Radius.lg, padding: 4 },
    tabBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: Radius.md },
    scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 180 },
    catBadge: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.full, borderWidth: 1, marginRight: Spacing.sm },
    
    searchBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: Spacing.md },
    inviteJoinBox: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, marginBottom: Spacing.xxl },

    card: { borderRadius: Radius.xl, borderWidth: 1, marginBottom: Spacing.xl, overflow: 'hidden' },
    horizontalCard: { width: width * 0.75, marginRight: Spacing.lg, marginBottom: Spacing.xs },
    
    imageContainer: {
        position: 'relative',
        width: '100%',
        height: 140,
    },
    cardImage: { width: '100%', height: '100%' },
    imageOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)', 
    },
    statusBadge: { 
        position: 'absolute', 
        top: Spacing.md, 
        left: Spacing.md, 
        paddingHorizontal: Spacing.sm, 
        paddingVertical: 4, 
        borderRadius: Radius.sm, 
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center'
    },
    
    progressBarBg: {
        height: 6,
        borderRadius: 3,
        width: '100%',
        overflow: 'hidden'
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 3,
    },

    createBtn: { 
        flexDirection: 'row', 
        justifyContent: 'center', 
        borderRadius: Radius.lg, 
        borderWidth: 1, 
        paddingVertical: Spacing.lg, 
        alignItems: 'center', 
        marginTop: Spacing.sm, 
        marginBottom: Spacing.xxxl 
    },
});
