import React, { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Dimensions,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { SlideInLeft, SlideInRight } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { TodayTask } from '@/types/goal';
import homeService from '@/services/HomeService';
import checkInService from '@/services/checkinService';
import goalService from '@/services/goalService';
import crewService from '@/services/CrewService';
import CheckInModal from '@/components/ui/checkin/CheckInModal';
import CheckInResultModal from '@/components/ui/checkin/CheckInResultModal';
import CarSpinner from '@/components/common/CarSpinner';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';
import Card from '@components/v3/Card';
import Bar from '@components/v3/Bar';
import { R, Type, V3, V3Glass } from '@/constants/v3';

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

const { height: SH } = Dimensions.get('window');
const SHEET_H = Math.round(SH * 0.82);
const BOTTOM_PAD = Platform.OS === 'ios' ? 34 : 20;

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
        // 덜 끝난 목표를 위로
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
    // 남은 게 많은 순
    const remain = (f: CrewGroup) => f.totalCount - f.totalDone;
    crewFolders.sort((a, b) => remain(b) - remain(a));
    personalFolders.sort((a, b) => remain(b) - remain(a));
    return [...crewFolders, ...personalFolders];
}

/** 목표 성격에 맞는 픽셀 아이콘 */
function groupIcon(name: string) {
    if (/운동|걷|런|달리|헬스|요가|스트레칭|감량|다이어트/.test(name)) return 'catExercise';
    if (/공부|학습|독서|책|시험|어학|영단어|읽기/.test(name)) return 'catStudy';
    if (/돈|저축|재테크|투자|절약/.test(name)) return 'catMoney';
    if (/취미|그림|악기|기타|사진|명상|플라워/.test(name)) return 'catHobby';
    return 'flag';
}

interface QuickCheckInSheetProps {
    visible: boolean;
    onClose: () => void;
}

type ViewState = 'folders' | 'tasks';

/**
 * 빠른 체크인 — 하단 시트.
 * 예전 캐러셀(한 화면에 카드 하나)을 걷어내고 목록으로 바꿨다.
 * 카드를 가운데 정렬하느라 위아래로 빈 공간이 크게 생겼고, 오늘 할 일이 몇 개인지
 * 한눈에 안 보였다. 목록이면 스크롤 한 번 없이 전체가 읽힌다.
 */
