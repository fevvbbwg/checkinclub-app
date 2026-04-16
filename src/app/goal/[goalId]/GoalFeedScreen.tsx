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
        case 'CHECK_ONLY':
            return '완료 체크';
        case 'TEXT_ONLY':
            return '텍스트 기록';
        case 'PHOTO_ONLY':
            return '사진 인증';
        case 'PHOTO_TEXT':
            return '사진 + 텍스트';
        case 'NUMERIC_ONLY':
            return '수치 입력';
        case 'NUMERIC_PHOTO':
            return '수치 + 사진';
        default:
            return method || '기본 인증';
    }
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


    const [isMissedReasonModalVisible, setIsMissedReasonModalVisible] = useState(false);
    const [selectedMissedTask, setSelectedMissedTask] = useState<any | null>(null);
    const [selectedMissedReason, setSelectedMissedReason] = useState<string | null>(null);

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
                        { backgroundColor: C.bg300, borderColor: C.border100 },
                        theme.shadows.card,
                    ]}
                >
                    <View style={[styles.heroTopRow]}>
                        <View style={[styles.heroIconBox, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                            <Ionicons name="flag-outline" size={22} color={C.primary} />
                        </View>

                        <View style={{ flex: 1, marginLeft: Spacing.md }}>
                            <Text style={[styles.goalTitle, { color: C.text100 }]}>
                                {data.goalTitle}
                            </Text>
                            {!!data.progressMessage && (
                                <Text
                                    style={[
                                        S.bodyS,
                                        { color: C.text400, marginTop: Spacing.xs, lineHeight: 20 },
                                    ]}
                                >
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
                    </View>
                </View>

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
                <View style={styles.sectionHeader}>
                    <Text style={S.sectionTitle}>선택 날짜의 task</Text>
                    <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                        그날 해야 했던 체크인 항목들이에요
                    </Text>
                </View>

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

                            return (
                                <View
                                    key={task.taskId}
                                    style={[
                                        styles.dayTaskCard,
                                        { backgroundColor: C.bg300, borderColor: C.border100 },
                                        theme.shadows.card,
                                    ]}
                                >
                                    <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                                        <View style={{ flex: 1, paddingRight: Spacing.sm }}>
                                            <Text style={[styles.dayTaskTitle, { color: C.text100 }]}>
                                                {task.title}
                                            </Text>

                                            {!!task.description && (
                                                <Text
                                                    style={[
                                                        S.caption,
                                                        {
                                                            color: C.text400,
                                                            marginTop: Spacing.xs,
                                                            lineHeight: 18,
                                                        },
                                                    ]}
                                                >
                                                    {task.description}
                                                </Text>
                                            )}
                                        </View>

                                        <View
                                            style={[
                                                styles.dayTaskStatusBadge,
                                                {
                                                    backgroundColor: isCompleted
                                                        ? C.successBg
                                                        : isMissed
                                                            ? C.warningBg
                                                            : C.primaryGlow,
                                                    borderColor: isCompleted
                                                        ? C.successBorder
                                                        : isMissed
                                                            ? C.warningBorder
                                                            : C.primaryBorder,
                                                },
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    S.caption,
                                                    {
                                                        color: isCompleted
                                                            ? C.success
                                                            : isMissed
                                                                ? C.warning
                                                                : C.primary,
                                                        fontWeight: '700',
                                                    },
                                                ]}
                                            >
                                                {isCompleted ? '완료' : isMissed ? '실패' : '대기'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.dayTaskMetaRow}>
                                        <View
                                            style={[
                                                styles.dayTaskMetaBadge,
                                                {
                                                    backgroundColor:
                                                        task.actionKind === 'MEASUREMENT'
                                                            ? C.warningBg
                                                            : C.bg400,
                                                    borderColor:
                                                        task.actionKind === 'MEASUREMENT'
                                                            ? C.warningBorder
                                                            : C.border100,
                                                },
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    S.caption,
                                                    {
                                                        color:
                                                            task.actionKind === 'MEASUREMENT'
                                                                ? C.warning
                                                                : C.text300,
                                                        fontWeight: '700',
                                                    },
                                                ]}
                                            >
                                                {getTaskKindLabel(task.actionKind)}
                                            </Text>
                                        </View>

                                        {!!task.verificationMethod && (
                                            <Text style={[S.caption, { color: C.text400 }]}>
                                                인증: {getVerificationMethodLabel(task.verificationMethod)}
                                            </Text>
                                        )}
                                    </View>

                                    <TouchableOpacity
                                        style={[
                                            styles.dayTaskActionButton,
                                            {
                                                backgroundColor:
                                                    task.status === 'COMPLETED'
                                                        ? C.bg400
                                                        : task.status === 'MISSED'
                                                            ? C.warningBg
                                                            : C.primary,
                                                borderColor:
                                                    task.status === 'COMPLETED'
                                                        ? C.border100
                                                        : task.status === 'MISSED'
                                                            ? C.warningBorder
                                                            : C.primary,
                                            },
                                        ]}
                                        onPress={() => handleTaskActionPress(task)}
                                        activeOpacity={0.85}
                                    >
                                        <Text
                                            style={[
                                                styles.dayTaskActionButtonText,
                                                {
                                                    color:
                                                        task.status === 'COMPLETED'
                                                            ? C.text200
                                                            : task.status === 'MISSED'
                                                                ? C.warning
                                                                : '#fff',
                                                },
                                            ]}
                                        >
                                            {getTaskActionButtonLabel(task.status)}
                                        </Text>
                                    </TouchableOpacity>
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
                <View style={styles.sectionHeader}>
                    <Text style={S.sectionTitle}>인증 피드</Text>
                    <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                        선택한 날짜의 체크인 기록을 피드처럼 볼 수 있어요
                    </Text>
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
                                            <Ionicons
                                                name="hardware-chip-outline"
                                                size={14}
                                                color={C.text300}
                                            />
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
                                            <Ionicons
                                                name="hardware-chip-outline"
                                                size={14}
                                                color={C.text300}
                                            />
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
    },
    sectionHeader: {
        marginBottom: Spacing.md,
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
        padding: Spacing.lg,
        marginBottom: Spacing.md,
    },
    dayTaskTitle: {
        fontSize: 16,
        fontWeight: '700',
        lineHeight: 22,
    },
    dayTaskStatusBadge: {
        borderWidth: 1,
        borderRadius: Radius.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    dayTaskMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: Spacing.sm,
    },
    dayTaskMetaBadge: {
        borderWidth: 1,
        borderRadius: Radius.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    dayTaskActionButton: {
        marginTop: Spacing.md,
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingVertical: Spacing.sm,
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
    handle: {backgroundColor: undefined},
    reasonOption: {
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.sm,
    },
});