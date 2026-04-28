import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator, Alert,
    Image, Modal,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import RaceProgressBar from '@/components/ui/progress/RaceProgressBar';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { useGoalFeed } from '@hooks/goal/useGoalFeed';
import { useGoalHeatmap } from '@hooks/goal/useGoalHeatmap';
import GoalHeatmap from '@components/ui/goal/GoalHeatmap';
import { resolveImageUrl } from '@utils/image';
import { useGoalDayTasks } from '@hooks/goal/useGoalDayTasks';
import CheckInModal from '@components/ui/checkin/CheckInModal';
import checkInService from "@services/checkinService";
import goalService from '@/services/goalService';
import type { RaceResultReport } from '@/types/goal';
import * as ImagePicker from 'expo-image-picker';




function formatDateTime(dateString?: string) {
    if (!dateString) return '';
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd} ${hh}:${min}`;
}

function getTaskActionButtonLabel(status?: string | null) {
    switch (status) {
        case 'COMPLETED':
            return '인증 보기';
        case 'MISSED':
            return '재설계 보기';
        case 'PENDING':
        default:
            return '체크인 하기';
    }
}
const MISSED_REASON_OPTIONS = [
    '시간이 부족했어요',
    '까먹었어요',
    '너무 피곤했어요',
    '난이도가 너무 높았어요',
    '상황이 맞지 않았어요',
    '저와 맞지 않는 행동인 것 같아요',
    '기타',
];

function formatDate(dateString?: string) {
    if (!dateString) return '';
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
}

function getTaskKindLabel(kind?: string | null) {
    return kind === 'MEASUREMENT' ? '측정형' : '수행형';
}

function getVerificationMethodLabel(method?: string | null) {
    switch (method) {
        case 'CHECK_ONLY': return '완료 체크';
        case 'TEXT_ONLY': return '텍스트 기록';
        case 'PHOTO_ONLY': return '사진 인증';
        case 'PHOTO_TEXT': return '사진 + 텍스트';
        case 'NUMERIC_ONLY': return '수치 입력';
        case 'NUMERIC_PHOTO': return '수치 + 사진';
        default: return method || '기본 인증';
    }
}

type GoalStatus = 'PENDING' | 'ACTIVE' | 'ENDED' | 'ACHIEVED';

function getGoalStatus(startDate?: string, targetDate?: string, completionRate?: number): GoalStatus {
    if (!startDate || !targetDate) return 'ACTIVE';
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(startDate); start.setHours(0, 0, 0, 0);
    const end = new Date(targetDate); end.setHours(0, 0, 0, 0);
    if (today < start) return 'PENDING';
    if (today > end) return (completionRate ?? 0) >= 100 ? 'ACHIEVED' : 'ENDED';
    return 'ACTIVE';
}


export default function GoalFeedScreen() {

    const { goalId, refreshed } = useLocalSearchParams<{ goalId: string; refreshed?: string }>();

    const parsedGoalId = Number(goalId);
    const [isCheckInModalVisible, setIsCheckInModalVisible] = useState(false);
    const [selectedTask, setSelectedTask] = useState<any | null>(null);
    const [note, setNote] = useState('');
    const [valueReported, setValueReported] = useState('');
    const [photo, setPhoto] = useState<string | null>(null);
    const [checkInSubmitting, setCheckInSubmitting] = useState(false);
    const [selectedFeedItem, setSelectedFeedItem] = useState<any | null>(null);
    const [isFeedDetailVisible, setIsFeedDetailVisible] = useState(false);

    const [selectedHeatmapDate, setSelectedHeatmapDate] = useState<string | null>(null);

    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const { data, loading, filter, setFilter, loadFeed } = useGoalFeed(parsedGoalId);
    const { heatmap, loading: heatmapLoading, loadHeatmap } = useGoalHeatmap(parsedGoalId);

    const goalStatus = getGoalStatus(data?.startDate, data?.targetDate, data?.completionRate);
    const todayStr = new Date().toISOString().slice(0, 10);
    const isSelectedToday = selectedHeatmapDate === todayStr;


    const [isTodayCheckInModalVisible, setIsTodayCheckInModalVisible] = useState(false);

    const openTodayCheckIn = () => {
        setSelectedHeatmapDate(todayStr);
        setIsTodayCheckInModalVisible(true);
    };

    const handleGoToAiRedesign = () => {
        router.push({
            pathname: '/ai/AiRecommendationScreen',
            params: {
                goalId: String(parsedGoalId),
                goalTitle: data?.goalTitle ?? '',
                mode: 'redesign',
            },
        });
    };

    const [isMissedReasonModalVisible, setIsMissedReasonModalVisible] = useState(false);
    const [selectedMissedTask, setSelectedMissedTask] = useState<any | null>(null);
    const [selectedMissedReason, setSelectedMissedReason] = useState<string | null>(null);

    const [raceResult, setRaceResult] = useState<RaceResultReport | null>(null);
    const [raceResultLoading, setRaceResultLoading] = useState(false);

    const {
        data: selectedDayTasks,
        loading: selectedDayTasksLoading,
        loadDayTasks,
    } = useGoalDayTasks(parsedGoalId, selectedHeatmapDate);

    useEffect(() => {
        if (refreshed === 'true') {
            loadFeed(filter);
            loadHeatmap();
            loadDayTasks();
        }
    }, [refreshed, filter, loadFeed, loadHeatmap, loadDayTasks]);

    useEffect(() => {
        if (goalStatus === 'ENDED' || goalStatus === 'ACHIEVED') {
            setRaceResultLoading(true);
            goalService.getRaceResult(parsedGoalId)
                .then(setRaceResult)
                .catch(() => {})
                .finally(() => setRaceResultLoading(false));
        }
    }, [goalStatus, parsedGoalId]);

    useEffect(() => {
        if (!heatmap || selectedHeatmapDate) return;

        const today = new Date().toISOString().slice(0, 10);
        const todayExists = heatmap.days.find((day) => day.date === today);

        if (todayExists) {
            setSelectedHeatmapDate(today);
            return;
        }

        if (heatmap.days.length > 0) {
            setSelectedHeatmapDate(heatmap.days[0].date);
        }
    }, [heatmap, selectedHeatmapDate]);

    const handleTaskActionPress = (task: any) => {
        if (task.status === 'COMPLETED') {
            const matchedFeedItem = filteredFeedItemsBySelectedDate.find(
                (item) =>
                    item.actionTitle === task.title ||
                    String(item.actionId ?? '') === String(task.actionId ?? '')
            );

            if (matchedFeedItem) {
                setSelectedFeedItem(matchedFeedItem);
                setIsFeedDetailVisible(true);
            }
            return;
        }

        if (task.status === 'MISSED') {
            setSelectedMissedTask(task);
            setSelectedMissedReason(null);
            setIsMissedReasonModalVisible(true);
            return;
        }

        setSelectedTask(task);
        setNote('');
        setValueReported('');
        setPhoto(null);
        setIsCheckInModalVisible(true);
    };

    const handleConfirmMissedReason = () => {
        if (!selectedMissedTask || !selectedMissedReason) return;

        setIsMissedReasonModalVisible(false);

        router.push({
            pathname: '/ai/AiRecommendationScreen',
            params: {
                goalTitle: data?.goalTitle  ?? '',
                goalId: String(parsedGoalId),
                mode: 'redesign',
                taskId: String(selectedMissedTask.taskId),
                reason: selectedMissedReason,
            },
        });

        setSelectedMissedTask(null);
        setSelectedMissedReason(null);
    };


    const handleCloseCheckInModal = () => {
        if (checkInSubmitting) return;
        setIsCheckInModalVisible(false);
        setSelectedTask(null);
        setNote('');
        setValueReported('');
        setPhoto(null);
    };
    const handleCloseMissedReasonModal = () => {
        setIsMissedReasonModalVisible(false);
        setSelectedMissedTask(null);
        setSelectedMissedReason(null);
    };

    const handleCloseFeedDetail = () => {
        setIsFeedDetailVisible(false);
        setSelectedFeedItem(null);
    };

    const handleSubmitCheckIn = async () => {
        if (!selectedTask) return;

        try {
            setCheckInSubmitting(true);

            const hasNumericInput = valueReported.trim() !== '';
            const numericValue = hasNumericInput ? Number(valueReported) : null;

            if (hasNumericInput && Number.isNaN(numericValue)) {
                console.error('숫자 입력값이 올바르지 않음');
                return;
            }

            await checkInService.checkInWithPhoto(
                selectedTask.taskId,
                note,
                photo,
                numericValue
            );

            handleCloseCheckInModal();

            await Promise.all([
                loadFeed(filter),
                loadHeatmap(),
                loadDayTasks(),
            ]);
        } catch (error) {
            console.error('체크인 제출 실패', error);
        } finally {
            setCheckInSubmitting(false);
        }
    };

    const handlePickImageFromLibrary = async () => {
        try {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                Alert.alert('권한 필요', '사진 라이브러리 접근 권한이 필요해요.');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 1,
            });

            if (!result.canceled && result.assets.length > 0) {
                setPhoto(result.assets[0].uri);
            }
        } catch (error) {
            console.error('갤러리 이미지 선택 실패', error);
            Alert.alert('오류', '사진을 불러오지 못했어요.');
        }
    };

    const handleTakePhoto = async () => {
        try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();

            if (!permission.granted) {
                Alert.alert('권한 필요', '카메라 권한이 필요해요.');
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                quality: 1,
            });

            if (!result.canceled && result.assets.length > 0) {
                setPhoto(result.assets[0].uri);
            }
        } catch (error) {
            console.error('카메라 촬영 실패', error);
            Alert.alert('오류', '사진 촬영에 실패했어요.');
        }
    };

    const handlePhotoPress = () => {
        Alert.alert(
            '사진 추가',
            '어떤 방식으로 사진을 추가할까요?',
            [
                { text: '카메라 촬영', onPress: handleTakePhoto },
                { text: '갤러리 선택', onPress: handlePickImageFromLibrary },
                { text: '취소', style: 'cancel' },
            ]
        );
    };

    const selectedHeatmapDay = useMemo(() => {
        if (!heatmap || !selectedHeatmapDate) return null;
        return heatmap.days.find((day) => day.date === selectedHeatmapDate) ?? null;
    }, [heatmap, selectedHeatmapDate]);

    const filteredFeedItemsBySelectedDate = useMemo(() => {
        if (!data?.feedItems) return [];
        if (!selectedHeatmapDate) return data.feedItems;

        return data.feedItems.filter((item) => {
            if (!item.checkinTime) return false;
            return item.checkinTime.slice(0, 10) === selectedHeatmapDate;
        });
    }, [data?.feedItems, selectedHeatmapDate]);

    if (loading || heatmapLoading) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.loadingBox}>
                    <ActivityIndicator size="large" color={C.primary} />
                    <Text style={S.loadingText}>목표 피드를 불러오는 중...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!data) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.emptyBox}>
                    <Ionicons name="flag-outline" size={34} color={C.text400} />
                    <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                        목표 피드를 불러오지 못했어요
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={
                    <RefreshControl
                        refreshing={loading || heatmapLoading || selectedDayTasksLoading}
                        onRefresh={() => {
                            loadFeed(filter);
                            loadHeatmap();
                            loadDayTasks();
                        }}
                        tintColor={C.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                <View
                    style={[
                        styles.heroCard,
                        {
                            backgroundColor: C.bg300,
                            borderColor: goalStatus === 'ACTIVE' ? C.primaryBorder
                                : goalStatus === 'ACHIEVED' ? 'rgba(245,158,11,0.4)'
                                : C.border100,
                        },
                        theme.shadows.card,
                    ]}
                >
                    {(() => {
                        const cfg = {
                            PENDING:  { icon: 'time-outline' as const,          label: '시작 대기중',   color: C.warning,  bg: C.warningBg,  border: C.warningBorder,  sub: `${formatDate(data.startDate)} 시작 예정` },
                            ACTIVE:   { icon: 'radio-button-on' as const,        label: '진행중',       color: C.success,  bg: C.successBg,  border: C.successBorder,  sub: data.daysRemaining > 0 ? `D-${data.daysRemaining}` : '오늘 마지막 날!' },
                            ENDED:    { icon: 'close-circle-outline' as const,   label: '기간 종료',    color: C.text400,  bg: C.bg400,      border: C.border200,      sub: `${data.completionRate}% 달성` },
                            ACHIEVED: { icon: 'trophy' as const,                 label: '목표 달성! 🏆', color: '#F59E0B', bg: C.warningBg,  border: 'rgba(245,158,11,0.35)', sub: '모든 목표를 달성했어요!' },
                        }[goalStatus];
                        return (
                            <View style={[styles.statusBanner, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
                                <Ionicons name={cfg.icon} size={13} color={cfg.color} />
                                <Text style={[styles.statusLabel, { color: cfg.color }]}>{cfg.label}</Text>
                                <Text style={[S.caption, { color: C.text400, marginLeft: 'auto' }]}>{cfg.sub}</Text>
                            </View>
                        );
                    })()}

                    <View style={[styles.heroTopRow, { marginTop: Spacing.md }]}>
                        <View style={[styles.heroIconBox, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                            <Ionicons name="flag-outline" size={22} color={C.primary} />
                        </View>

                        <View style={{ flex: 1, marginLeft: Spacing.md }}>
                            <Text style={[styles.goalTitle, { color: C.text100 }]}>
                                {data.goalTitle}
                            </Text>
                            {!!data.progressMessage && (
                                <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.xs, lineHeight: 20 }]}>
                                    {data.progressMessage}
                                </Text>
                            )}
                        </View>
                    </View>

                    <View
                        style={[
                            styles.periodHighlightBox,
                            { backgroundColor: C.bg400, borderColor: C.border100 },
                        ]}
                    >
                        <View style={S.rowCenter}>
                            <Ionicons name="time-outline" size={14} color={C.info} />
                            <Text
                                style={[
                                    S.caption,
                                    { color: C.info, marginLeft: Spacing.xs, fontWeight: '700' },
                                ]}
                            >
                                목표 기간
                            </Text>
                        </View>
                        <Text style={[styles.periodText, { color: C.text100 }]}>
                            {formatDate(data.startDate)} ~ {formatDate(data.targetDate)}
                        </Text>
                    </View>

                    <RaceProgressBar rate={data.completionRate ?? 0} accentColor={C.primary} />

                    <View style={styles.metricGrid}>
                        <View
                            style={[
                                styles.metricCard,
                                { backgroundColor: C.bg400, borderColor: C.border100 },
                            ]}
                        >
                            <Text style={[styles.metricValue, { color: C.primary }]}>
                                {data.completionRate}%
                            </Text>
                            <Text style={[S.caption, { color: C.text400 }]}>진행률</Text>
                        </View>

                        <View
                            style={[
                                styles.metricCard,
                                { backgroundColor: C.bg400, borderColor: C.border100 },
                            ]}
                        >
                            <Text style={[styles.metricValue, { color: C.primary }]}>
                                {data.daysRemaining > 0 ? `D-${data.daysRemaining}` : '진행 중'}
                            </Text>
                            <Text style={[S.caption, { color: C.text400 }]}>남은 기간</Text>
                        </View>

                        <View
                            style={[
                                styles.metricCard,
                                { backgroundColor: C.bg400, borderColor: C.border100 },
                            ]}
                        >
                            <Text style={[styles.metricValue, { color: C.primary }]}>
                                {data.currentStreak}일
                            </Text>
                            <Text style={[S.caption, { color: C.text400 }]}>연속 인증</Text>
                        </View>
                    </View>

                    <View style={[styles.feedCountRow, { borderTopColor: C.border100 }]}>
                        <Ionicons name="images-outline" size={14} color={C.text400} />
                        <Text style={[S.caption, { color: C.text400, marginLeft: Spacing.xs }]}>
                            총 게시글 {data.totalFeedCount}개
                        </Text>
                        <View style={styles.feedCountBtnGroup}>
                            <TouchableOpacity
                                onPress={openTodayCheckIn}
                                style={[styles.raceBtn, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}
                                activeOpacity={0.85}
                            >
                                <Ionicons name="flash" size={11} color={C.primary} />
                                <Text style={[S.caption, { color: C.primary, fontWeight: '700', marginLeft: 3 }]}>오늘 체크인</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleGoToAiRedesign}
                                style={[styles.raceBtn, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                                activeOpacity={0.85}
                            >
                                <Ionicons name="sparkles-outline" size={11} color={C.primary} />
                                <Text style={[S.caption, { color: C.primary, fontWeight: '700', marginLeft: 3 }]}>AI 재설계</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() =>
                                    router.push({
                                        pathname: '/goal/[goalId]/GoalRaceScreen',
                                        params: { goalId: String(parsedGoalId) },
                                    })
                                }
                                style={[styles.raceBtn, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                                activeOpacity={0.85}
                            >
                                <Text style={[S.caption, { color: C.text300, fontWeight: '700' }]}>🏁 레이스</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {(goalStatus === 'ENDED' || goalStatus === 'ACHIEVED') && (
                    <View style={[
                        styles.resultCard,
                        {
                            backgroundColor: goalStatus === 'ACHIEVED' ? C.warningBg : C.bg300,
                            borderColor: goalStatus === 'ACHIEVED' ? 'rgba(245,158,11,0.4)' : C.border100,
                        },
                        theme.shadows.card,
                    ]}>
                        {goalStatus === 'ACHIEVED' ? (
                            <>
                                <View style={styles.resultHeaderRow}>
                                    <Text style={{ fontSize: 36 }}>🏆</Text>
                                    <View style={{ flex: 1, marginLeft: Spacing.md }}>
                                        <Text style={[styles.resultTitle, { color: '#F59E0B' }]}>목표 달성 완료!</Text>
                                        <Text style={[S.caption, { color: C.text400, marginTop: 2 }]}>
                                            레이스를 완주했어요 · 최종 {data.completionRate}%
                                        </Text>
                                    </View>
                                </View>
                                {raceResult?.encouragementMessage && (
                                    <Text style={[S.bodyS, { color: C.text300, marginTop: Spacing.md, lineHeight: 20 }]}>
                                        {raceResult.encouragementMessage}
                                    </Text>
                                )}
                                <TouchableOpacity
                                    style={[S.btnPrimary, { marginTop: Spacing.lg }]}
                                    onPress={() => router.push('/goal/create/CreateGoalScreen')}
                                    activeOpacity={0.85}
                                >
                                    <Text style={S.btnPrimaryText}>다음 목표 시작하기</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <View style={styles.resultHeaderRow}>
                                    <View style={[styles.resultIconBox, { backgroundColor: C.bg400, borderColor: C.border200 }]}>
                                        <Ionicons name="analytics-outline" size={20} color={C.text300} />
                                    </View>
                                    <View style={{ flex: 1, marginLeft: Spacing.md }}>
                                        <Text style={[styles.resultTitle, { color: C.text100 }]}>레이스 종료</Text>
                                        <Text style={[S.caption, { color: C.text400, marginTop: 2 }]}>
                                            최종 달성률 {data.completionRate}% · AI 분석 결과
                                        </Text>
                                    </View>
                                </View>

                                {raceResultLoading ? (
                                    <ActivityIndicator size="small" color={C.primary} style={{ marginVertical: Spacing.lg }} />
                                ) : raceResult ? (
                                    <>
                                        {raceResult.topFailureReasons.length > 0 && (
                                            <View style={{ marginTop: Spacing.md }}>
                                                <Text style={[S.label, { marginBottom: Spacing.sm, color: C.text400 }]}>주요 실패 원인</Text>
                                                <View style={styles.failureReasonRow}>
                                                    {raceResult.topFailureReasons.map((reason, i) => (
                                                        <View key={i} style={[styles.failureReasonChip, { backgroundColor: C.bg400, borderColor: C.border200 }]}>
                                                            <Text style={[S.caption, { color: C.text300 }]}>{reason}</Text>
                                                        </View>
                                                    ))}
                                                </View>
                                            </View>
                                        )}
                                        {!!raceResult.nextActionRecommendation && (
                                            <View style={[styles.nextActionBox, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                                                <Ionicons name="bulb-outline" size={14} color={C.primary} />
                                                <Text style={[S.caption, { color: C.primary, flex: 1, marginLeft: Spacing.xs, lineHeight: 18 }]}>
                                                    {raceResult.nextActionRecommendation}
                                                </Text>
                                            </View>
                                        )}
                                        {!!raceResult.encouragementMessage && (
                                            <Text style={[S.caption, { color: C.text400, marginTop: Spacing.md, lineHeight: 18 }]}>
                                                {raceResult.encouragementMessage}
                                            </Text>
                                        )}
                                    </>
                                ) : null}

                                <View style={styles.resultBtnRow}>
                                    <TouchableOpacity
                                        style={[styles.resultBtnHalf, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}
                                        onPress={() => {
                                            const failureCtx = raceResult
                                                ? `이전 목표 미달성 (${data.completionRate}%). 주요 원인: ${raceResult.topFailureReasons.join(', ')}`
                                                : `이전 목표 미달성 (${data.completionRate}%)`;
                                            router.push({
                                                pathname: '/ai/AiRecommendationScreen',
                                                params: {
                                                    goalId: String(parsedGoalId),
                                                    goalTitle: data.goalTitle,
                                                    mode: 'redesign',
                                                    reason: failureCtx,
                                                },
                                            });
                                        }}
                                        activeOpacity={0.85}
                                    >
                                        <Ionicons name="sparkles-outline" size={13} color={C.primary} />
                                        <Text style={[S.caption, { color: C.primary, fontWeight: '700', marginLeft: 4 }]}>AI로 개선하기</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.resultBtnHalf, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                                        onPress={() => {
                                            const failureCtx = raceResult
                                                ? `이전에 "${data.goalTitle}" 목표를 ${data.completionRate}% 달성했습니다. 주요 실패 원인: ${raceResult.topFailureReasons.join(', ')}. 다음 추천: ${raceResult.nextActionRecommendation}`
                                                : `이전에 "${data.goalTitle}" 목표를 ${data.completionRate}% 달성했습니다.`;
                                            router.push({
                                                pathname: '/goal/create/CreateGoalScreen',
                                                params: { initialUserContext: failureCtx },
                                            });
                                        }}
                                        activeOpacity={0.85}
                                    >
                                        <Ionicons name="flag-outline" size={13} color={C.text300} />
                                        <Text style={[S.caption, { color: C.text300, fontWeight: '700', marginLeft: 4 }]}>새 목표 시작</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </View>
                )}

                <View style={styles.sectionHeader}>
                    <Text style={S.sectionTitle}>체크인 HEAT MAP</Text>
                    <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                        날짜별 인증 흐름을 한눈에 확인해보세요
                    </Text>
                </View>

                <GoalHeatmap
                    heatmap={heatmap}
                    selectedDate={selectedHeatmapDate}
                    onSelectDate={(day) => setSelectedHeatmapDate(day.date)}
                />

                {selectedHeatmapDay && (
                    <View
                        style={[
                            styles.selectedDayCard,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                            theme.shadows.card,
                        ]}
                    >
                        <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                            <View>
                                <Text style={S.h5}>선택한 날짜</Text>
                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                                    {formatDate(selectedHeatmapDay.date)}
                                </Text>
                            </View>

                            <View
                                style={[
                                    styles.selectedBadge,
                                    {
                                        backgroundColor: selectedHeatmapDay.future
                                            ? C.bg500
                                            : C.primaryGlow,
                                        borderColor: selectedHeatmapDay.future
                                            ? C.border100
                                            : C.primaryBorder,
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        S.caption,
                                        {
                                            color: selectedHeatmapDay.future ? C.text400 : C.primary,
                                            fontWeight: '700',
                                        },
                                    ]}
                                >
                                    {selectedHeatmapDay.future ? '미래' : '기록'}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.selectedDayStats}>
                            <View
                                style={[
                                    styles.selectedStatCard,
                                    { backgroundColor: C.bg400, borderColor: C.border100 },
                                ]}
                            >
                                <Text style={[styles.selectedStatValue, { color: C.primary }]}>
                                    {selectedHeatmapDay.completedTaskCount}
                                </Text>
                                <Text style={[S.caption, { color: C.text400 }]}>완료</Text>
                            </View>

                            <View
                                style={[
                                    styles.selectedStatCard,
                                    { backgroundColor: C.bg400, borderColor: C.border100 },
                                ]}
                            >
                                <Text style={[styles.selectedStatValue, { color: C.primary }]}>
                                    {selectedHeatmapDay.totalTaskCount}
                                </Text>
                                <Text style={[S.caption, { color: C.text400 }]}>전체</Text>
                            </View>

                            <View
                                style={[
                                    styles.selectedStatCard,
                                    { backgroundColor: C.bg400, borderColor: C.border100 },
                                ]}
                            >
                                <Text style={[styles.selectedStatValue, { color: C.primary }]}>
                                    {selectedHeatmapDay.completionRate}%
                                </Text>
                                <Text style={[S.caption, { color: C.text400 }]}>달성률</Text>
                            </View>
                        </View>

                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.md, lineHeight: 18 }]}>
                            {selectedHeatmapDay.future
                                ? '아직 오지 않은 미래 날짜예요.'
                                : selectedHeatmapDay.totalTaskCount === 0
                                    ? '이 날짜에는 생성된 체크인 task가 없어요.'
                                    : selectedHeatmapDay.completionRate === 100
                                        ? '이 날짜는 모든 체크인을 완주했어요.'
                                        : '이 날짜의 체크인 수행 흐름을 확인해보세요.'}
                        </Text>
                    </View>
                )}
                {isSelectedToday ? (
                    <View style={[styles.todaySectionHeader, { backgroundColor: `${C.primary}10`, borderColor: `${C.primary}28` }]}>
                        <View style={[styles.todaySectionDot, { backgroundColor: C.primary }]} />
                        <Text style={[S.sectionTitle, { color: C.primary }]}>오늘 체크인</Text>
                        {(() => {
                            const pending = selectedDayTasks?.tasks.filter(t => t.status === 'PENDING').length ?? 0;
                            return pending > 0 ? (
                                <View style={[styles.pendingBadge, { backgroundColor: C.primary }]}>
                                    <Text style={styles.pendingBadgeText}>{pending}개 남음</Text>
                                </View>
                            ) : (
                                <View style={[styles.pendingBadge, { backgroundColor: C.successBg, borderWidth: 1, borderColor: C.successBorder }]}>
                                    <Ionicons name="checkmark" size={10} color={C.success} />
                                    <Text style={[styles.pendingBadgeText, { color: C.success }]}> 모두 완료</Text>
                                </View>
                            );
                        })()}
                    </View>
                ) : (
                    <View style={styles.sectionHeader}>
                        <Text style={S.sectionTitle}>
                            {selectedHeatmapDate
                                ? `${selectedHeatmapDate.slice(5).replace('-', '.')} 체크인`
                                : '체크인 목록'}
                        </Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                            그날 해야 했던 체크인 항목들이에요
                        </Text>
                    </View>
                )}

                {selectedDayTasksLoading ? (
                    <View
                        style={[
                            styles.dayTaskLoadingBox,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                        ]}
                    >
                        <ActivityIndicator size="small" color={C.primary} />
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.sm }]}>
                            날짜별 task를 불러오는 중...
                        </Text>
                    </View>
                ) : selectedDayTasks && selectedDayTasks.tasks.length > 0 ? (
                    <View style={styles.dayTaskList}>
                        {selectedDayTasks.tasks.map((task) => {
                            const isCompleted = task.status === 'COMPLETED';
                            const isMissed = task.status === 'MISSED';
                            const isPending = task.status === 'PENDING';
                            const isMeasure = task.actionKind === 'MEASUREMENT';

                            const accentColor = isCompleted ? C.success : isMissed ? C.warning : C.primary;
                            const cardBorderColor = isPending ? `${C.primary}50`
                                : isMissed ? `${C.warning}40`
                                : C.border100;

                            return (
                                <View
                                    key={task.taskId}
                                    style={[
                                        styles.dayTaskCard,
                                        { backgroundColor: C.bg300, borderColor: cardBorderColor },
                                        theme.shadows.card,
                                    ]}
                                >
                                    <View style={[styles.taskAccentBar, { backgroundColor: accentColor }]} />

                                    <View style={styles.taskCardContent}>
                                        <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                                            <View style={styles.taskBadgeRow}>
                                                <View style={[
                                                    styles.dayTaskMetaBadge,
                                                    {
                                                        backgroundColor: isMeasure ? C.warningBg : C.bg400,
                                                        borderColor: isMeasure ? C.warningBorder : C.border100,
                                                    },
                                                ]}>
                                                    <Ionicons
                                                        name={isMeasure ? 'bar-chart-outline' : 'flash-outline'}
                                                        size={10}
                                                        color={isMeasure ? C.warning : C.text300}
                                                    />
                                                    <Text style={[S.caption, {
                                                        color: isMeasure ? C.warning : C.text300,
                                                        fontWeight: '700',
                                                        marginLeft: 3,
                                                    }]}>
                                                        {getTaskKindLabel(task.actionKind)}
                                                    </Text>
                                                </View>
                                                {!!task.verificationMethod && (
                                                    <Text style={[S.caption, { color: C.text400 }]}>
                                                        {getVerificationMethodLabel(task.verificationMethod)}
                                                    </Text>
                                                )}
                                            </View>

                                            <View style={[
                                                styles.dayTaskStatusBadge,
                                                {
                                                    backgroundColor: isCompleted ? C.successBg : isMissed ? C.warningBg : `${C.primary}15`,
                                                    borderColor: isCompleted ? C.successBorder : isMissed ? C.warningBorder : `${C.primary}40`,
                                                },
                                            ]}>
                                                <Ionicons
                                                    name={isCompleted ? 'checkmark-circle' : isMissed ? 'close-circle' : 'ellipse-outline'}
                                                    size={11}
                                                    color={isCompleted ? C.success : isMissed ? C.warning : C.primary}
                                                />
                                                <Text style={[S.caption, {
                                                    color: isCompleted ? C.success : isMissed ? C.warning : C.primary,
                                                    fontWeight: '700',
                                                    marginLeft: 3,
                                                }]}>
                                                    {isCompleted ? '완료' : isMissed ? '실패' : '대기'}
                                                </Text>
                                            </View>
                                        </View>

                                        <Text style={[styles.dayTaskTitle, {
                                            color: isCompleted ? C.text300 : C.text100,
                                            textDecorationLine: isCompleted ? 'line-through' : 'none',
                                        }]}>
                                            {task.title}
                                        </Text>

                                        {!!task.description && (
                                            <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs, lineHeight: 18 }]}>
                                                {task.description}
                                            </Text>
                                        )}

                                        {task.hasCheckIn && (
                                            <View style={[styles.checkInInfoBox, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                                                {!!task.checkInNote && (
                                                    <View style={styles.checkInNoteRow}>
                                                        <Ionicons name="chatbubble-outline" size={12} color={C.text400} />
                                                        <Text style={[S.caption, { color: C.text300, flex: 1, lineHeight: 18 }]}>
                                                            {task.checkInNote}
                                                        </Text>
                                                    </View>
                                                )}
                                                {(task.distanceEarned ?? 0) > 0 && (
                                                    <View style={styles.checkInDistanceRow}>
                                                        <Ionicons name="speedometer-outline" size={12} color={C.primary} />
                                                        <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                                                            +{task.distanceEarned} km 획득
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>
                                        )}

                                        <TouchableOpacity
                                            style={[
                                                styles.dayTaskActionButton,
                                                {
                                                    backgroundColor: isCompleted ? C.bg400 : isMissed ? C.warningBg : C.primary,
                                                    borderColor: isCompleted ? C.border100 : isMissed ? C.warningBorder : C.primary,
                                                },
                                            ]}
                                            onPress={() => handleTaskActionPress(task)}
                                            activeOpacity={0.85}
                                        >
                                            <Ionicons
                                                name={isCompleted ? 'eye-outline' : isMissed ? 'refresh-outline' : 'flash'}
                                                size={13}
                                                color={isCompleted ? C.text300 : isMissed ? C.warning : '#fff'}
                                            />
                                            <Text style={[
                                                styles.dayTaskActionButtonText,
                                                { color: isCompleted ? C.text300 : isMissed ? C.warning : '#fff', marginLeft: 5 },
                                            ]}>
                                                {getTaskActionButtonLabel(task.status)}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                ) : (
                    <View style={S.emptyBox}>
                        <Ionicons name="list-outline" size={30} color={C.text400} />
                        <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                            이 날짜의 task가 없어요
                        </Text>
                        <Text style={S.emptySubText}>
                            선택한 날짜에 생성된 체크인 항목이 없습니다
                        </Text>
                    </View>
                )}
                <View style={[styles.feedSectionDivider, { borderColor: C.border100 }]}>
                    <View style={[styles.feedSectionLine, { backgroundColor: C.border100 }]} />
                    <View style={[styles.feedSectionPill, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <Ionicons name="images-outline" size={12} color={C.text400} />
                        <Text style={[S.caption, { color: C.text400, marginLeft: 4, fontWeight: '700' }]}>인증 피드</Text>
                    </View>
                    <View style={[styles.feedSectionLine, { backgroundColor: C.border100 }]} />
                </View>

                <View style={styles.filterRow}>
                    {(['ALL', 'EXECUTION', 'MEASUREMENT'] as const).map((key) => {
                        const isActive = filter === key;
                        return (
                            <TouchableOpacity
                                key={key}
                                onPress={() => setFilter(key)}
                                style={[
                                    styles.filterChip,
                                    {
                                        backgroundColor: isActive ? C.primaryGlow : C.bg400,
                                        borderColor: isActive ? C.primaryBorder : C.border100,
                                    },
                                ]}
                                activeOpacity={0.85}
                            >
                                <Text
                                    style={[
                                        S.caption,
                                        {
                                            color: isActive ? C.primary : C.text300,
                                            fontWeight: '700',
                                        },
                                    ]}
                                >
                                    {key === 'ALL'
                                        ? '전체'
                                        : key === 'EXECUTION'
                                            ? '수행형'
                                            : '측정형'}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {filteredFeedItemsBySelectedDate.length === 0 ? (
                    <View style={S.emptyBox}>
                        <Ionicons name="images-outline" size={34} color={C.text400} />
                        <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                            {selectedHeatmapDate
                                ? '선택한 날짜의 인증 게시글이 없어요'
                                : '아직 이 목표의 인증 게시글이 없어요'}
                        </Text>
                        <Text style={S.emptySubText}>
                            {selectedHeatmapDate
                                ? '다른 날짜를 눌러 보거나 체크인을 진행해보세요'
                                : '체크인을 하면 이 목표의 여정이 피드처럼 쌓여요'}
                        </Text>
                    </View>
                ) : (
                    filteredFeedItemsBySelectedDate.map((item) => {
                        const isMeasurement = item.actionKind === 'MEASUREMENT';
                        const resolvedImageUrl = resolveImageUrl(item.proofImageUrl);
                        console.log('피드 이미지 확인', {
                            raw: item.proofImageUrl,
                            resolved: resolveImageUrl(item.proofImageUrl),
                        });

                        return (
                            <View
                                key={item.checkInId}
                                style={[
                                    styles.postCard,
                                    { backgroundColor: C.bg300, borderColor: C.border100 },
                                    theme.shadows.card,
                                ]}
                            >
                                <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                                    <View style={styles.postHeaderLeft}>
                                        <View
                                            style={[
                                                styles.avatarCircle,
                                                {
                                                    backgroundColor: isMeasurement
                                                        ? C.warningBg
                                                        : C.primaryGlow,
                                                },
                                            ]}
                                        >
                                            <Ionicons
                                                name={
                                                    isMeasurement
                                                        ? 'bar-chart-outline'
                                                        : 'flash-outline'
                                                }
                                                size={16}
                                                color={isMeasurement ? C.warning : C.primary}
                                            />
                                        </View>

                                        <View style={{ marginLeft: Spacing.sm, flex: 1 }}>
                                            <Text style={[styles.postTitle, { color: C.text100 }]}>
                                                {item.actionTitle}
                                            </Text>
                                            <Text style={[S.caption, { color: C.text400, marginTop: 2 }]}>
                                                {formatDateTime(item.checkinTime)}
                                            </Text>
                                        </View>
                                    </View>

                                    <View
                                        style={[
                                            styles.kindBadge,
                                            {
                                                backgroundColor: isMeasurement
                                                    ? C.warningBg
                                                    : C.primaryGlow,
                                                borderColor: isMeasurement
                                                    ? C.warningBorder
                                                    : C.primaryBorder,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                S.caption,
                                                {
                                                    color: isMeasurement ? C.warning : C.primary,
                                                    fontWeight: '700',
                                                },
                                            ]}
                                        >
                                            {isMeasurement ? '측정형' : '수행형'}
                                        </Text>
                                    </View>
                                </View>

                                {item.valueReported !== undefined &&
                                    item.valueReported !== null && (
                                        <View
                                            style={[
                                                styles.metricBox,
                                                {
                                                    backgroundColor: C.bg400,
                                                    borderColor: C.border100,
                                                },
                                            ]}
                                        >
                                            <Ionicons
                                                name="stats-chart-outline"
                                                size={16}
                                                color={C.primary}
                                            />
                                            <Text
                                                style={[
                                                    S.bodyS,
                                                    {
                                                        color: C.primary,
                                                        fontWeight: '700',
                                                        marginLeft: Spacing.sm,
                                                    },
                                                ]}
                                            >
                                                측정값 {item.valueReported}
                                            </Text>
                                        </View>
                                    )}

                                {!!resolvedImageUrl && (
                                    <Image
                                        source={{ uri: resolvedImageUrl }}
                                        style={styles.postImage}
                                        resizeMode="cover"
                                        onError={(e) => {
                                            console.log('목표 피드 이미지 로드 실패:', {
                                                raw: item.proofImageUrl,
                                                resolved: resolvedImageUrl,
                                                error: e.nativeEvent,
                                            });
                                        }}
                                    />
                                )}

                                {!!item.note && (
                                    <Text
                                        style={[
                                            styles.noteText,
                                            { color: C.text300 },
                                        ]}
                                    >
                                        {item.note}
                                    </Text>
                                )}

                                {!!item.aiFeedback && (
                                    <View
                                        style={[
                                            styles.feedbackBox,
                                            {
                                                backgroundColor: C.bg400,
                                                borderColor: C.border100,
                                            },
                                        ]}
                                    >
                                        <View style={S.rowCenter}>
                                            <CheckinCarCharacter emotion="happy" width={20} height={20} />
                                            <Text
                                                style={[
                                                    S.caption,
                                                    {
                                                        color: C.text300,
                                                        marginLeft: Spacing.xs,
                                                        fontWeight: '700',
                                                    },
                                                ]}
                                            >
                                                AI 코멘트
                                            </Text>
                                        </View>
                                        <Text
                                            style={[
                                                S.caption,
                                                {
                                                    color: C.text300,
                                                    marginTop: Spacing.sm,
                                                    lineHeight: 18,
                                                },
                                            ]}
                                        >
                                            {item.aiFeedback}
                                        </Text>
                                    </View>
                                )}

                                <View style={[styles.postFooter, { borderTopColor: C.border100 }]}>
                                    <View style={S.rowCenter}>
                                        <Ionicons name="map-outline" size={14} color={C.success} />
                                        <Text
                                            style={[
                                                S.caption,
                                                {
                                                    color: C.success,
                                                    marginLeft: Spacing.xs,
                                                    fontWeight: '700',
                                                },
                                            ]}
                                        >
                                            +{item.distanceEarned}km
                                        </Text>
                                    </View>

                                    <Text style={[S.caption, { color: C.text400 }]}>
                                        {item.status}
                                    </Text>
                                </View>
                            </View>
                        );
                    })
                )}
            </ScrollView>
            <Modal
                visible={isFeedDetailVisible}
                transparent
                animationType="slide"
                onRequestClose={handleCloseFeedDetail}
            >
                <View style={styles.modalContainer}>
                    <TouchableWithoutFeedback onPress={handleCloseFeedDetail}>
                        <View style={[styles.overlay, { backgroundColor: C.overlay }]} />
                    </TouchableWithoutFeedback>

                    <View
                        style={[
                            styles.detailModal,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                            theme.shadows.modal,
                        ]}
                    >
                        <View style={[styles.handle, { backgroundColor: C.border200 }]} />

                        {selectedFeedItem && (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                                    <View style={S.rowCenter}>
                                        <View
                                            style={[
                                                styles.avatarCircle,
                                                {
                                                    backgroundColor:
                                                        selectedFeedItem.actionKind === 'MEASUREMENT'
                                                            ? C.warningBg
                                                            : C.primaryGlow,
                                                },
                                            ]}
                                        >
                                            <Ionicons
                                                name={
                                                    selectedFeedItem.actionKind === 'MEASUREMENT'
                                                        ? 'bar-chart-outline'
                                                        : 'flash-outline'
                                                }
                                                size={16}
                                                color={
                                                    selectedFeedItem.actionKind === 'MEASUREMENT'
                                                        ? C.warning
                                                        : C.primary
                                                }
                                            />
                                        </View>
                                        <View style={{ marginLeft: Spacing.sm }}>
                                            <Text style={[styles.postTitle, { color: C.text100 }]}>
                                                {selectedFeedItem.actionTitle}
                                            </Text>
                                            <Text style={[S.caption, { color: C.text400, marginTop: 2 }]}>
                                                {formatDateTime(selectedFeedItem.checkinTime)}
                                            </Text>
                                        </View>
                                    </View>

                                    <TouchableOpacity onPress={handleCloseFeedDetail}>
                                        <Ionicons name="close" size={22} color={C.text400} />
                                    </TouchableOpacity>
                                </View>

                                {selectedFeedItem.valueReported !== undefined &&
                                    selectedFeedItem.valueReported !== null && (
                                        <View
                                            style={[
                                                styles.metricBox,
                                                {
                                                    backgroundColor: C.bg400,
                                                    borderColor: C.border100,
                                                    marginBottom: Spacing.md,
                                                },
                                            ]}
                                        >
                                            <Ionicons
                                                name="stats-chart-outline"
                                                size={16}
                                                color={C.primary}
                                            />
                                            <Text
                                                style={[
                                                    S.bodyS,
                                                    {
                                                        color: C.primary,
                                                        fontWeight: '700',
                                                        marginLeft: Spacing.sm,
                                                    },
                                                ]}
                                            >
                                                측정값 {selectedFeedItem.valueReported}
                                            </Text>
                                        </View>
                                    )}

                                {!!selectedFeedItem.proofImageUrl && (
                                    <Image
                                        source={{ uri: resolveImageUrl(selectedFeedItem.proofImageUrl) }}
                                        style={styles.detailImage}
                                        resizeMode="cover"
                                        onError={(e) => {
                                            console.log('상세 모달 이미지 로드 실패:', {
                                                original: selectedFeedItem.proofImageUrl,
                                                resolved: resolveImageUrl(selectedFeedItem.proofImageUrl),
                                                error: e.nativeEvent,
                                            });
                                        }}
                                    />
                                )}

                                {!!selectedFeedItem.note && (
                                    <View
                                        style={[
                                            styles.detailBox,
                                            { backgroundColor: C.bg400, borderColor: C.border100 },
                                        ]}
                                    >
                                        <Text style={[S.label, { marginBottom: Spacing.xs }]}>기록</Text>
                                        <Text style={[S.bodyS, { color: C.text300, lineHeight: 21 }]}>
                                            {selectedFeedItem.note}
                                        </Text>
                                    </View>
                                )}

                                {!!selectedFeedItem.aiFeedback && (
                                    <View
                                        style={[
                                            styles.detailBox,
                                            { backgroundColor: C.bg400, borderColor: C.border100 },
                                        ]}
                                    >
                                        <View style={S.rowCenter}>
                                            <CheckinCarCharacter emotion="happy" width={20} height={20} />
                                            <Text
                                                style={[
                                                    S.caption,
                                                    {
                                                        color: C.text300,
                                                        marginLeft: Spacing.xs,
                                                        fontWeight: '700',
                                                    },
                                                ]}
                                            >
                                                AI 코멘트
                                            </Text>
                                        </View>
                                        <Text
                                            style={[
                                                S.caption,
                                                {
                                                    color: C.text300,
                                                    marginTop: Spacing.sm,
                                                    lineHeight: 18,
                                                },
                                            ]}
                                        >
                                            {selectedFeedItem.aiFeedback}
                                        </Text>
                                    </View>
                                )}

                                <View style={[styles.detailFooter, { borderTopColor: C.border100 }]}>
                                    <View style={S.rowCenter}>
                                        <Ionicons name="map-outline" size={14} color={C.success} />
                                        <Text
                                            style={[
                                                S.caption,
                                                {
                                                    color: C.success,
                                                    marginLeft: Spacing.xs,
                                                    fontWeight: '700',
                                                },
                                            ]}
                                        >
                                            +{selectedFeedItem.distanceEarned}km
                                        </Text>
                                    </View>

                                    <Text style={[S.caption, { color: C.text400 }]}>
                                        {selectedFeedItem.status}
                                    </Text>
                                </View>
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
            <CheckInModal
                visible={isCheckInModalVisible}
                action={selectedTask}
                note={note}
                setNote={setNote}
                valueReported={valueReported}
                setValueReported={setValueReported}
                photo={photo}
                loading={checkInSubmitting}
                onPhotoPress={handlePhotoPress}
                onSubmit={handleSubmitCheckIn}
                onClose={handleCloseCheckInModal}
            />

            <Modal
                visible={isTodayCheckInModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setIsTodayCheckInModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <TouchableWithoutFeedback onPress={() => setIsTodayCheckInModalVisible(false)}>
                        <View style={[styles.overlay, { backgroundColor: C.overlay }]} />
                    </TouchableWithoutFeedback>

                    <View style={[styles.detailModal, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.modal]}>
                        <View style={[styles.handle, { backgroundColor: C.border200 }]} />

                        <View style={[S.rowBetween, { marginBottom: Spacing.lg }]}>
                            <View>
                                <Text style={S.h5}>오늘 체크인</Text>
                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>{todayStr}</Text>
                            </View>
                            <TouchableOpacity onPress={() => setIsTodayCheckInModalVisible(false)}>
                                <Ionicons name="close" size={22} color={C.text400} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {selectedDayTasksLoading ? (
                                <View style={{ alignItems: 'center', paddingVertical: Spacing.xl }}>
                                    <ActivityIndicator size="small" color={C.primary} />
                                    <Text style={[S.caption, { color: C.text400, marginTop: Spacing.sm }]}>불러오는 중...</Text>
                                </View>
                            ) : selectedDayTasks && selectedDayTasks.tasks.length > 0 ? (
                                selectedDayTasks.tasks.map((task) => {
                                    const isCompleted = task.status === 'COMPLETED';
                                    const isMissed = task.status === 'MISSED';
                                    const accentColor = isCompleted ? C.success : isMissed ? C.warning : C.primary;
                                    const cardBorderColor = isCompleted ? C.border100 : isMissed ? `${C.warning}40` : `${C.primary}50`;
                                    return (
                                        <View
                                            key={task.taskId}
                                            style={[styles.dayTaskCard, { backgroundColor: C.bg400, borderColor: cardBorderColor }, theme.shadows.card]}
                                        >
                                            <View style={[styles.taskAccentBar, { backgroundColor: accentColor }]} />
                                            <View style={styles.taskCardContent}>
                                                <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                                                    <View style={[styles.dayTaskStatusBadge, {
                                                        backgroundColor: isCompleted ? C.successBg : isMissed ? C.warningBg : `${C.primary}15`,
                                                        borderColor: isCompleted ? C.successBorder : isMissed ? C.warningBorder : `${C.primary}40`,
                                                    }]}>
                                                        <Ionicons
                                                            name={isCompleted ? 'checkmark-circle' : isMissed ? 'close-circle' : 'ellipse-outline'}
                                                            size={11}
                                                            color={accentColor}
                                                        />
                                                        <Text style={[S.caption, { color: accentColor, fontWeight: '700', marginLeft: 3 }]}>
                                                            {isCompleted ? '완료' : isMissed ? '실패' : '대기'}
                                                        </Text>
                                                    </View>
                                                </View>
                                                <Text style={[styles.dayTaskTitle, {
                                                    color: isCompleted ? C.text300 : C.text100,
                                                    textDecorationLine: isCompleted ? 'line-through' : 'none',
                                                }]}>
                                                    {task.title}
                                                </Text>
                                                {!!task.description && (
                                                    <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs, lineHeight: 18 }]}>
                                                        {task.description}
                                                    </Text>
                                                )}
                                                <TouchableOpacity
                                                    style={[styles.dayTaskActionButton, {
                                                        backgroundColor: isCompleted ? C.bg300 : isMissed ? C.warningBg : C.primary,
                                                        borderColor: isCompleted ? C.border100 : isMissed ? C.warningBorder : C.primary,
                                                    }]}
                                                    onPress={() => {
                                                        setIsTodayCheckInModalVisible(false);
                                                        handleTaskActionPress(task);
                                                    }}
                                                    activeOpacity={0.85}
                                                >
                                                    <Ionicons
                                                        name={isCompleted ? 'eye-outline' : isMissed ? 'refresh-outline' : 'flash'}
                                                        size={13}
                                                        color={isCompleted ? C.text300 : isMissed ? C.warning : '#fff'}
                                                    />
                                                    <Text style={[styles.dayTaskActionButtonText, {
                                                        color: isCompleted ? C.text300 : isMissed ? C.warning : '#fff',
                                                        marginLeft: 5,
                                                    }]}>
                                                        {getTaskActionButtonLabel(task.status)}
                                                    </Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    );
                                })
                            ) : (
                                <View style={{ alignItems: 'center', paddingVertical: Spacing.xl }}>
                                    <Ionicons name="list-outline" size={30} color={C.text400} />
                                    <Text style={[S.emptyText, { marginTop: Spacing.md }]}>오늘 체크인 항목이 없어요</Text>
                                </View>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
            <Modal
                visible={isMissedReasonModalVisible}
                transparent
                animationType="slide"
                onRequestClose={handleCloseMissedReasonModal}
            >
                <View style={styles.modalContainer}>
                    <TouchableWithoutFeedback onPress={handleCloseMissedReasonModal}>
                        <View style={[styles.overlay, { backgroundColor: C.overlay }]} />
                    </TouchableWithoutFeedback>

                    <View
                        style={[
                            styles.detailModal,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                            theme.shadows.modal,
                        ]}
                    >
                        <View style={[styles.handle, { backgroundColor: C.border200 }]} />

                        <View style={{ marginBottom: Spacing.xl }}>
                            <Text style={[S.h4, { marginBottom: Spacing.sm }]}>
                                왜 놓쳤나요?
                            </Text>
                            <Text style={[S.bodyS, { color: C.text400, lineHeight: 20 }]}>
                                실패 이유를 선택하면 AI가 더 적절한 재설계를 도와줄 수 있어요.
                            </Text>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {MISSED_REASON_OPTIONS.map((reason) => {
                                const isSelected = selectedMissedReason === reason;

                                return (
                                    <TouchableOpacity
                                        key={reason}
                                        style={[
                                            styles.reasonOption,
                                            {
                                                backgroundColor: isSelected ? C.primaryGlow : C.bg400,
                                                borderColor: isSelected ? C.primaryBorder : C.border100,
                                            },
                                        ]}
                                        onPress={() => setSelectedMissedReason(reason)}
                                        activeOpacity={0.85}
                                    >
                                        <Text
                                            style={[
                                                S.bodyS,
                                                {
                                                    color: isSelected ? C.primary : C.text300,
                                                    fontWeight: isSelected ? '700' : '500',
                                                },
                                            ]}
                                        >
                                            {reason}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>

                        <TouchableOpacity
                            style={[
                                S.btnPrimary,
                                !selectedMissedReason && { backgroundColor: C.text400 },
                                { marginTop: Spacing.lg, marginBottom: Spacing.sm },
                            ]}
                            onPress={handleConfirmMissedReason}
                            disabled={!selectedMissedReason}
                            activeOpacity={0.85}
                        >
                            <View style={S.rowCenter}>
                                <Ionicons name="sparkles-outline" size={16} color="#fff" />
                                <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                                    AI 재설계 받기
                                </Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={S.btnOutline}
                            onPress={handleCloseMissedReasonModal}
                            activeOpacity={0.85}
                        >
                            <Text style={S.btnOutlineText}>닫기</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.huge,
        flexGrow: 1,
    },
    heroCard: {
        borderRadius: Radius.xl,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    statusBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    statusLabel: {
        fontSize: 12,
        fontWeight: '700',
        marginLeft: 6,
    },
    heroTopRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    heroIconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    goalTitle: {
        fontSize: 24,
        fontWeight: '700',
        lineHeight: 32,
    },
    periodHighlightBox: {
        marginTop: Spacing.lg,
        borderWidth: 1,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    periodText: {
        marginTop: Spacing.xs,
        fontSize: 15,
        fontWeight: '700',
    },
    metricGrid: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginTop: Spacing.lg,
    },
    metricCard: {
        flex: 1,
        borderWidth: 1,
        borderRadius: Radius.lg,
        paddingVertical: Spacing.md,
        alignItems: 'center',
    },
    metricValue: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 2,
    },
    feedCountRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.lg,
        paddingTop: Spacing.md,
        borderTopWidth: 1,
        justifyContent: 'space-between',
    },
    raceBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        borderWidth: 1,
    },
    feedCountBtnGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sectionHeader: {
        marginBottom: Spacing.md,
    },
    todaySectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.lg,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        marginBottom: Spacing.md,
        gap: Spacing.sm,
    },
    todaySectionDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    pendingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: Radius.full,
        paddingHorizontal: 8,
        paddingVertical: 3,
        marginLeft: 'auto' as any,
    },
    pendingBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#fff',
    },
    feedSectionDivider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
        gap: Spacing.sm,
    },
    feedSectionLine: {
        flex: 1,
        height: 1,
    },
    feedSectionPill: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.full,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    selectedDayCard: {
        borderRadius: Radius.xl,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    selectedBadge: {
        borderWidth: 1,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    selectedDayStats: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginTop: Spacing.sm,
    },
    selectedStatCard: {
        flex: 1,
        borderWidth: 1,
        borderRadius: Radius.lg,
        paddingVertical: Spacing.md,
        alignItems: 'center',
    },
    selectedStatValue: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 2,
    },
    filterRow: {
        flexDirection: 'row',
        marginBottom: Spacing.lg,
    },
    filterChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        marginRight: 8,
        borderWidth: 1,
    },
    postCard: {
        borderRadius: Radius.xl,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    postHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        paddingRight: Spacing.sm,
    },
    avatarCircle: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: 'center',
        justifyContent: 'center',
    },
    postTitle: {
        fontSize: 16,
        fontWeight: '700',
        lineHeight: 22,
    },
    kindBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        borderWidth: 1,
    },
    metricBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginTop: Spacing.sm,
    },
    postImage: {
        width: '100%',
        height: 260,
        borderRadius: Radius.lg,
        marginTop: Spacing.md,
    },
    noteText: {
        marginTop: Spacing.md,
        fontSize: 14,
        lineHeight: 21,
    },
    feedbackBox: {
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginTop: Spacing.md,
    },
    postFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Spacing.md,
        paddingTop: Spacing.md,
        borderTopWidth: 1,
    },
    dayTaskLoadingBox: {
        borderWidth: 1,
        borderRadius: Radius.xl,
        padding: Spacing.lg,
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    dayTaskList: {
        marginBottom: Spacing.xl,
    },
    dayTaskCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        marginBottom: Spacing.md,
        flexDirection: 'row',
        overflow: 'hidden',
    },
    taskAccentBar: {
        width: 4,
    },
    taskCardContent: {
        flex: 1,
        padding: Spacing.lg,
    },
    taskBadgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        flex: 1,
        marginRight: Spacing.sm,
    },
    dayTaskTitle: {
        fontSize: 16,
        fontWeight: '700',
        lineHeight: 22,
        marginBottom: Spacing.xs,
    },
    dayTaskStatusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    dayTaskMetaBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    checkInInfoBox: {
        borderWidth: 1,
        borderRadius: Radius.sm,
        padding: Spacing.sm,
        marginTop: Spacing.sm,
        gap: Spacing.xs,
    },
    checkInNoteRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.xs,
    },
    checkInDistanceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    dayTaskActionButton: {
        marginTop: Spacing.md,
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingVertical: Spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayTaskActionButtonText: {
        fontSize: 13,
        fontWeight: '700',
    },
    modalContainer: {
        flex: 1,
    },
    overlay: {
        flex: 1,
    },
    detailModal: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: '85%',
        borderTopLeftRadius: Radius.xxl,
        borderTopRightRadius: Radius.xxl,
        padding: Spacing.xxl,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 1,
    },
    detailImage: {
        width: '100%',
        height: 240,
        borderRadius: Radius.lg,
        marginBottom: Spacing.lg,
    },
    detailBox: {
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginBottom: Spacing.md,
    },
    detailFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Spacing.md,
        paddingTop: Spacing.md,
        borderTopWidth: 1,
    },
    handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
    reasonOption: {
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.sm,
    },

    resultCard: {
        borderRadius: Radius.xl,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    resultHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    resultIconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    resultTitle: {
        fontSize: 18,
        fontWeight: '800',
        fontFamily: 'SB어그로M',
    },
    failureReasonRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    failureReasonChip: {
        borderWidth: 1,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: 5,
    },
    nextActionBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginTop: Spacing.md,
        gap: Spacing.xs,
    },
    resultBtnRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginTop: Spacing.lg,
    },
    resultBtnHalf: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingVertical: Spacing.md,
    },
});