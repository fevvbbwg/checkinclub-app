import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, {
    Extrapolation,
    interpolate,
    runOnJS,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
    SharedValue,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';
import { TodayTask } from '@/types/goal';
import homeService from '@/services/HomeService';
import checkInService from '@/services/checkinService';
import goalService from '@/services/goalService';
import crewService from '@/services/CrewService';
import CheckInModal from '@/components/ui/checkin/CheckInModal';
import CheckInResultModal from '@/components/ui/checkin/CheckInResultModal';
import PixelIcon from '@components/pixel/PixelIcon';
import GradientBackground from '@components/pixel/GradientBackground';


interface GoalGroup {
    goalId: number;
    goalTitle: string;
    tasks: TodayTask[];
    doneCount: number;
}

interface CrewGroup {
    folderKey: string;
    crewId: number | null;
    crewName: string;
    isPersonal: boolean;
    goals: GoalGroup[];
    totalDone: number;
    totalCount: number;
}


const { width: SW, height: SH } = Dimensions.get('window');
const H_PAD = 22;
const CARD_W = SW - H_PAD * 2;

const TAB_H = 0;
const FOLDER_BODY_H = 210;
const FOLDER_TOTAL = TAB_H + FOLDER_BODY_H;
const FOLDER_GAP = 16;
const FOLDER_SNAP = FOLDER_TOTAL + FOLDER_GAP;

const TASK_H = 210;
const TASK_GAP = 12;
const TASK_SNAP = TASK_H + TASK_GAP;

const SHEET_H = Math.round(SH * 0.84);
const HANDLE_H = 26;
const BOTTOM_PAD = Platform.OS === 'ios' ? 34 : 20;
const HEADER_H = 54;

const CARD_AREA_H = SHEET_H - HANDLE_H - HEADER_H - Spacing.lg - BOTTOM_PAD;
const FOLDER_CENTER_OFFSET = Math.max(0, (CARD_AREA_H - FOLDER_TOTAL) / 2);
const TASK_CENTER_OFFSET = Math.max(0, (CARD_AREA_H - TASK_H) / 2);


const CREW_ACCENT = ['#FF3048', '#7E54C9', '#5B8DEF', '#F39B28', '#27C36A', '#FF7596'];
const INDIVIDUAL_ACCENT = '#9A8BB5';

const SOFT_SHADOW = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 4,
};


const AnimatedFlatList = Animated.createAnimatedComponent(FlatList) as any;


function buildGroups(
    tasks: TodayTask[],
    goalCrewMap: Map<number, { crewId: number; crewName: string } | null>,
): CrewGroup[] {
    const folderMap = new Map<string, CrewGroup>();

    for (const task of tasks) {
        const info = goalCrewMap.get(task.goalId) ?? null;

        const key = info ? `crew_${info.crewId}` : `goal_${task.goalId}`;

        if (!folderMap.has(key)) {
            folderMap.set(key, {
                folderKey: key,
                crewId: info?.crewId ?? null,
                crewName: info ? info.crewName : (task.goalTitle ?? `목표 #${task.goalId}`),
                isPersonal: !info,
                goals: [],
                totalDone: 0,
                totalCount: 0,
            });
        }
        const folder = folderMap.get(key)!;
        let g = folder.goals.find(x => x.goalId === task.goalId);
        if (!g) {
            g = { goalId: task.goalId, goalTitle: task.goalTitle ?? `목표 #${task.goalId}`, tasks: [], doneCount: 0 };
            folder.goals.push(g);
        }
        g.tasks.push(task);
        if (task.status === 'COMPLETED') { g.doneCount++; folder.totalDone++; }
        folder.totalCount++;
    }

    for (const folder of folderMap.values()) {
        for (const goal of folder.goals) {
            goal.tasks.sort((a, b) =>
                (a.status === 'COMPLETED' ? 1 : 0) - (b.status === 'COMPLETED' ? 1 : 0),
            );
        }
        folder.goals.sort((a, b) =>
            a.doneCount / (a.tasks.length || 1) - b.doneCount / (b.tasks.length || 1),
        );
    }

    const crewFolders: CrewGroup[] = [];
    const personalFolders: CrewGroup[] = [];
    for (const [key, folder] of folderMap) {
        if (key.startsWith('crew_')) crewFolders.push(folder);
        else personalFolders.push(folder);
    }
    return [...crewFolders, ...personalFolders];
}


