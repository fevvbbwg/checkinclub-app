import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown, SlideInLeft, SlideInRight, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { TodayTask } from '@/types/goal';
import homeService from '@/services/HomeService';
import checkInService from '@/services/checkinService';
import goalService from '@/services/goalService';
import crewService from '@/services/CrewService';
import CheckInModal from '@/components/ui/checkin/CheckInModal';
import CheckInResultModal from '@/components/ui/checkin/CheckInResultModal';
import Sheet from '@components/v4/Sheet';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Progress from '@components/v4/Progress';
import MorphText from '@components/v4/MorphText';
import { R4, T, V4 } from '@/constants/v4';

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

const rise = (i: number) => FadeInDown.delay(60 + i * 55).springify().damping(18).stiffness(180);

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

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/** 목표 성격에 맞는 아이콘 */
function groupIcon(name: string): IconName {
    if (/운동|걷|런|달리|헬스|요가|스트레칭|감량|다이어트/.test(name)) return 'barbell-outline';
    if (/공부|학습|독서|책|시험|어학|영단어|읽기/.test(name)) return 'book-outline';
    if (/돈|저축|재테크|투자|절약/.test(name)) return 'wallet-outline';
    if (/취미|그림|악기|기타|사진|명상|플라워/.test(name)) return 'color-palette-outline';
    return 'flag-outline';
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
        expGained?: number; isVehicleUpgraded?: boolean; newVehicleLevel?: number; newVehicleName?: string; remainingTodayTasks?: number; paceDown?: boolean; goalCompletionRate?: number; actionTitle?: string;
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
                remainingTodayTasks: res.remainingTodayTasks,
                paceDown: res.paceDown,
                goalCompletionRate: res.goalCompletionRate,
                actionTitle: res.actionTitle,
            });
        } catch (e: any) {
            Alert.alert('알림', e?.response?.data?.message || '체크인 중 오류가 발생했어요');
        } finally {
            setCheckingIn(false);
        }
    };

    const onTasks = viewState === 'tasks' && !!selectedCrew;
    const crewPct = onTasks
        ? Math.round((selectedCrew!.totalDone / (selectedCrew!.totalCount || 1)) * 100)
        : totalPercent;

    return (
        <>
            <Sheet visible={visible} onClose={onClose}>
                {(close) => (
                    <>
                        {/* 헤더 */}
                        <View style={styles.header}>
                            {onTasks ? (
                                <Press style={styles.headerBtn} scale={0.88} onPress={() => setViewState('folders')} hitSlop={10}>
                                    <Ionicons name="chevron-back" size={20} color={V4.ink} />
                                </Press>
                            ) : (
                                <View style={styles.headerIcon}>
                                    <Ionicons name="checkmark" size={20} color={V4.onRed} />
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

                            <Press style={styles.headerBtn} scale={0.88} onPress={close} hitSlop={10}>
                                <Ionicons name="close" size={20} color={V4.ink3} />
                            </Press>
                        </View>

                        {/* 전체 진행률 — 시트 열자마자 오늘 상태가 한 줄로 보인다 */}
                        {tasks.length > 0 && (
                            <View style={styles.topBar}>
                                <Progress percent={crewPct} height={8} style={styles.flex} />
                                <MorphText value={`${crewPct}%`} style={styles.topPct} stagger={30} />
                            </View>
                        )}

                        {loadingTasks ? (
                            <View style={styles.center}>
                                <ActivityIndicator color={V4.red} />
                            </View>
                        ) : tasks.length === 0 ? (
                            <View style={styles.center}>
                                <Ionicons name="flag-outline" size={30} color={V4.ink4} />
                                <Text style={styles.emptyText}>오늘 할 일이 없어요</Text>
                                <Text style={styles.emptySub}>목표를 만들고 레이스를 시작해 보세요</Text>
                            </View>
                        ) : onTasks ? (
                            <Animated.View
                                key="tasks"
                                entering={SlideInRight.springify().damping(20).stiffness(220)}
                                style={styles.flex}
                            >
                                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
                                    {selectedCrew!.goals.map((goal, gi) => (
                                        <Animated.View key={goal.goalId} entering={rise(gi)}>
                                            <Card padding={0}>
                                                <View style={styles.goalHead}>
                                                    <Text style={styles.goalTitle} numberOfLines={1}>{goal.goalTitle}</Text>
                                                    <Text style={styles.goalCount}>{goal.doneCount}/{goal.tasks.length}</Text>
                                                </View>
                                                {goal.tasks.map((t, i) => {
                                                    const done = t.status === 'COMPLETED';
                                                    return (
                                                        <Press
                                                            key={t.taskId}
                                                            scale={done ? 1 : 0.98}
                                                            haptic={done ? 'none' : 'light'}
                                                            onPress={() => handleTaskPress(t)}
                                                            style={[styles.taskRow, i > 0 && styles.divider]}
                                                        >
                                                            {done ? (
                                                                <Animated.View
                                                                    entering={ZoomIn.springify().damping(12).stiffness(260)}
                                                                    style={[styles.box, styles.boxOn]}
                                                                >
                                                                    <Ionicons name="checkmark" size={14} color={V4.onRed} />
                                                                </Animated.View>
                                                            ) : (
                                                                <View style={styles.box} />
                                                            )}
                                                            <View style={styles.flex}>
                                                                <Text style={[styles.taskTitle, done && styles.taskDone]} numberOfLines={1}>
                                                                    {t.title}
                                                                </Text>
                                                                {!!t.milestoneName && (
                                                                    <Text style={styles.taskMeta} numberOfLines={1}>{t.milestoneName}</Text>
                                                                )}
                                                            </View>
                                                            {done ? (
                                                                <Text style={styles.doneTag}>완료</Text>
                                                            ) : (
                                                                <View style={styles.goBtn}>
                                                                    <Text style={styles.goText}>체크인</Text>
                                                                </View>
                                                            )}
                                                        </Press>
                                                    );
                                                })}
                                            </Card>
                                        </Animated.View>
                                    ))}
                                </ScrollView>
                            </Animated.View>
                        ) : (
                            <Animated.View
                                key="folders"
                                entering={SlideInLeft.springify().damping(20).stiffness(220)}
                                style={styles.flex}
                            >
                                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
                                    {groups.map((g, gi) => {
                                        const pct = Math.round((g.totalDone / (g.totalCount || 1)) * 100);
                                        const left = g.totalCount - g.totalDone;
                                        const allDone = left === 0;
                                        return (
                                            <Animated.View key={g.folderKey} entering={rise(gi)}>
                                                <Card onPress={() => { setSelectedCrew(g); setViewState('tasks'); }}>
                                                    <View style={styles.row}>
                                                        <View style={styles.thumb}>
                                                            <Ionicons name={groupIcon(g.crewName)} size={20} color={V4.red} />
                                                        </View>

                                                        <View style={styles.flex}>
                                                            <Text style={styles.groupName} numberOfLines={1}>{g.crewName}</Text>
                                                            <View style={styles.chipRow}>
                                                                <View style={[styles.chip, !g.isPersonal && styles.chipCrew]}>
                                                                    <Text style={[styles.chipText, !g.isPersonal && styles.chipTextCrew]}>
                                                                        {g.isPersonal ? '개인' : '크루'}
                                                                    </Text>
                                                                </View>
                                                                <Text style={styles.meta}>할 일 {g.totalCount}개</Text>
                                                            </View>
                                                        </View>

                                                        <Text style={[styles.groupCount, allDone && styles.groupCountDone]}>
                                                            {g.totalDone}/{g.totalCount}
                                                        </Text>
                                                    </View>

                                                    <Progress percent={pct} height={6} delay={120 + gi * 70} style={styles.groupBar} />

                                                    <View style={styles.footRow}>
                                                        <Text style={styles.footPct}>{pct}%</Text>
                                                        {allDone ? (
                                                            <View style={styles.footInline}>
                                                                <Ionicons name="checkmark-circle" size={14} color={V4.ok} />
                                                                <Text style={styles.footDoneText}>모두 완료</Text>
                                                            </View>
                                                        ) : (
                                                            <View style={styles.footInline}>
                                                                <Text style={styles.footLeftText}>{left}개 남음</Text>
                                                                <Ionicons name="chevron-forward" size={14} color={V4.red} />
                                                            </View>
                                                        )}
                                                    </View>
                                                </Card>
                                            </Animated.View>
                                        );
                                    })}
                                </ScrollView>
                            </Animated.View>
                        )}
                    </>
                )}
            </Sheet>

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
                remainingTodayTasks={result?.remainingTodayTasks}
                paceDown={result?.paceDown}
                goalCompletionRate={result?.goalCompletionRate}
                actionTitle={result?.actionTitle}
                onClose={() => setResult(null)}
            />
        </>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },

    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
    headerBtn: {
        width: 38, height: 38, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: V4.surface,
    },
    headerIcon: {
        width: 38, height: 38, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: V4.red,
    },
    headerText: { flex: 1 },
    title: { ...T.h, color: V4.ink },
    sub: { ...T.small, color: V4.ink3, marginTop: 1 },

    topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, marginBottom: 2 },
    topPct: { ...T.bodyB, color: V4.red },

    list: { paddingTop: 14, paddingBottom: 24, gap: 10 },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
    emptyText: { ...T.h, color: V4.ink, marginTop: 4 },
    emptySub: { ...T.body, color: V4.ink3 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    thumb: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },
    groupName: { ...T.bodyB, color: V4.ink },
    chipRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
    chip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: R4.full, backgroundColor: V4.surface },
    chipCrew: { backgroundColor: V4.redSoft },
    chipText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    chipTextCrew: { color: V4.red },
    meta: { ...T.small, color: V4.ink3 },
    groupCount: { ...T.h, color: V4.ink },
    groupCountDone: { color: V4.ok },

    groupBar: { marginTop: 14 },
    footRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
    footPct: { ...T.caption, color: V4.ink3 },
    footInline: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    footDoneText: { ...T.caption, color: V4.ok },
    footLeftText: { ...T.caption, color: V4.red },

    goalHead: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        gap: 10, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 6,
    },
    goalTitle: { flex: 1, ...T.bodyB, color: V4.ink },
    goalCount: { ...T.caption, color: V4.ink3 },

    taskRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        paddingHorizontal: 18, paddingVertical: 13,
    },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    box: {
        width: 22, height: 22, borderRadius: 11,
        borderWidth: 1.5, borderColor: V4.ink4,
        alignItems: 'center', justifyContent: 'center',
    },
    boxOn: { backgroundColor: V4.red, borderColor: V4.red },
    taskTitle: { ...T.bodyB, fontSize: 14, color: V4.ink },
    taskDone: { color: V4.ink4, textDecorationLine: 'line-through' },
    taskMeta: { ...T.small, fontSize: 12, color: V4.ink3, marginTop: 1 },
    doneTag: { ...T.caption, color: V4.ink4 },
    goBtn: {
        paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: R4.full, backgroundColor: V4.red,
    },
    goText: { ...T.caption, color: V4.onRed },
});
