/* 전체코드
import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
    TextInput, ScrollView, Image, Dimensions, Platform
} from 'react-native';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

const DUMMY_CREWS = [
    { id: 1, title: '30-Day 스쿼트', desc: 'Join 1.2k members building routines.', match: '94%', members: '+1.2k others', img: 'https://via.placeholder.com/300x150/1A212D/A0AAB5?text=Squat' },
    { id: 2, title: '얼리버드 코딩 마스터', desc: '아침 일찍 코딩 습관 기르기', match: '88%', members: '+450 others', img: 'https://via.placeholder.com/300x150/1A212D/A0AAB5?text=Coding' },
];

const CATEGORIES = ['전체', '운동', '독서', '명상', '개인 성장', '건강', '외국어', '공부'];

export default function FindCrewScreen() {
    const [activeTab, setActiveTab] = useState<'my' | 'find'>('my');
    const [searchKeyword, setSearchKeyword] = useState('');

    useEffect(() => {
        if (activeTab === 'find') {
            // [백엔드 연동] 추천/인기 크루 목록 호출
        } else {
            // [백엔드 연동] 내 크루 목록 호출
        }
    }, [activeTab]);

    const handleJoinCrew = (crewId: number) => {
        // [백엔드 연동] 가입 API 호출
        console.log(`${crewId}번 크루 가입 요청`);
    };

    const renderCrewCard = (crew: any, isHorizontal = false) => (
        <View key={crew.id} style={[styles.cardContainer, isHorizontal && styles.horizontalCard]}>
            <Image source={{ uri: crew.img }} style={styles.cardImage} />
            {crew.match && (
                <View style={styles.matchBadge}>
                    <Text style={styles.matchText}>{crew.match} MATCH</Text>
                </View>
            )}
            <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{crew.title}</Text>
                <Text style={styles.cardDesc}>{crew.desc}</Text>
                <View style={styles.memberInfo}>
                    <View style={styles.avatarCircle} />
                    <View style={[styles.avatarCircle, { marginLeft: -10 }]} />
                    <Text style={styles.memberText}>{crew.members}</Text>
                </View>
                <TouchableOpacity
                    style={styles.joinButton}
                    onPress={() => handleJoinCrew(crew.id)}
                >
                    <Text style={styles.joinButtonText}>모임 들어가기</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderFindCrewContent = () => (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search public squads"
                    placeholderTextColor="#7A879E"
                    value={searchKeyword}
                    onChangeText={setSearchKeyword}
                />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                {CATEGORIES.map((cat, idx) => (
                    <TouchableOpacity key={idx} style={[styles.categoryBadge, idx === 0 && styles.categoryBadgeActive]}>
                        <Text style={[styles.categoryText, idx === 0 && styles.categoryTextActive]}>{cat}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <Text style={styles.sectionTitle}>추천 경주단</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                {DUMMY_CREWS.map(crew => renderCrewCard(crew, true))}
            </ScrollView>

            <Text style={styles.sectionTitle}>인기 경주단</Text>
            {DUMMY_CREWS.map(crew => renderCrewCard(crew))}

            <TouchableOpacity style={styles.createButton}>
                <Text style={styles.createButtonText}>+ 새로운 경주단 만들기</Text>
            </TouchableOpacity>
        </ScrollView>
    );

    const renderMyCrewContent = () => (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {DUMMY_CREWS.map(crew => renderCrewCard(crew))}

            <TouchableOpacity style={styles.createButton}>
                <Text style={styles.createButtonText}>+ 새로운 경주단 만들기</Text>
            </TouchableOpacity>
        </ScrollView>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerLogo}>CheckInClub</Text>
                <TouchableOpacity style={styles.profileCircle}>
                    <Text style={styles.profileText}>P</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'my' && styles.activeTabButton]}
                    onPress={() => setActiveTab('my')}
                >
                    <Text style={[styles.tabText, activeTab === 'my' && styles.activeTabText]}>내 크루</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'find' && styles.activeTabButton]}
                    onPress={() => setActiveTab('find')}
                >
                    <Text style={[styles.tabText, activeTab === 'find' && styles.activeTabText]}>크루 찾기</Text>
                </TouchableOpacity>
            </View>

            {activeTab === 'my' ? renderMyCrewContent() : renderFindCrewContent()}

            <View style={styles.bottomNavContainer}>
                <TouchableOpacity style={styles.navTab} onPress={() => router.replace('/main/MainScreen')}>
                    <Text style={styles.navTabText}>홈</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navTab} onPress={() => router.replace('/Crew/FindCrewScreen')}>
                    <Text style={[styles.navTabText, styles.navTabActive]}>경주단</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navTab}>
                    <Text style={styles.navTabText}>AI 코치</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navTab}>
                    <Text style={styles.navTabText}>프로필</Text>
                </TouchableOpacity>
            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#11151C' },
    header: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 16, position: 'relative', marginBottom: 10 },
    headerLogo: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', textShadowColor: '#E53935', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
    profileCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#7A879E', position: 'absolute', right: 16, justifyContent: 'center', alignItems: 'center' },
    profileText: { color: '#11151C', fontWeight: 'bold', fontSize: 16 },
    tabContainer: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 20, borderWidth: 1, borderColor: '#2A3441', borderRadius: 8, overflow: 'hidden', backgroundColor: '#1A212D' },
    tabButton: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#1A212D' },
    activeTabButton: { backgroundColor: '#E53935' },
    tabText: { fontSize: 14, color: '#A0AAB5', fontWeight: '600' },
    activeTabText: { color: '#FFFFFF' },
    scrollContent: { paddingHorizontal: 16, paddingBottom: 100 },
    searchContainer: { marginBottom: 16 },
    searchInput: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 14, color: '#FFFFFF' },
    categoryScroll: { marginBottom: 24 },
    categoryBadge: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, height: 38, justifyContent: 'center' },
    categoryBadgeActive: { borderColor: '#E53935' },
    categoryText: { color: '#A0AAB5', fontSize: 13, fontWeight: '500' },
    categoryTextActive: { color: '#FFFFFF', textShadowColor: '#E53935', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 16, color: '#FFFFFF' },
    horizontalScroll: { marginBottom: 10 },
    cardContainer: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, marginBottom: 16, overflow: 'hidden', ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 8 }, android: { elevation: 4 } }) },
    horizontalCard: { width: width * 0.7, marginRight: 16, marginBottom: 8 },
    cardImage: { width: '100%', height: 120, backgroundColor: '#2A3441' },
    matchBadge: { position: 'absolute', top: 100, right: 12, backgroundColor: '#1A212D', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: '#E53935' },
    matchText: { color: '#E53935', fontSize: 10, fontWeight: 'bold', textShadowColor: '#E53935', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5 },
    cardContent: { padding: 16 },
    cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 6, color: '#FFFFFF' },
    cardDesc: { fontSize: 13, color: '#A0AAB5', marginBottom: 14, lineHeight: 18 },
    memberInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    avatarCircle: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#7A879E', borderWidth: 2, borderColor: '#1A212D' },
    memberText: { fontSize: 12, color: '#7A879E', marginLeft: 8 },
    joinButton: { backgroundColor: '#E53935', borderRadius: 8, paddingVertical: 12, alignItems: 'center', ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    joinButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
    createButton: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, paddingVertical: 16, alignItems: 'center', marginTop: 10, marginBottom: 30 },
    createButtonText: { color: '#A0AAB5', fontWeight: 'bold', fontSize: 16 },
    bottomNavContainer: { width: '100%', height: 80, backgroundColor: '#1A212D', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', position: 'absolute', bottom: 0, paddingBottom: 15 },
    navTab: { alignItems: 'center' },
    navTabText: { color: '#A0AAB5', fontSize: 12, fontWeight: 'bold' },
    navTabActive: { color: '#FFFFFF', textShadowColor: '#E53935', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
});
[전체 코드] */

import React from 'react';
import { useFindCrew } from '@hooks/crew/useFindCrew';
import FindCrewForm from '@components/ui/crew/FindCrewForm';

export default function FindCrewScreen() {

    const crewLogic = useFindCrew();


    return (
        <FindCrewForm {...crewLogic} />
    );
}
