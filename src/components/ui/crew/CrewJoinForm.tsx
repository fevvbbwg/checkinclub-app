import React from 'react';
import {
    View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
    ScrollView, Platform, Image
} from 'react-native';

export default function CrewJoinForm(props: any) {
    const levels = ['초보자예요 🐣', '어느정도 해봤어요 🏃', '자신 있어요! 🔥'];
    const commitments = ['가볍게 참여할래요', '주 3~4회 할게요', '매일매일 빡세게!'];

    return (
        <SafeAreaView style={styles.container}>
            {/* 상단 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={props.handleBack} style={styles.backButton}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>크루 가입하기</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* 크루 정보 미리보기 카드 */}
                <View style={styles.crewPreviewCard}>
                    <View style={styles.crewImagePlaceholder}>
                        <Text style={styles.imageIcon}></Text>
                    </View>
                    <View style={styles.badgeRow}>
                        <Text style={styles.badgeText}>{props.crewInfo.category}</Text>
                        <Text style={styles.badgeText}>{props.crewInfo.duration}</Text>
                        <Text style={styles.badgeText}>👥 {props.crewInfo.memberCount}명 참여중</Text>
                    </View>
                    <Text style={styles.crewTitle}>{props.crewInfo.title}</Text>
                    <Text style={styles.crewDesc}>{props.crewInfo.desc}</Text>
                </View>

                {/* AI 사전 설문 섹션 */}
                <View style={styles.surveySection}>
                    <Text style={styles.surveyMainTitle}>가입 전, AI 코치가 분석해 드릴게요 </Text>
                    <Text style={styles.surveySubTitle}>나에게 꼭 맞는 행동 추천을 위해 아래 질문에 답해주세요.</Text>

                    {/* 질문 1 */}
                    <Text style={styles.questionText}>Q1. 이 분야에 대한 나의 현재 수준은?</Text>
                    <View style={styles.chipGrid}>
                        {levels.map((item, idx) => (
                            <TouchableOpacity
                                key={idx}
                                style={[styles.chipButton, props.level === item && styles.chipActive]}
                                onPress={() => props.setLevel(item)}
                            >
                                <Text style={[styles.chipText, props.level === item && styles.chipTextActive]}>{item}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* 질문 2 */}
                    <Text style={styles.questionText}>Q2. 이번 경주에 임하는 나의 각오는?</Text>
                    <View style={styles.chipGrid}>
                        {commitments.map((item, idx) => (
                            <TouchableOpacity
                                key={idx}
                                style={[styles.chipButton, props.commitment === item && styles.chipActive]}
                                onPress={() => props.setCommitment(item)}
                            >
                                <Text style={[styles.chipText, props.commitment === item && styles.chipTextActive]}>{item}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

            </ScrollView>

            {/* 하단 가입 버튼 */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.submitButton} onPress={props.handleJoinSubmit}>
                    <Text style={styles.submitButtonText}>크루 합류 및 행동 설계받기 </Text>
                </TouchableOpacity>
            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#11151C' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
    backButton: { width: 40, height: 40, justifyContent: 'center' },
    backButtonText: { color: '#FFFFFF', fontSize: 24 },
    headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
    scrollContent: { padding: 20, paddingBottom: 100 },

    crewPreviewCard: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 16, padding: 20, marginBottom: 30 },
    crewImagePlaceholder: { width: '100%', height: 120, backgroundColor: '#2A3441', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    imageIcon: { fontSize: 48 },
    badgeRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
    badgeText: { color: '#E53935', fontSize: 12, fontWeight: 'bold', backgroundColor: 'rgba(229, 57, 53, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginRight: 8, overflow: 'hidden' },
    crewTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
    crewDesc: { color: '#A0AAB5', fontSize: 14, lineHeight: 22 },

    surveySection: { flex: 1 },
    surveyMainTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
    surveySubTitle: { color: '#A0AAB5', fontSize: 13, marginBottom: 24 },
    questionText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginBottom: 12 },
    chipGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 24 },
    chipButton: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, marginRight: 10, marginBottom: 10 },
    chipActive: { borderColor: '#E53935', backgroundColor: 'rgba(229, 57, 53, 0.1)' },
    chipText: { color: '#A0AAB5', fontSize: 14, fontWeight: 'bold' },
    chipTextActive: { color: '#E53935', textShadowColor: '#E53935', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5 },

    footer: { padding: 20, backgroundColor: '#11151C', borderTopWidth: 1, borderTopColor: '#2A3441' },
    submitButton: { backgroundColor: '#E53935', borderRadius: 8, paddingVertical: 16, alignItems: 'center', ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    submitButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
});
