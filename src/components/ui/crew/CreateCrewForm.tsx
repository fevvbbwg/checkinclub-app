import React from 'react';
import {
    View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
    TextInput, ScrollView, Platform, Switch
} from 'react-native';

const CATEGORIES = [
    { id: '운동', icon: '💪', desc: '건강한 몸 만들기' },
    { id: '독서', icon: '📚', desc: '지식과 사고력 향상' },
    { id: '재테크', icon: '💰', desc: '경제적 자유 달성' },
    { id: '창작', icon: '🎨', desc: '창의적 작품 만들기' },
    { id: '멘탈케어', icon: '🧘', desc: '스트레스 관리' },
    { id: '직접입력', icon: '✏️', desc: '나만의 카테고리' },
];

const DURATIONS = [30, 50, 100, 365];

export default function CreateCrewForm(props: any) {

    const progressWidth = `${(props.currentStep / 3) * 100}%` as any;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={props.handlePrevStep} style={styles.backButton}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>새로운 크루 만들기</Text>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.progressContainer}>
                <Text style={styles.stepText}>STEP {props.currentStep} / 3</Text>
                <Text style={styles.percentText}>{Math.round((props.currentStep / 3) * 100)}%</Text>
            </View>
            <View style={styles.progressBarBase}>
                <View style={[styles.progressBarFill, { width: progressWidth }]} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {props.currentStep === 1 && (
                    <View style={styles.stepSection}>
                        <Text style={styles.mainTitle}>어떤 분야의 목표인가요?</Text>
                        <Text style={styles.subTitle}>카테고리를 선택하면 맞춤 추천을 받을 수 있어요</Text>

                        <View style={styles.iconCircle}>
                            <Text style={styles.iconCircleText}>📷</Text>
                        </View>

                        <View style={styles.categoryGrid}>
                            {CATEGORIES.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[styles.categoryCard, props.category === cat.id && styles.categoryCardActive]}
                                    onPress={() => props.setCategory(cat.id)}
                                >
                                    <Text style={styles.catIcon}>{cat.icon}</Text>
                                    <Text style={[styles.catTitle, props.category === cat.id && styles.activeText]}>{cat.id}</Text>
                                    <Text style={styles.catDesc}>{cat.desc}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {props.category === '직접입력' && (
                            <View style={styles.customInputContainer}>
                                <Text style={styles.inputLabel}>✏️ 나만의 카테고리 입력</Text>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="예: 요리, 사진 촬영 등"
                                    placeholderTextColor="#7A879E"
                                    value={props.customCategory}
                                    onChangeText={props.setCustomCategory}
                                    autoFocus={true}
                                />
                            </View>
                        )}
                    </View>
                )}


                {props.currentStep === 2 && (
                    <View style={styles.stepSection}>
                        <Text style={styles.mainTitle}>크루 이름과 기간을 정하세요 </Text>
                        <Text style={styles.subTitle}>멤버들이 함께 공유할 크루 정보예요</Text>

                        <Text style={styles.inputLabel}> 크루 이름</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="예: 아침 6시 기상 100일 챌린지"
                            placeholderTextColor="#7A879E"
                            value={props.crewName}
                            onChangeText={props.setCrewName}
                        />

                        <Text style={styles.inputLabel}> 도전 기간</Text>
                        <View style={styles.durationGrid}>
                            {DURATIONS.map((days) => (
                                <TouchableOpacity
                                    key={days}
                                    style={[styles.durationCard, props.duration === days && styles.durationCardActive]}
                                    onPress={() => props.setDuration(days)}
                                >
                                    <Text style={[styles.durationNumber, props.duration === days && styles.activeText]}>{days}</Text>
                                    <Text style={[styles.durationUnit, props.duration === days && styles.activeText]}>일</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.datePickerContainer}>
                            <View style={styles.dateBox}>
                                <Text style={styles.dateLabel}>시작일</Text>
                                <Text style={styles.dateValue}>오늘부터 바로!</Text>
                            </View>
                            <Text style={styles.dateArrow}>→</Text>
                            <View style={styles.dateBox}>
                                <Text style={styles.dateLabel}>종료일</Text>
                                <Text style={styles.dateValue}>{props.duration}일 뒤</Text>
                            </View>
                        </View>
                    </View>
                )}

                {props.currentStep === 3 && (
                    <View style={styles.stepSection}>
                        <Text style={styles.mainTitle}>마지막 설정이에요! 🏁</Text>
                        <Text style={styles.subTitle}>크루 공개 여부를 선택하세요</Text>

                        <View style={styles.summaryCard}>
                            <Text style={styles.summaryIcon}></Text>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.summaryCategory}>{props.category === '직접입력' ? props.customCategory : props.category}</Text>
                                <Text style={styles.summaryName}>{props.crewName}</Text>
                            </View>
                        </View>

                        <View style={styles.privacyCard}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.privacyTitle}>크루 공개 설정</Text>
                                <Text style={styles.privacyDesc}>누구나 크루를 찾고 가입할 수 있어요</Text>
                            </View>
                            <Switch
                                trackColor={{ false: '#2A3441', true: '#E53935' }}
                                thumbColor={'#FFFFFF'}
                                onValueChange={props.setIsPublic}
                                value={props.isPublic}
                            />
                        </View>

                        <View style={styles.infoCard}>
                            <Text style={styles.infoText}>💡 Tip: 생성 완료 후, AI가 개인별 맞춤 행동을 추천해 줄 거예요!</Text>
                        </View>
                    </View>
                )}

            </ScrollView>

            <View style={styles.footer}>
                {props.currentStep < 3 ? (
                    <TouchableOpacity style={styles.nextButton} onPress={props.handleNextStep}>
                        <Text style={styles.nextButtonText}>다음 단계 →</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={styles.submitButton} onPress={props.handleCreateCrew}>
                        <Text style={styles.submitButtonText}>Start the Race</Text>
                    </TouchableOpacity>
                )}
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
    progressContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 8 },
    stepText: { color: '#A0AAB5', fontSize: 12, fontWeight: 'bold' },
    percentText: { color: '#E53935', fontSize: 12, fontWeight: 'bold' },
    progressBarBase: { height: 4, backgroundColor: '#2A3441', marginHorizontal: 20, borderRadius: 2, overflow: 'hidden' },
    progressBarFill: { height: '100%', backgroundColor: '#E53935' },
    scrollContent: { padding: 20, paddingBottom: 100 },
    stepSection: { flex: 1, marginTop: 10 },
    mainTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
    subTitle: { color: '#A0AAB5', fontSize: 14, marginBottom: 30 },
    iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
    iconCircleText: { fontSize: 32 },
    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    categoryCard: { width: '48%', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, padding: 16, marginBottom: 16, alignItems: 'center' },
    categoryCardActive: { borderColor: '#E53935', backgroundColor: 'rgba(229, 57, 53, 0.1)' },
    catIcon: { fontSize: 32, marginBottom: 10 },
    catTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    catDesc: { color: '#A0AAB5', fontSize: 11, textAlign: 'center' },
    activeText: { color: '#E53935', textShadowColor: '#E53935', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5 },
    customInputContainer: { marginTop: 10, marginBottom: 10 },
    inputLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 10, marginTop: 10 },
    textInput: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, color: '#FFFFFF', padding: 16, fontSize: 16, marginBottom: 30 },
    durationGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
    durationCard: { width: '48%', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, paddingVertical: 24, alignItems: 'center', marginBottom: 16 },
    durationCardActive: { borderColor: '#E53935', backgroundColor: 'rgba(229, 57, 53, 0.1)' },
    durationNumber: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold' },
    durationUnit: { color: '#A0AAB5', fontSize: 14, marginTop: 4 },
    datePickerContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, padding: 16 },
    dateBox: { flex: 1 },
    dateLabel: { color: '#A0AAB5', fontSize: 12, marginBottom: 4 },
    dateValue: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
    dateArrow: { color: '#7A879E', fontSize: 20, marginHorizontal: 16 },
    summaryCard: { flexDirection: 'row', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, padding: 20, alignItems: 'center', marginBottom: 20 },
    summaryIcon: { fontSize: 40, marginRight: 16 },
    summaryCategory: { color: '#E53935', fontSize: 12, fontWeight: 'bold', marginBottom: 4 },
    summaryName: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
    privacyCard: { flexDirection: 'row', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, padding: 20, alignItems: 'center', marginBottom: 20 },
    privacyTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    privacyDesc: { color: '#A0AAB5', fontSize: 12 },
    infoCard: { backgroundColor: 'rgba(122, 135, 158, 0.1)', borderRadius: 8, padding: 16 },
    infoText: { color: '#A0AAB5', fontSize: 13, lineHeight: 20 },
    footer: { padding: 20, backgroundColor: '#11151C', borderTopWidth: 1, borderTopColor: '#2A3441' },
    nextButton: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, paddingVertical: 16, alignItems: 'center' },
    nextButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
    submitButton: { backgroundColor: '#E53935', borderRadius: 8, paddingVertical: 16, alignItems: 'center', ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    submitButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
});
