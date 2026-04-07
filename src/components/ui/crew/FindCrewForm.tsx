import React from 'react';
import {
    View, Text, StyleSheet, SafeAreaView,
    TouchableOpacity, TextInput, ScrollView,
    Image, Dimensions,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';

const { width } = Dimensions.get('window');

const DUMMY_CREWS = [
    { id: 1, title: '30-Day 스쿼트', desc: 'Join 1.2k members building routines.', match: '94%', members: '+1.2k others', img: 'https://via.placeholder.com/300x150/1A212D/A0AAB5?text=Squat' },
    { id: 2, title: '얼리버드 코딩 마스터', desc: '아침 일찍 코딩 습관 기르기', match: '88%', members: '+450 others', img: 'https://via.placeholder.com/300x150/1A212D/A0AAB5?text=Coding' },
];

const CATEGORIES = ['전체', '운동', '독서', '명상', '개인 성장', '건강', '외국어', '공부'];

export default function FindCrewForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const renderCrewCard = (crew: any, isHorizontal = false) => (
        <View key={crew.id} style={[
            styles.card,
            isHorizontal && styles.horizontalCard,
            { backgroundColor: C.bg300, borderColor: C.border100 },
            theme.shadows.card,
        ]}>
            <Image source={{ uri: crew.img }} style={styles.cardImage} />
            {crew.match && (
                <View style={[styles.matchBadge, {
                    backgroundColor: C.bg300,
                    borderColor: C.primaryBorder,
                }]}>
                    <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                        {crew.match} MATCH
                    </Text>
                </View>
            )}
            <View style={{ padding: Spacing.lg }}>
                <Text style={[S.h4, { marginBottom: Spacing.xs }]}>{crew.title}</Text>
                <Text style={[S.bodyS, { marginBottom: Spacing.md }]}>{crew.desc}</Text>
                <View style={[S.rowCenter, { marginBottom: Spacing.lg }]}>
                    <View style={[styles.avatarCircle, { backgroundColor: C.text400 }]} />
                    <View style={[styles.avatarCircle, {
                        backgroundColor: C.text300,
                        marginLeft: -10,
                    }]} />
                    <Text style={[S.caption, { color: C.text400, marginLeft: Spacing.sm }]}>
                        {crew.members}
                    </Text>
                </View>
                <TouchableOpacity
                    style={[S.btnPrimary, { height: 44 }, theme.shadows.red]}
                    onPress={() => props.handleJoinCrew(crew.id)}
                >
                    <Text style={S.btnPrimaryText}>모임 들어가기</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderFindContent = () => (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
        >
            <View style={[S.inputWrapper]}>
                <TextInput
                    style={[S.input]}
                    placeholder="경주단 검색"
                    placeholderTextColor={C.text500}
                    value={props.searchKeyword}
                    onChangeText={props.setSearchKeyword}
                />
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: Spacing.xxl }}
            >
                {CATEGORIES.map((cat, idx) => (
                    <TouchableOpacity
                        key={idx}
                        style={[styles.catBadge, {
                            backgroundColor: C.bg300,
                            borderColor: idx === 0 ? C.primary : C.border100,
                        }]}
                    >
                        <Text style={[S.caption, {
                            color: idx === 0 ? C.primary : C.text400,
                            fontWeight: '600',
                        }]}>
                            {cat}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <Text style={S.sectionTitle}>추천 경주단</Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: Spacing.md }}
            >
                {DUMMY_CREWS.map(crew => renderCrewCard(crew, true))}
            </ScrollView>

            <Text style={S.sectionTitle}>인기 경주단</Text>
            {DUMMY_CREWS.map(crew => renderCrewCard(crew))}

            <TouchableOpacity
                style={[styles.createBtn, {
                    backgroundColor: C.bg300,
                    borderColor: C.border100,
                }]}
                onPress={props.handleCreateCrew}
            >
                <Text style={[S.body, { color: C.text300, fontWeight: '700' }]}>
                    + 새로운 경주단 만들기
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );

    const renderMyContent = () => (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
        >
            {DUMMY_CREWS.map(crew => renderCrewCard(crew))}
            <TouchableOpacity
                style={[styles.createBtn, {
                    backgroundColor: C.bg300,
                    borderColor: C.border100,
                }]}
                onPress={props.handleCreateCrew}
            >
                <Text style={[S.body, { color: C.text300, fontWeight: '700' }]}>
                    + 새로운 경주단 만들기
                </Text>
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

            <View style={[styles.tabContainer, {
                backgroundColor: C.bg300,
                borderColor: C.border100,
            }]}>
                {(['my', 'find'] as const).map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[
                            styles.tabBtn,
                            props.activeTab === tab && { backgroundColor: C.primary },
                        ]}
                        onPress={() => props.setActiveTab(tab)}
                    >
                        <Text style={[
                            S.caption,
                            { color: props.activeTab === tab ? '#fff' : C.text400, fontWeight: '700' },
                        ]}>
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
    header: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
    },
    profileCircle: {
        width: 34, height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: Spacing.xl,
        marginBottom: Spacing.xl,
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.xs,
        overflow: 'hidden',
    },
    tabBtn: {
        flex: 1,
        paddingVertical: Spacing.md,
        alignItems: 'center',
        borderRadius: Radius.sm,
    },
    scrollContent: {
        paddingHorizontal: Spacing.xl,
        paddingBottom: 180,
    },
    catBadge: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.full,
        borderWidth: 1,
        marginRight: Spacing.sm,
    },
    card: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        marginBottom: Spacing.lg,
        overflow: 'hidden',
    },
    horizontalCard: {
        width: width * 0.7,
        marginRight: Spacing.lg,
        marginBottom: Spacing.sm,
    },
    cardImage: {
        width: '100%', height: 120,
    },
    matchBadge: {
        position: 'absolute',
        top: 100, right: Spacing.md,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        borderWidth: 1,
    },
    avatarCircle: {
        width: 22, height: 22,
        borderRadius: 11,
    },
    createBtn: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
        marginTop: Spacing.sm,
        marginBottom: Spacing.xxxl,
    },
});