interface QuickCheckInSheetProps {
    visible: boolean;
    onClose: () => void;
}

type ViewState = 'folders' | 'tasks';

export default function QuickCheckInSheet({ visible, onClose }: QuickCheckInSheetProps) {
    const { theme, isDark } = useTheme();
    const C = theme.colors;

    const [tasks, setTasks] = useState<TodayTask[]>([]);
    const [goalCrewMap, setGoalCrewMap] = useState<Map<number, { crewId: number; crewName: string } | null>>(new Map());
    const [loadingTasks, setLoadingTasks] = useState(false);

    const [viewState, setViewState] = useState<ViewState>('folders');
    const [selectedCrew, setSelectedCrew] = useState<CrewGroup | null>(null);

    const folderScrollY = useSharedValue(0);
    const taskScrollY = useSharedValue(0);
    const folderOpacity = useSharedValue(1);
    const folderTransX = useSharedValue(0);
    const taskOpacity = useSharedValue(0);
    const taskTransX = useSharedValue(28);

    const [checkInVisible, setCheckInVisible] = useState(false);
    const [selectedTask, setSelectedTask] = useState<TodayTask | null>(null);
    const [checkInNote, setCheckInNote] = useState('');
    const [valueReported, setValueReported] = useState('');
    const [checkInPhoto, setCheckInPhoto] = useState<string | null>(null);
    const [checkingIn, setCheckingIn] = useState(false);
    const [result, setResult] = useState<{ aiFeedback?: string; currentStreak?: number; distanceEarned?: number; expGained?: number; isVehicleUpgraded?: boolean; newVehicleLevel?: number; newVehicleName?: string } | null>(null);

    const folderScrollHandler = useAnimatedScrollHandler(e => { folderScrollY.value = e.contentOffset.y; });
    const taskScrollHandler = useAnimatedScrollHandler(e => { taskScrollY.value = e.contentOffset.y; });

    const folderPaneStyle = useAnimatedStyle(() => ({
        opacity: folderOpacity.value,
        transform: [{ translateX: folderTransX.value }],
    }));
    const taskPaneStyle = useAnimatedStyle(() => ({
        opacity: taskOpacity.value,
        transform: [{ translateX: taskTransX.value }],
    }));

    useEffect(() => {
        if (visible) {
            setViewState('folders');
            setSelectedCrew(null);
            folderOpacity.value = 1; folderTransX.value = 0;
            taskOpacity.value = 0; taskTransX.value = 28;
            folderScrollY.value = 0; taskScrollY.value = 0;
            loadTasks();
        }
    }, [visible]);

    const loadTasks = async () => {
        try {
            setLoadingTasks(true);
            const [homeData, myCrews] = await Promise.all([
                homeService.getDashboard(),
                crewService.getMyCrews().catch(() => []),
            ]);
            const newTasks = homeData.todayTasks ?? [];
            const crews = myCrews ?? [];
            const entries = await Promise.all(
                crews.map(async crew => {
                    try {
                        const goal = await goalService.getMyGoalInCrew(crew.crewId);
                        return { goalId: goal.goalId, crewId: crew.crewId, crewName: crew.crewName };
                    } catch { return null; }
                }),
            );
            const map = new Map<number, { crewId: number; crewName: string } | null>();
            for (const e of entries) if (e) map.set(e.goalId, { crewId: e.crewId, crewName: e.crewName });
            const freshGroups = buildGroups(newTasks, map);
            setTasks(newTasks);
            setGoalCrewMap(map);
            setSelectedCrew(prev =>
                prev ? (freshGroups.find(g => g.folderKey === prev.folderKey) ?? prev) : null,
            );
        } catch {
            setTasks([]); setGoalCrewMap(new Map());
        } finally {
            setLoadingTasks(false);
        }
    };

    const groups = useMemo(() => buildGroups(tasks, goalCrewMap), [tasks, goalCrewMap]);
    const totalDone = tasks.filter(t => t.status === 'COMPLETED').length;

    const openFolder = (crew: CrewGroup) => {
        setSelectedCrew(crew);
        taskScrollY.value = 0;
        folderOpacity.value = withTiming(0, { duration: 160 });
        folderTransX.value = withTiming(-18, { duration: 160 });
        taskTransX.value = 28;
        taskOpacity.value = withTiming(1, { duration: 220 });
        taskTransX.value = withSpring(0, { damping: 20, stiffness: 180 }, () => {
            runOnJS(setViewState)('tasks');
        });
    };

    const goBack = () => {
        taskOpacity.value = withTiming(0, { duration: 150 });
        taskTransX.value = withTiming(18, { duration: 150 });
        folderTransX.value = -18;
        folderOpacity.value = withTiming(1, { duration: 220 });
        folderTransX.value = withSpring(0, { damping: 20, stiffness: 180 }, () => {
            runOnJS(setViewState)('folders');
        });
    };

    const handleTaskPress = (task: TodayTask) => {
        if (task.status === 'COMPLETED') return;
        setSelectedTask(task);
        setCheckInNote('');
        setValueReported('');
        setCheckInPhoto(null);
        onClose();
        setCheckInVisible(true);
    };

    const handlePhotoPress = () => {
        Alert.alert('인증 사진', '사진을 어떻게 추가할까요?', [
            {
                text: '카메라로 촬영', onPress: async () => {
                    const { status } = await ImagePicker.requestCameraPermissionsAsync();
                    if (status !== 'granted') { Alert.alert('권한 필요', '카메라 접근 권한이 필요해요'); return; }
                    const r = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.7 });
                    if (!r.canceled) setCheckInPhoto(r.assets[0].uri);
                },
            },
            {
                text: '갤러리에서 선택', onPress: async () => {
                    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                    if (status !== 'granted') { Alert.alert('권한 필요', '사진 접근 권한이 필요해요'); return; }
                    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [4, 3], quality: 0.7 });
                    if (!r.canceled) setCheckInPhoto(r.assets[0].uri);
                },
            },
            { text: '취소', style: 'cancel' },
        ]);
    };

    const handleCheckInSubmit = async () => {
        if (!selectedTask) return;
        const method = selectedTask.verificationMethod;
        const needsPhoto = ['PHOTO_ONLY', 'PHOTO_TEXT', 'NUMERIC_PHOTO'].includes(method);
        const needsText = ['TEXT_ONLY', 'PHOTO_TEXT'].includes(method);
        const needsNum = selectedTask.actionKind === 'MEASUREMENT' || ['NUMERIC_ONLY', 'NUMERIC_PHOTO'].includes(method);
        if (needsPhoto && !checkInPhoto) { Alert.alert('입력 필요', '인증 사진을 추가해 주세요.'); return; }
        if (needsText && !checkInNote.trim()) { Alert.alert('입력 필요', '오늘 기록을 입력해 주세요.'); return; }
        if (needsNum && (!valueReported.trim() || isNaN(Number(valueReported)))) { Alert.alert('입력 필요', '올바른 측정값을 입력해 주세요.'); return; }
        setCheckingIn(true);
        try {
            const result = await checkInService.checkInWithPhoto(
                selectedTask.taskId, checkInNote, checkInPhoto,
                needsNum ? Number(valueReported) : undefined,
            );
            setCheckInVisible(false);
            setSelectedTask(null);
            setResult({
                aiFeedback: result.aiFeedback,
                currentStreak: result.currentStreak,
                distanceEarned: result.distanceEarned,
                expGained: result.expGained,
                isVehicleUpgraded: result.isVehicleUpgraded,
                newVehicleLevel: result.newVehicleLevel,
                newVehicleName: result.newVehicleName,
            });
        } catch (e: any) {
            Alert.alert('알림', e?.response?.data?.message || '체크인 중 오류가 발생했어요');
        } finally {
            setCheckingIn(false);
        }
    };

    const backdropColor = 'rgba(43, 25, 60, 0.35)';
    const cardBg = 'rgba(255, 255, 255, 0.97)';
    const headerBtnBorder = 'rgba(255,255,255,0.9)';
    const headerBtnBg = 'rgba(255,255,255,0.72)';
    const progressTrackBg = '#F1E4EC';

    return (
        <>
            <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
                <View style={{ flex: 1 }}>
                    <TouchableOpacity
                        style={[styles.backdrop, { backgroundColor: backdropColor }]}
                        activeOpacity={1}
                        onPress={onClose}
                    />

                    <View style={styles.sheet}>
                        <GradientBackground />
                        <View style={styles.handle} />
                        <View style={styles.header}>
                        {viewState === 'tasks' ? (
                            <TouchableOpacity
                                onPress={goBack}
                                style={[styles.headerBtn, { borderColor: headerBtnBorder, backgroundColor: headerBtnBg }]}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="chevron-back" size={17} color={C.text200} />
                            </TouchableOpacity>
                        ) : (
                            <View style={[styles.headerBtn, { backgroundColor: '#FFE3EC', borderColor: '#FFC0D0' }]}>
                                <PixelIcon name="bolt" size={16} />
                            </View>
                        )}
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={[styles.headerTitle, { color: C.text100 }]} numberOfLines={1}>
                                {viewState === 'tasks' ? selectedCrew?.crewName : '빠른 체크인'}
                            </Text>
                            {!loadingTasks && tasks.length > 0 && (
                                <Text style={[styles.headerSub, { color: C.text400 }]}>
                                    {viewState === 'tasks'
                                        ? `${selectedCrew?.totalDone ?? 0}/${selectedCrew?.totalCount ?? 0} 완료`
                                        : `전체 ${totalDone}/${tasks.length} 완료`}
                                </Text>
                            )}
                        </View>
                        <TouchableOpacity
                            onPress={onClose}
                            style={[styles.headerBtn, { borderColor: headerBtnBorder, backgroundColor: headerBtnBg }]}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Ionicons name="close" size={17} color={C.text300} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.cardArea}>
                        <Animated.View
                            pointerEvents={viewState === 'folders' ? 'auto' : 'none'}
                            style={[StyleSheet.absoluteFill, folderPaneStyle]}
                        >
                            {loadingTasks ? (
                                <View style={styles.centerBox}>
                                    <ActivityIndicator color={C.text300} size="large" />
                                    <Text style={[styles.centerText, { color: C.text300 }]}>불러오는 중...</Text>
                                </View>
                            ) : tasks.length === 0 ? (
                                <View style={styles.centerBox}>
                                    <Ionicons name="folder-open-outline" size={52} color={C.text400} />
                                    <Text style={[styles.centerText, { color: C.text300 }]}>오늘 할 일이 없어요</Text>
                                    <Text style={[styles.centerSub, { color: C.text400 }]}>목표를 설정하고 레이스를 시작하세요</Text>
                                </View>
                            ) : (
                                <AnimatedFlatList
                                    data={groups}
                                    keyExtractor={(item: CrewGroup) => item.folderKey}
                                    onScroll={folderScrollHandler}
                                    scrollEventThrottle={16}
                                    showsVerticalScrollIndicator={false}
                                    snapToOffsets={groups.map((_, i) => i * FOLDER_SNAP)}
                                    decelerationRate="fast"
                                    contentContainerStyle={{
                                        paddingTop: FOLDER_CENTER_OFFSET,
                                        paddingBottom: FOLDER_CENTER_OFFSET,
                                    }}
                                    renderItem={({ item, index }: { item: CrewGroup; index: number }) => (
                                        <FolderCard
                                            crew={item}
                                            paletteIndex={index}
                                            cardIndex={index}
                                            scrollY={folderScrollY}
                                            cardBg={cardBg}
                                            progressTrackBg={progressTrackBg}
                                            onPress={() => openFolder(item)}
                                        />
                                    )}
                                />
                            )}
                        </Animated.View>

                        <Animated.View
                            pointerEvents={viewState === 'tasks' ? 'auto' : 'none'}
                            style={[StyleSheet.absoluteFill, taskPaneStyle]}
                        >
                            {selectedCrew && (
                                <TaskPane
                                    crew={selectedCrew}
                                    scrollY={taskScrollY}
                                    scrollHandler={taskScrollHandler}
                                    cardBg={cardBg}
                                    onTaskPress={handleTaskPress}
                                />
                            )}
                        </Animated.View>
                        </View>
                    </View>
                </View>
            </Modal>

            <CheckInModal
                visible={checkInVisible}
                action={selectedTask}
                note={checkInNote}
                setNote={setCheckInNote}
                valueReported={valueReported}
                setValueReported={setValueReported}
                photo={checkInPhoto}
                loading={checkingIn}
                onPhotoPress={handlePhotoPress}
                onSubmit={handleCheckInSubmit}
                onClose={() => { if (!checkingIn) { setCheckInVisible(false); setSelectedTask(null); } }}
            />

            <CheckInResultModal
                visible={result !== null}
                aiFeedback={result?.aiFeedback}
                currentStreak={result?.currentStreak}
                distanceEarned={result?.distanceEarned}
                expGained={result?.expGained}
                isVehicleUpgraded={result?.isVehicleUpgraded}
                newVehicleLevel={result?.newVehicleLevel}
                newVehicleName={result?.newVehicleName}
                onClose={() => setResult(null)}
            />
        </>
    );
}