export default function QuickCheckInSheet({ visible, onClose }: QuickCheckInSheetProps) {
    const [tasks, setTasks] = useState<TodayTask[]>([]);
    const [goalCrewMap, setGoalCrewMap] = useState<Map<number, { crewId: number; crewName: string } | null>>(new Map());
    const [loadingTasks, setLoadingTasks] = useState(false);

    const [viewState, setViewState] = useState<ViewState>('folders');
    const [selectedCrew, setSelectedCrew] = useState<CrewGroup | null>(null);

    const [checkInVisible, setCheckInVisible] = useState(false);
    const [selectedTask, setSelectedTask] = useState<TodayTask | null>(null);
    const [checkInNote, setCheckInNote] = useState('');
    const [valueReported, setValueReported] = useState('');
    const [checkInPhoto, setCheckInPhoto] = useState<string | null>(null);
    const [checkingIn, setCheckingIn] = useState(false);
    const [result, setResult] = useState<{
        aiFeedback?: string; currentStreak?: number; distanceEarned?: number;
        expGained?: number; isVehicleUpgraded?: boolean; newVehicleLevel?: number; newVehicleName?: string;
    } | null>(null);

    useEffect(() => {
        if (!visible) return;
        setViewState('folders');
        setSelectedCrew(null);
        loadTasks();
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
    const totalPercent = tasks.length > 0 ? Math.round((totalDone / tasks.length) * 100) : 0;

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
            const res = await checkInService.checkInWithPhoto(
                selectedTask.taskId, checkInNote, checkInPhoto,
                needsNum ? Number(valueReported) : undefined,
            );
            setCheckInVisible(false);
            setSelectedTask(null);
            setResult({
                aiFeedback: res.aiFeedback,
                currentStreak: res.currentStreak,
                distanceEarned: res.distanceEarned,
                expGained: res.expGained,
                isVehicleUpgraded: res.isVehicleUpgraded,
                newVehicleLevel: res.newVehicleLevel,
                newVehicleName: res.newVehicleName,
            });
        } catch (e: any) {
            Alert.alert('알림', e?.response?.data?.message || '체크인 중 오류가 발생했어요');
        } finally {
            setCheckingIn(false);
        }
    };

    const onTasks = viewState === 'tasks' && !!selectedCrew;

    return (
        <>
            <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
                <View style={styles.root}>
                    <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

                    <GlassView intensity={V3Glass.light.intensity} style={styles.sheet}>
                        <View style={styles.grabber} />

                        {/* 헤더 */}
                        <View style={styles.header}>
                            {onTasks ? (
                                <TouchableOpacity
                                    style={styles.headerBtn}
                                    onPress={() => setViewState('folders')}
                                    hitSlop={10}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name="chevron-back" size={20} color={V3.navy800} />
                                </TouchableOpacity>
                            ) : (
                                <View style={styles.headerIcon}>
                                    <PixelIcon name="flagTall" size={18} tint={V3.red} />
                                </View>
                            )}

                            <View style={styles.headerText}>
                                <Text style={styles.title} numberOfLines={1}>
                                    {onTasks ? selectedCrew!.crewName : '빠른 체크인'}
                                </Text>
                                <Text style={styles.sub}>
                                    {onTasks
                                        ? `${selectedCrew!.totalDone}/${selectedCrew!.totalCount} 완료`
                                        : `오늘 ${totalDone}/${tasks.length} 완료`}
                                </Text>
                            </View>

                            <TouchableOpacity style={styles.headerBtn} onPress={onClose} hitSlop={10} activeOpacity={0.7}>
                                <Ionicons name="close" size={20} color={V3.ink3} />
                            </TouchableOpacity>
                        </View>

                        {/* 전체 진행률 — 시트 열자마자 오늘 상태가 한 줄로 보인다 */}
                        {tasks.length > 0 && (
                            <View style={styles.topBar}>
                                <Bar
                                    percent={onTasks
                                        ? Math.round((selectedCrew!.totalDone / (selectedCrew!.totalCount || 1)) * 100)
                                        : totalPercent}
                                    racer
                                    style={styles.barFlex}
                                />
                                <Text style={styles.topPct}>
                                    {onTasks
                                        ? Math.round((selectedCrew!.totalDone / (selectedCrew!.totalCount || 1)) * 100)
                                        : totalPercent}%
                                </Text>
                            </View>
                        )}

                        {loadingTasks ? (
                            <View style={styles.center}>
                                <CarSpinner size="large" label="오늘 할 일을 불러오는 중..." labelColor={V3.ink3} />
                            </View>
                        ) : tasks.length === 0 ? (
                            <View style={styles.center}>
                                <PixelIcon name="flag" size={34} tint={V3.ink4} />
                                <Text style={styles.emptyText}>오늘 할 일이 없어요</Text>
                                <Text style={styles.emptySub}>목표를 만들고 레이스를 시작해 보세요</Text>
                            </View>
                        ) : onTasks ? (
                            <Animated.View key="tasks" entering={SlideInRight.duration(220)} style={styles.flex}>
                                <ScrollView
                                    showsVerticalScrollIndicator={false}
                                    contentContainerStyle={styles.list}
                                >
                                    {selectedCrew!.goals.map((goal) => (
                                        <Card key={goal.goalId} padding={0}>
                                            <View style={styles.goalHead}>
                                                <Text style={styles.goalTitle} numberOfLines={1}>{goal.goalTitle}</Text>
                                                <Text style={styles.goalCount}>
                                                    {goal.doneCount}/{goal.tasks.length}
                                                </Text>
                                            </View>
                                            {goal.tasks.map((t, i) => {
                                                const done = t.status === 'COMPLETED';
                                                return (
                                                    <TouchableOpacity
                                                        key={t.taskId}
                                                        activeOpacity={done ? 1 : 0.7}
                                                        onPress={() => handleTaskPress(t)}
                                                        style={[styles.taskRow, i > 0 && styles.divider]}
                                                    >
                                                        <View style={[styles.box, done && styles.boxOn]}>
                                                            {done && <Ionicons name="checkmark" size={14} color={V3.onNavy} />}
                                                        </View>
                                                        <View style={styles.flex}>
                                                            <Text
                                                                style={[styles.taskTitle, done && styles.taskDone]}
                                                                numberOfLines={1}
                                                            >
                                                                {t.title}
                                                            </Text>
                                                            {!!t.milestoneName && (
                                                                <Text style={styles.taskMeta} numberOfLines={1}>
                                                                    {t.milestoneName}
                                                                </Text>
                                                            )}
                                                        </View>
                                                        {done ? (
                                                            <Text style={styles.doneTag}>완료</Text>
                                                        ) : (
                                                            <View style={styles.goBtn}>
                                                                <Text style={styles.goText}>체크인</Text>
                                                            </View>
                                                        )}
                                                    </TouchableOpacity>
                                                );
                                            })}
                                        </Card>
                                    ))}
                                </ScrollView>
                            </Animated.View>
                        ) : (
                            <Animated.View key="folders" entering={SlideInLeft.duration(220)} style={styles.flex}>
                                <ScrollView
                                    showsVerticalScrollIndicator={false}
                                    contentContainerStyle={styles.list}
                                >
                                    {groups.map((g) => {
                                        const pct = Math.round((g.totalDone / (g.totalCount || 1)) * 100);
                                        const left = g.totalCount - g.totalDone;
                                        const allDone = left === 0;
                                        return (
                                            <TouchableOpacity
                                                key={g.folderKey}
                                                activeOpacity={0.85}
                                                onPress={() => { setSelectedCrew(g); setViewState('tasks'); }}
                                            >
                                                <Card>
                                                    <View style={styles.row}>
                                                        <View style={styles.thumb}>
                                                            <PixelIcon name={groupIcon(g.crewName)} size={26} />
                                                        </View>

                                                        <View style={styles.flex}>
                                                            <Text style={styles.groupName} numberOfLines={1}>{g.crewName}</Text>
                                                            <View style={styles.chipRow}>
                                                                <View style={[styles.chip, !g.isPersonal && styles.chipCrew]}>
                                                                    <Text style={[styles.chipText, !g.isPersonal && styles.chipTextCrew]}>
                                                                        {g.isPersonal ? '개인' : '크루'}
                                                                    </Text>
                                                                </View>
                                                                <Text style={styles.meta}>액션 {g.totalCount}개</Text>
                                                            </View>
                                                        </View>

                                                        <Text style={[styles.groupCount, allDone && styles.groupCountDone]}>
                                                            {g.totalDone}/{g.totalCount}
                                                        </Text>
                                                    </View>

                                                    <Bar percent={pct} height={8} style={styles.groupBar} />

                                                    <View style={styles.footRow}>
                                                        <Text style={styles.footPct}>{pct}%</Text>
                                                        {allDone ? (
                                                            <View style={styles.footDone}>
                                                                <Ionicons name="checkmark-circle" size={14} color={V3.navy700} />
                                                                <Text style={styles.footDoneText}>모두 완료</Text>
                                                            </View>
                                                        ) : (
                                                            <View style={styles.footLeft}>
                                                                <Text style={styles.footLeftText}>{left}개 남음</Text>
                                                                <Ionicons name="chevron-forward" size={14} color={V3.red} />
                                                            </View>
                                                        )}
                                                    </View>
                                                </Card>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </ScrollView>
                            </Animated.View>
                        )}
                    </GlassView>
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

const styles = StyleSheet.create({
    root: { flex: 1, justifyContent: 'flex-end' },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(16, 27, 54, 0.44)' },
    flex: { flex: 1 },

    sheet: {
        height: SHEET_H,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 16,
        paddingBottom: BOTTOM_PAD,
        backgroundColor: V3Glass.light.fill,
        borderTopWidth: 1,
        borderColor: V3Glass.light.border,
        overflow: 'hidden',
    },
    grabber: {
        width: 44, height: 5, borderRadius: 3,
        backgroundColor: V3.ink4, opacity: 0.5,
        alignSelf: 'center', marginTop: 10, marginBottom: 10,
    },

    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
    headerBtn: {
        width: 36, height: 36, borderRadius: R.sm,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.60)',
        borderWidth: 1, borderColor: V3.line,
    },
    headerIcon: {
        width: 36, height: 36, borderRadius: R.sm,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: V3.redSoft, borderWidth: 1, borderColor: V3.red,
    },
    headerText: { flex: 1 },
    title: { ...Type.h, color: V3.navy800 },
    sub: { ...Type.small, color: V3.ink3, marginTop: 2 },

    topBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 14, marginBottom: 2 },
    barFlex: { flex: 1 },
    topPct: { ...Type.num, color: V3.red },

    list: { paddingTop: 12, paddingBottom: 24, gap: 10 },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
    emptyText: { ...Type.h, color: V3.navy800, marginTop: 4 },
    emptySub: { ...Type.body, color: V3.ink3 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    thumb: {
        width: 44, height: 44, borderRadius: R.md,
        backgroundColor: '#E8EEFB', borderWidth: 1, borderColor: '#D6E0F6',
        alignItems: 'center', justifyContent: 'center',
    },
    groupName: { ...Type.bodyB, color: V3.navy800 },
    chipRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 },
    chip: {
        paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6,
        backgroundColor: V3.cardAlt, borderWidth: 1, borderColor: V3.line,
    },
    chipCrew: { backgroundColor: '#E8EEFB', borderColor: '#C7D5F1' },
    chipText: { ...Type.pixel, color: V3.ink3 },
    chipTextCrew: { color: V3.navy700 },
    meta: { ...Type.small, color: V3.ink4 },
    groupCount: { ...Type.num, color: V3.red },
    groupCountDone: { color: V3.navy700 },

    groupBar: { marginTop: 14 },
    footRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
    footPct: { ...Type.pixel, color: V3.ink3 },
    footDone: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    footDoneText: { ...Type.pixel, color: V3.navy700 },
    footLeft: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    footLeftText: { ...Type.pixel, color: V3.red },

    goalHead: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        gap: 10, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8,
    },
    goalTitle: { flex: 1, ...Type.bodyB, color: V3.navy800 },
    goalCount: { ...Type.pixel, color: V3.ink3 },

    taskRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        paddingHorizontal: 16, paddingVertical: 13,
    },
    divider: { borderTopWidth: 1, borderTopColor: V3.line },
    box: {
        width: 22, height: 22, borderRadius: 7,
        borderWidth: 1.5, borderColor: V3.ink4,
        alignItems: 'center', justifyContent: 'center',
    },
    boxOn: { backgroundColor: V3.navy700, borderColor: V3.navy700 },
    taskTitle: { ...Type.bodyM, color: V3.ink },
    taskDone: { color: V3.ink4, textDecorationLine: 'line-through' },
    taskMeta: { ...Type.small, color: V3.ink4, marginTop: 2 },
    doneTag: { ...Type.pixel, color: V3.ink4 },
    goBtn: {
        paddingHorizontal: 12, paddingVertical: 7,
        borderRadius: R.sm, backgroundColor: V3.red,
    },
    goText: { ...Type.pixel, color: V3.onNavy },
});