const PERSONAL_ACCENT = ['#7E54C9', '#FF3048', '#5B8DEF', '#27C36A', '#FF7596', '#F39B28'];

function FolderCard({
    crew, paletteIndex, cardIndex, scrollY, cardBg, progressTrackBg, onPress,
}: {
    crew: CrewGroup;
    paletteIndex: number;
    cardIndex: number;
    scrollY: SharedValue<number>;
    cardBg: string;
    progressTrackBg: string;
    onPress: () => void;
}) {
    const { theme, isDark } = useTheme();
    const C = theme.colors;

    const isCrew = !crew.isPersonal;
    const allDone = crew.totalDone === crew.totalCount;
    const accent = isCrew
        ? CREW_ACCENT[paletteIndex % CREW_ACCENT.length]
        : PERSONAL_ACCENT[paletteIndex % PERSONAL_ACCENT.length];
    const progress = crew.totalCount > 0 ? crew.totalDone / crew.totalCount : 0;

    const textPrimary = isDark ? '#FFFFFF' : C.text100;
    const textSub = isDark ? 'rgba(255,255,255,0.38)' : C.text300;
    const textFaint = isDark ? 'rgba(255,255,255,0.28)' : C.text400;
    const textActive = isDark ? 'rgba(255,255,255,0.7)' : C.text200;
    const textDone = isDark ? 'rgba(255,255,255,0.35)' : C.text400;

    const animStyle = useAnimatedStyle(() => {
        const itemCenter = FOLDER_CENTER_OFFSET + cardIndex * FOLDER_SNAP + FOLDER_TOTAL / 2;
        const viewCenter = scrollY.value + CARD_AREA_H / 2;
        const dist = Math.abs(itemCenter - viewCenter);
        const scale = interpolate(dist, [0, FOLDER_SNAP * 0.6], [1, 0.87], Extrapolation.CLAMP);
        const opacity = interpolate(dist, [0, FOLDER_SNAP * 0.5, FOLDER_SNAP], [1, 0.65, 0.3], Extrapolation.CLAMP);
        return { transform: [{ scale }], opacity };
    });

    return (
        <Animated.View style={[animStyle, { marginBottom: FOLDER_GAP, width: CARD_W }]}>
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.88}
                style={[styles.folderBody, { backgroundColor: cardBg, borderColor: `${accent}28` }, SOFT_SHADOW]}
            >
                <View style={[styles.folderTopLine, { backgroundColor: accent }]} />

                <View style={styles.folderInner}>
                    <View style={styles.folderTopRow}>
                        <View style={[styles.folderIconBox, { backgroundColor: `${accent}20` }]}>
                            <PixelIcon name={isCrew ? 'people' : 'flag'} size={24} />
                        </View>
                        <View style={styles.folderNameBlock}>
                            <View style={styles.folderNameRow}>
                                <Text style={[styles.folderName, { color: textPrimary }]} numberOfLines={1}>
                                    {crew.crewName}
                                </Text>
                                {!isCrew && (
                                    <View style={[styles.personalBadge, { backgroundColor: `${accent}20`, borderColor: `${accent}40` }]}>
                                        <Text style={[styles.personalBadgeText, { color: accent }]}>개인</Text>
                                    </View>
                                )}
                            </View>
                            <Text style={[styles.folderMeta, { color: textSub }]}>
                                {isCrew
                                    ? `${crew.goals.length}개 목표`
                                    : `${crew.totalCount}개 액션`}
                            </Text>
                        </View>
                        <View style={styles.folderStatBlock}>
                            <Text style={[styles.folderStatBig, { color: allDone ? '#27C36A' : accent }]}>
                                {crew.totalDone}
                            </Text>
                            <Text style={[styles.folderStatSmall, { color: textFaint }]}>
                                /{crew.totalCount}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.goalList}>
                        {crew.goals.slice(0, 4).map((goal) => {
                            const done = goal.doneCount === goal.tasks.length;
                            return (
                                <View key={goal.goalId} style={styles.goalRow}>
                                    <View style={[styles.goalDot, { backgroundColor: done ? '#27C36A' : accent }]} />
                                    <Text
                                        style={[
                                            styles.goalRowText,
                                            { color: done ? textDone : textActive },
                                            done && styles.strikethrough,
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {goal.goalTitle}
                                    </Text>
                                    <Text style={[styles.goalRowCount, { color: textFaint }]}>
                                        {goal.doneCount}/{goal.tasks.length}
                                    </Text>
                                </View>
                            );
                        })}
                        {crew.goals.length > 4 && (
                            <Text style={[styles.moreGoals, { color: textFaint }]}>
                                +{crew.goals.length - 4}개 더
                            </Text>
                        )}
                    </View>

                    <View style={styles.folderProgressSection}>
                        <View style={[styles.progressTrack, { backgroundColor: progressTrackBg }]}>
                            <View
                                style={[
                                    styles.progressFill,
                                    { width: `${Math.round(progress * 100)}%`, backgroundColor: allDone ? '#27C36A' : accent },
                                ]}
                            />
                        </View>
                        <View style={styles.progressFooter}>
                            <Text style={[styles.progressPct, { color: textFaint }]}>
                                {Math.round(progress * 100)}%
                            </Text>
                            {allDone ? (
                                <Text style={[styles.progressCta, { color: '#27C36A' }]}>모두 완료</Text>
                            ) : (
                                <Text style={[styles.progressCta, { color: accent }]}>
                                    {crew.totalCount - crew.totalDone}개 남음  →
                                </Text>
                            )}
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}


function TaskPane({
    crew, scrollY, scrollHandler, cardBg, onTaskPress,
}: {
    crew: CrewGroup;
    scrollY: SharedValue<number>;
    scrollHandler: any;
    cardBg: string;
    onTaskPress: (task: TodayTask) => void;
}) {
    const { theme } = useTheme();
    const C = theme.colors;

    const allTasks = crew.goals.flatMap(g =>
        g.tasks.map(t => ({ ...t, goalTitle: t.goalTitle ?? g.goalTitle })),
    );
    const sorted = [...allTasks].sort(
        (a, b) => (a.status === 'COMPLETED' ? 1 : 0) - (b.status === 'COMPLETED' ? 1 : 0),
    );
    const pending = sorted.filter(t => t.status !== 'COMPLETED').length;

    if (sorted.length === 0) {
        return (
            <View style={styles.centerBox}>
                <Ionicons name="checkmark-done-circle-outline" size={52} color={C.text400} />
                <Text style={[styles.centerText, { color: C.text300 }]}>할 일이 없어요</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            {pending === 0 && (
                <View style={styles.allDoneBanner}>
                    <PixelIcon name="trophy" size={13} />
                    <Text style={styles.allDoneText}>이 폴더 모두 완료</Text>
                </View>
            )}
            <AnimatedFlatList
                data={sorted}
                keyExtractor={(item: TodayTask) => String(item.taskId)}
                onScroll={scrollHandler}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                snapToOffsets={sorted.map((_: any, i: number) => i * TASK_SNAP)}
                decelerationRate="fast"
                contentContainerStyle={{
                    paddingTop: TASK_CENTER_OFFSET,
                    paddingBottom: TASK_CENTER_OFFSET,
                }}
                renderItem={({ item, index }: { item: TodayTask & { goalTitle?: string }; index: number }) => (
                    <TaskCard
                        task={item}
                        cardIndex={index}
                        total={sorted.length}
                        scrollY={scrollY}
                        cardBg={cardBg}
                        onPress={() => onTaskPress(item)}
                    />
                )}
            />
        </View>
    );
}


function TaskCard({
    task, cardIndex, total, scrollY, cardBg, onPress,
}: {
    task: TodayTask & { goalTitle?: string };
    cardIndex: number;
    total: number;
    scrollY: SharedValue<number>;
    cardBg: string;
    onPress: () => void;
}) {
    const { theme, isDark } = useTheme();
    const C = theme.colors;

    const isDone = task.status === 'COMPLETED';
    const isMeasure = task.actionKind === 'MEASUREMENT';
    const accent = isMeasure ? '#F39B28' : '#FF3048';

    const textPrimary = isDark ? '#FFFFFF' : C.text100;
    const textFaint = isDark ? 'rgba(255,255,255,0.4)' : C.text300;
    const textCounter = isDark ? 'rgba(255,255,255,0.22)' : C.text400;

    const animStyle = useAnimatedStyle(() => {
        const itemCenter = TASK_CENTER_OFFSET + cardIndex * TASK_SNAP + TASK_H / 2;
        const viewCenter = scrollY.value + CARD_AREA_H / 2;
        const dist = Math.abs(itemCenter - viewCenter);
        const scale = interpolate(dist, [0, TASK_SNAP * 0.6], [1, 0.88], Extrapolation.CLAMP);
        const opacity = interpolate(dist, [0, TASK_SNAP * 0.5, TASK_SNAP], [1, 0.6, 0.28], Extrapolation.CLAMP);
        return { transform: [{ scale }], opacity };
    });

    return (
        <Animated.View style={[animStyle, { marginBottom: TASK_GAP, width: CARD_W }]}>
            <View
                style={[
                    styles.taskCard,
                    {
                        height: TASK_H,
                        backgroundColor: cardBg,
                        borderColor: isDone ? C.border100 : `${accent}35`,
                        opacity: isDone ? 0.55 : 1,
                    },
                    !isDone && SOFT_SHADOW,
                ]}
            >
                <View style={[styles.taskBar, { backgroundColor: isDone ? C.border200 : accent }]} />

                <View style={styles.taskInner}>
                    <View style={styles.taskTopRow}>
                        <Text style={[styles.taskGoalLabel, { color: textFaint }]} numberOfLines={1}>
                            {task.goalTitle}
                        </Text>
                        <Text style={[styles.taskCounter, { color: textCounter }]}>
                            {cardIndex + 1} / {total}
                        </Text>
                    </View>

                    <Text
                        style={[
                            styles.taskTitle,
                            {
                                color: isDone ? C.text400 : textPrimary,
                                textDecorationLine: isDone ? 'line-through' : 'none',
                            },
                        ]}
                        numberOfLines={2}
                    >
                        {task.title}
                    </Text>

                    {!!task.description && (
                        <Text
                            style={[styles.taskDescription, { color: isDone ? C.text400 : textFaint }]}
                            numberOfLines={2}
                        >
                            {task.description}
                        </Text>
                    )}

                    {!!task.rationale && !isDone && (
                        <View style={[styles.taskRationale, { backgroundColor: `${accent}12`, borderColor: `${accent}28` }]}>
                            <Ionicons name="sparkles-outline" size={10} color={accent} />
                            <Text style={[styles.taskRationaleText, { color: accent }]} numberOfLines={2}>
                                {task.rationale}
                            </Text>
                        </View>
                    )}

                    <View style={styles.taskFooter}>
                        <View style={[styles.typeBadge, { backgroundColor: `${accent}18`, borderColor: `${accent}40` }]}>
                            <Ionicons
                                name={isMeasure ? 'bar-chart-outline' : 'flash-outline'}
                                size={10}
                                color={accent}
                            />
                            <Text style={[styles.typeText, { color: accent }]}>
                                {isMeasure ? '측정형' : '수행형'}
                            </Text>
                        </View>

                        {isDone ? (
                            <View style={styles.doneChip}>
                                <PixelIcon name="check" size={13} />
                                <Text style={styles.doneChipText}>완료</Text>
                            </View>
                        ) : (
                            <TouchableOpacity
                                onPress={onPress}
                                style={[styles.checkInBtn, { backgroundColor: accent }]}
                                activeOpacity={0.75}
                            >
                                <PixelIcon name="bolt" size={13} tint="#fff" />
                                <Text style={styles.checkInBtnText}>체크인</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        </Animated.View>
    );
}


const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    sheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: SHEET_H,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: H_PAD,
        paddingBottom: BOTTOM_PAD,
        overflow: 'hidden',
    },
    handle: {
        width: 40,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#E3D6F7',
        alignSelf: 'center',
        marginTop: 10,
        marginBottom: 6,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        height: HEADER_H,
        marginBottom: Spacing.lg,
    },
    headerBtn: {
        width: 34, height: 34,
        borderRadius: Radius.md,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '800',
        letterSpacing: -0.2,
        fontFamily: 'Maru',
    },
    headerSub: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 2,
        fontFamily: 'Maru',
    },

    cardArea: { flex: 1 },

    centerBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.md,
    },
    centerText: { fontSize: 15, fontWeight: '700', fontFamily: 'Maru' },
    centerSub: { fontSize: 12, fontWeight: '500', fontFamily: 'Maru' },

    folderTab: {
        width: 62,
        height: TAB_H,
        marginLeft: 18,
        borderTopLeftRadius: 9,
        borderTopRightRadius: 11,
    },
    folderBody: {
        height: FOLDER_BODY_H,
        borderRadius: 20,
        borderWidth: 1,
        overflow: 'hidden',
    },
    folderTopLine: { height: 2, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
    folderInner: {
        flex: 1,
        paddingHorizontal: 20,
        paddingVertical: 16,
        justifyContent: 'space-between',
    },
    folderTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    folderIconBox: { width: 46, height: 46, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
    folderNameBlock: { flex: 1 },
    folderNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
    folderName: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, fontFamily: 'Pretendard-Bold' },
    folderMeta: { fontSize: 11, fontWeight: '600', marginTop: 3, fontFamily: 'Maru' },
    personalBadge: {
        borderWidth: 1,
        borderRadius: 4,
        paddingHorizontal: 5,
        paddingVertical: 2,
    },
    personalBadgeText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.3, fontFamily: 'Maru' },
    folderStatBlock: {
        alignItems: 'flex-end',
        flexDirection: 'row',
        alignSelf: 'flex-end',
        gap: 1,
        paddingBottom: 2,
    },
    folderStatBig: { fontSize: 26, fontWeight: '800', lineHeight: 30, fontFamily: 'Pretendard-Bold' },
    folderStatSmall: { fontSize: 14, fontWeight: '600', paddingBottom: 2, alignSelf: 'flex-end', fontFamily: 'Maru' },

    goalList: { gap: 7 },
    goalRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    goalDot: { width: 5, height: 5, borderRadius: 3 },
    goalRowText: { flex: 1, fontSize: 12, fontWeight: '600', fontFamily: 'Pretendard-Medium' },
    strikethrough: { textDecorationLine: 'line-through' },
    goalRowCount: { fontSize: 10, fontWeight: '700', fontFamily: 'Maru' },
    moreGoals: { fontSize: 10, fontWeight: '600', paddingLeft: 13, fontFamily: 'Maru' },

    folderProgressSection: { gap: 7 },
    progressTrack: { height: 3, borderRadius: 2, overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: 2 },
    progressFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    progressPct: { fontSize: 10, fontWeight: '700', fontFamily: 'Maru' },
    progressCta: { fontSize: 11, fontWeight: '700', fontFamily: 'Maru' },

    taskCard: {
        borderRadius: 20,
        borderWidth: 1,
        flexDirection: 'row',
        overflow: 'hidden',
    },
    taskBar: { width: 4 },
    taskInner: {
        flex: 1,
        paddingHorizontal: 18,
        paddingVertical: 18,
        justifyContent: 'space-between',
    },
    taskTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    taskGoalLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3, flex: 1, marginRight: 8, fontFamily: 'Maru' },
    taskCounter: { fontSize: 11, fontWeight: '600', fontFamily: 'Maru' },
    taskTitle: { fontSize: 18, fontWeight: '800', lineHeight: 25, letterSpacing: -0.3, fontFamily: 'Maru' },
    taskDescription: { fontSize: 12, lineHeight: 17, marginTop: 4, fontFamily: 'Maru' },
    taskRationale: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 5,
        borderWidth: 1,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 5,
        marginTop: 6,
    },
    taskRationaleText: { fontSize: 10, fontWeight: '600', flex: 1, lineHeight: 14, fontFamily: 'Maru' },
    taskFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    typeBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        borderWidth: 1, borderRadius: Radius.xs,
        paddingHorizontal: 7, paddingVertical: 4,
    },
    typeText: { fontSize: 10, fontWeight: '700', fontFamily: 'Maru' },
    doneChip: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        borderWidth: 1, borderRadius: Radius.md,
        paddingHorizontal: 12, paddingVertical: 7,
        borderColor: 'rgba(39,195,106,0.35)',
        backgroundColor: 'rgba(39,195,106,0.1)',
    },
    doneChipText: { fontSize: 12, fontWeight: '700', color: '#27C36A', fontFamily: 'Maru' },
    checkInBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        borderRadius: Radius.md, paddingHorizontal: 16, paddingVertical: 9,
    },
    checkInBtnText: { fontSize: 14, fontWeight: '800', color: '#fff', fontFamily: 'Maru' },

    allDoneBanner: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        borderWidth: 1, borderRadius: Radius.lg, paddingVertical: 8, marginBottom: 10,
        borderColor: 'rgba(39,195,106,0.3)',
        backgroundColor: 'rgba(39,195,106,0.08)',
    },
    allDoneText: { fontSize: 12, fontWeight: '700', color: '#27C36A', fontFamily: 'Maru' },
});
