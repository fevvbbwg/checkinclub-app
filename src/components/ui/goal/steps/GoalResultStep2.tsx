import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { CandidateGroup, CandidateAction } from '@/types/goal';
import actionService, { ClassifiedAction } from '@services/ActionService';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Segment from '@components/v4/Segment';
import MorphText from '@components/v4/MorphText';
import StreamText from '@components/v4/StreamText';
import { R4, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ACT_ICONS: IconName[] = ['flag-outline', 'checkmark-done-outline', 'flame-outline', 'star-outline'];

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

interface Assessment { summary: string; insights: string[]; suggestion: string }
interface CustomAct { title: string }

function cleanValue(v: string): string {
    return v.replace(/\\"/g, '"').replace(/\\n/g, ' ').replace(/\\t/g, ' ').replace(/\s+/g, ' ').trim();
}

function pullString(text: string, key: string): string {
    const m = text.match(new RegExp('"' + key + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"'));
    return m ? cleanValue(m[1]) : '';
}

function pullArray(text: string, key: string): string[] {
    const m = text.match(new RegExp('"' + key + '"\\s*:\\s*\\[([\\s\\S]*?)\\]'));
    if (!m) return [];
    const items = m[1].match(/"((?:[^"\\]|\\.)*)"/g) || [];
    return items.map((s) => cleanValue(s.slice(1, -1))).filter((s) => s.length > 0);
}

function normalizeAssessment(raw: any): Assessment {
    let summary = '';
    let insights: string[] = [];
    let suggestion = '';

    if (typeof raw === 'string') {
        summary = raw;
    } else if (raw && typeof raw === 'object') {
        summary = typeof raw.summary === 'string' ? raw.summary : '';
        insights = Array.isArray(raw.insights) ? raw.insights : [];
        suggestion = typeof raw.suggestion === 'string' ? raw.suggestion : '';
    }

    const src = typeof raw === 'string' ? raw : (typeof raw?.summary === 'string' ? raw.summary : '');
    const hasEmbedded = src.includes('"summary"') || src.includes('"insights"') || src.includes('"suggestion"');
    if (hasEmbedded) {
        const s = pullString(src, 'summary');
        const ins = pullArray(src, 'insights');
        const sug = pullString(src, 'suggestion');
        if (s) summary = s;
        if (ins.length) insights = ins;
        if (sug) suggestion = sug;
    }

    insights = insights.filter((i) => typeof i === 'string' && i.trim().length > 0);
    return { summary: summary.trim(), insights, suggestion: suggestion.trim() };
}

interface Props {
    goal: any;
    candidates: CandidateGroup[];
    loadingCandidates: boolean;
    handleSelectCandidates: (candidateGroupId: number) => Promise<void>;
    handleRegenerate: () => Promise<void>;
    handleBack: () => void;
    userContext?: string;
    onComplete?: () => void;
}

/** AI 의 한마디. 빛 위에 얹고, 말은 단어 단위로 흘러나온다 */
function Coach({ text }: { text: string }) {
    return (
        <Animated.View entering={rise(0)} style={styles.coach}>
            <Aura height={140} strength={0.9} fade={null} />
            <View style={styles.coachHead}>
                <Ionicons name="sparkles" size={14} color={V4.red} />
                <Text style={styles.coachLabel}>AI 감독관</Text>
            </View>
            <StreamText text={text} style={styles.coachText} delay={120} maxDuration={900} />
        </Animated.View>
    );
}

function ActDot({ i }: { i: number }) {
    return (
        <View style={[styles.actDot, i === 0 && styles.actDotHot]}>
            <Ionicons name={ACT_ICONS[i % ACT_ICONS.length]} size={14} color={i === 0 ? V4.onRed : V4.ink2} />
        </View>
    );
}

export default function GoalResultStep2(props: Props) {
    const { candidates, loadingCandidates, handleSelectCandidates, handleRegenerate, handleBack, userContext, onComplete, goal } = props;

    const [view, setView] = useState<'candidates' | 'assessment' | 'builder' | 'confirmCustom'>('candidates');
    const [classified, setClassified] = useState<ClassifiedAction[]>([]);
    const [classifying, setClassifying] = useState(false);
    const [submitting, setSubmitting] = useState<number | null>(null);
    const [editingGroup, setEditingGroup] = useState<number | null>(null);
    const [edits, setEdits] = useState<Record<number, string>>({});
    const [descEdits, setDescEdits] = useState<Record<number, string>>({});
    const [assessment, setAssessment] = useState<Assessment | null>(null);
    const [loadingAssessment, setLoadingAssessment] = useState(false);
    const [customActions, setCustomActions] = useState<CustomAct[]>([]);
    const [newTitle, setNewTitle] = useState('');
    const [creating, setCreating] = useState(false);
    const [addFocus, setAddFocus] = useState(false);
    const [guideFocus, setGuideFocus] = useState<number | null>(null);

    const startEdit = (group: CandidateGroup) => {
        const initT: Record<number, string> = {};
        const initD: Record<number, string> = {};
        (group.actions ?? []).forEach((a) => {
            if (a.actionId != null) {
                initT[a.actionId] = a.title;
                initD[a.actionId] = a.description ?? '';
            }
        });
        setEdits((prev) => ({ ...prev, ...initT }));
        setDescEdits((prev) => ({ ...prev, ...initD }));
        setEditingGroup(group.candidateGroupId);
    };

    const selectGroup = async (group: CandidateGroup) => {
        setSubmitting(group.candidateGroupId);
        try {
            if (editingGroup === group.candidateGroupId) {
                const changed = (group.actions ?? []).filter((a) => {
                    if (a.actionId == null) return false;
                    const t = edits[a.actionId];
                    const d = descEdits[a.actionId];
                    const titleChanged = t != null && t.trim().length > 0 && t.trim() !== a.title;
                    const descChanged = d != null && d !== (a.description ?? '');
                    return titleChanged || descChanged;
                });
                for (const a of changed) {
                    await actionService.updateAction(a.actionId, {
                        title: (edits[a.actionId] ?? a.title).trim() || a.title,
                        description: descEdits[a.actionId] ?? a.description ?? '',
                    });
                }
            }
            await handleSelectCandidates(group.candidateGroupId);
        } finally {
            setSubmitting(null);
        }
    };

    const goToAssessment = async () => {
        setView('assessment');
        if (!assessment && userContext) {
            setLoadingAssessment(true);
            try {
                setAssessment(normalizeAssessment(await actionService.getAssessment(userContext)));
            } catch {
                setAssessment({ summary: '지금은 분석을 불러오지 못했어요.', insights: [], suggestion: '직접 코스를 만들어볼까요?' });
            } finally {
                setLoadingAssessment(false);
            }
        }
    };

    const addAction = () => {
        const t = newTitle.trim();
        if (!t) return;
        setCustomActions((prev) => [...prev, { title: t }]);
        setNewTitle('');
    };

    const fallbackClassified = (): ClassifiedAction[] =>
        customActions.map((a) => ({
            title: a.title, kind: 'EXECUTION', verificationMethod: 'CHECK_ONLY',
            verificationGuide: '완료 후 체크인', milestoneName: '',
        }));

    const goToConfirm = async () => {
        if (customActions.length === 0) return;
        setClassifying(true);
        try {
            const res = await actionService.classifyActions(
                goal?.title ?? '',
                customActions.map((a) => a.title)
            );
            const items = (res?.items?.length === customActions.length) ? res.items : fallbackClassified();
            setClassified(items);
        } catch {
            setClassified(fallbackClassified());
        } finally {
            setClassifying(false);
            setView('confirmCustom');
        }
    };

    const toggleKind = (i: number) => {
        setClassified((prev) => prev.map((c, idx) => {
            if (idx !== i) return c;
            const next = c.kind === 'MEASUREMENT' ? 'EXECUTION' : 'MEASUREMENT';
            return {
                ...c,
                kind: next,
                verificationMethod: next === 'MEASUREMENT' ? 'NUMERIC_ONLY' : 'CHECK_ONLY',
                milestoneName: next === 'MEASUREMENT' ? (c.milestoneName || c.title) : '',
            };
        }));
    };

    const setGuide = (i: number, g: string) =>
        setClassified((prev) => prev.map((c, idx) => (idx === i ? { ...c, verificationGuide: g } : c)));

    const submitConfirmed = async () => {
        if (!goal?.goalId || classified.length === 0) return;
        setCreating(true);
        try {
            await actionService.createCustomActions(
                goal.goalId,
                classified.map((c) => ({
                    title: c.title,
                    verificationGuide: c.verificationGuide,
                    recurrenceRule: 'DAILY',
                    difficultyLevel: 2,
                    kind: c.kind,
                    verificationMethod: c.verificationMethod,
                    milestoneName: c.milestoneName,
                }))
            );
            (onComplete ?? handleBack)();
        } finally {
            setCreating(false);
        }
    };

    if (loadingCandidates) {
        return (
            <View style={styles.center}>
                <View style={styles.loadStage}>
                    <View style={styles.loadGlow}>
                        <Aura height={260} strength={1.4} fade={null} glow />
                    </View>
                    <View style={styles.loadCore}>
                        <Ionicons name="sparkles" size={30} color={V4.onRed} />
                    </View>
                </View>
                <Text style={styles.loadingText}>코스를 가져오는 중...</Text>
            </View>
        );
    }

    if (view === 'assessment') {
        return (
            <View>
                <Coach text="추천이 안 맞을 수 있죠. 먼저 지금 상황을 정리해 드릴게요." />
                {loadingAssessment ? (
                    <View style={styles.centerSm}>
                        <ActivityIndicator color={V4.red} />
                        <Text style={styles.loadingText}>진단 중...</Text>
                    </View>
                ) : (
                    <Animated.View entering={rise(1)}>
                        <Card>
                            <Text style={styles.cardTitle}>AI 감독관 진단</Text>
                            {!!assessment?.summary && (
                                <StreamText text={assessment.summary} style={styles.diagSummary} maxDuration={1200} />
                            )}
                            <View style={styles.insList}>
                                {(assessment?.insights ?? []).map((ins, i) => (
                                    <Animated.View key={i} entering={rise(i + 2)} style={styles.ins}>
                                        <ActDot i={i} />
                                        <Text style={styles.insText}>{ins}</Text>
                                    </Animated.View>
                                ))}
                            </View>
                            {assessment?.suggestion ? (
                                <View style={styles.quote}>
                                    <Ionicons name="bulb-outline" size={16} color={V4.red} />
                                    <Text style={styles.quoteText}>{assessment.suggestion}</Text>
                                </View>
                            ) : null}
                        </Card>
                    </Animated.View>
                )}
                <View style={styles.btnStack}>
                    <Button label="이 분석으로 직접 코스 만들기" onPress={() => setView('builder')} />
                    <Button label="추천 코스 다시 보기" variant="secondary" onPress={() => setView('candidates')} />
                </View>
            </View>
        );
    }

    if (view === 'builder') {
        return (
            <View>
                {assessment?.suggestion ? (
                    <View style={styles.recall}>
                        <Ionicons name="sparkles" size={14} color={V4.red} />
                        <Text style={styles.recallText} numberOfLines={2}>{assessment.suggestion}</Text>
                    </View>
                ) : null}
                <Text style={styles.builderTitle}>어떤 행동을 넣을까요?</Text>

                <View style={styles.bactList}>
                    {customActions.map((a, i) => (
                        <Animated.View key={`${i}-${a.title}`} entering={FadeInDown.springify().damping(18)} style={styles.bact}>
                            <ActDot i={i} />
                            <Text style={styles.bactTitle} numberOfLines={1}>{a.title}</Text>
                            <Text style={styles.freq}>매일</Text>
                            <Press
                                scale={0.85}
                                onPress={() => setCustomActions((prev) => prev.filter((_, idx) => idx !== i))}
                                hitSlop={8}
                                style={styles.del}
                            >
                                <Ionicons name="close" size={14} color={V4.ink3} />
                            </Press>
                        </Animated.View>
                    ))}
                </View>

                <View style={styles.addRow}>
                    <TextInput
                        style={[styles.addInput, addFocus && styles.inputFocus]}
                        placeholder="행동 이름 (예: 영어 단어 30개)"
                        placeholderTextColor={V4.ink4}
                        value={newTitle}
                        onChangeText={setNewTitle}
                        onSubmitEditing={addAction}
                        onFocus={() => setAddFocus(true)}
                        onBlur={() => setAddFocus(false)}
                    />
                    <Press scale={0.88} haptic="medium" onPress={addAction} style={styles.addBtn}>
                        <Ionicons name="add" size={22} color={V4.onRed} />
                    </Press>
                </View>

                <View style={styles.btnStack}>
                    <Button
                        label="다음: 행동 유형 확인"
                        onPress={goToConfirm}
                        loading={classifying}
                        disabled={classifying || customActions.length === 0}
                    />
                    <Press scale={0.96} onPress={() => setView('assessment')} style={styles.linkBtn}>
                        <Ionicons name="chevron-back" size={14} color={V4.ink3} />
                        <Text style={styles.linkText}>진단으로 돌아가기</Text>
                    </Press>
                </View>
            </View>
        );
    }

    if (view === 'confirmCustom') {
        return (
            <View>
                <Coach text="입력하신 행동은 그대로 두고, 측정형/노력형만 맞춰봤어요. 맞지 않으면 눌러서 바꾸세요." />

                <View style={styles.list}>
                    {classified.map((c, i) => {
                        const measure = c.kind === 'MEASUREMENT';
                        return (
                            <Animated.View key={i} entering={rise(i + 1)}>
                                <Card>
                                    <View style={styles.confirmTop}>
                                        <ActDot i={i} />
                                        <Text style={styles.confirmTitle}>{c.title}</Text>
                                    </View>

                                    <Segment
                                        tabs={['노력형 (O/X)', '측정형 (수치)']}
                                        active={measure ? 1 : 0}
                                        onChange={(idx) => { if ((idx === 1) !== measure) toggleKind(i); }}
                                    />

                                    <Text style={styles.guideLabel}>인증 방법</Text>
                                    <TextInput
                                        style={[styles.guideInput, guideFocus === i && styles.inputFocus]}
                                        value={c.verificationGuide}
                                        onChangeText={(t) => setGuide(i, t)}
                                        placeholder={measure ? '예: 체중(kg)을 입력해 인증' : '예: 완료 후 사진으로 체크인'}
                                        placeholderTextColor={V4.ink4}
                                        multiline
                                        onFocus={() => setGuideFocus(i)}
                                        onBlur={() => setGuideFocus(null)}
                                    />
                                </Card>
                            </Animated.View>
                        );
                    })}
                </View>

                <View style={styles.btnStack}>
                    <Button
                        label="이 코스로 시작하기"
                        icon="flag"
                        onPress={submitConfirmed}
                        loading={creating}
                        disabled={creating || classified.length === 0}
                    />
                    <Press scale={0.96} onPress={() => setView('builder')} style={styles.linkBtn}>
                        <Ionicons name="chevron-back" size={14} color={V4.ink3} />
                        <Text style={styles.linkText}>행동 다시 편집</Text>
                    </Press>
                </View>
            </View>
        );
    }

    return (
        <View>
            <Coach text="목표에 맞는 코스를 설계했어요. 어떤 행동이 들어가는지 보고 골라보세요." />

            <View style={styles.list}>
                {candidates.map((group, gi) => {
                    const isRec = gi === 0;
                    const actions = group.actions ?? [];
                    const editing = editingGroup === group.candidateGroupId;
                    return (
                        <Animated.View key={group.candidateGroupId} entering={rise(gi + 1)}>
                            <Card padding={0} style={[styles.course, isRec && styles.courseRec]}>
                                {isRec && <Aura height={160} strength={0.6} fade={V4.bg} />}
                                <View style={styles.coursePad}>
                                    <View style={styles.cardHead}>
                                        <Text style={styles.theme}>{group.theme || `코스 ${group.setIndex}`}</Text>
                                        {isRec ? (
                                            <Animated.View entering={ZoomIn.delay(300).springify().damping(12)} style={styles.recBadge}>
                                                <Ionicons name="sparkles" size={11} color={V4.onRed} />
                                                <Text style={styles.recText}>추천</Text>
                                            </Animated.View>
                                        ) : null}
                                    </View>
                                    {group.description ? <Text style={styles.cdesc}>{group.description}</Text> : null}

                                    <View style={styles.aHeadRow}>
                                        <View style={styles.countRow}>
                                            <Text style={styles.alabel}>포함된 행동</Text>
                                            <MorphText value={actions.length} style={styles.acount} />
                                        </View>
                                        <Press
                                            scale={0.92}
                                            onPress={() => (editing ? setEditingGroup(null) : startEdit(group))}
                                            hitSlop={8}
                                            style={[styles.editToggle, editing && styles.editToggleOn]}
                                        >
                                            <Ionicons name={editing ? 'checkmark' : 'create-outline'} size={13} color={editing ? V4.onRed : V4.ink2} />
                                            <Text style={[styles.editToggleText, editing && styles.editToggleTextOn]}>
                                                {editing ? '수정 완료' : '직접 수정'}
                                            </Text>
                                        </Press>
                                    </View>

                                    {actions.map((a: CandidateAction, ai: number) => (
                                        <View key={a.actionId ?? ai} style={[styles.act, ai > 0 && styles.actDivider]}>
                                            <ActDot i={ai} />
                                            <View style={styles.flex}>
                                                {editing && a.actionId != null ? (
                                                    <Animated.View entering={FadeIn.duration(180)}>
                                                        <TextInput
                                                            style={styles.actEditInput}
                                                            value={edits[a.actionId] ?? a.title}
                                                            onChangeText={(t) => setEdits((prev) => ({ ...prev, [a.actionId]: t }))}
                                                            placeholder="행동 이름 (예: 스쿼트 20개)"
                                                            placeholderTextColor={V4.ink4}
                                                            multiline
                                                        />
                                                        <TextInput
                                                            style={styles.actEditDesc}
                                                            value={descEdits[a.actionId] ?? a.description ?? ''}
                                                            onChangeText={(t) => setDescEdits((prev) => ({ ...prev, [a.actionId]: t }))}
                                                            placeholder="행동 설명 (예: 천천히 정자세로 20개)"
                                                            placeholderTextColor={V4.ink4}
                                                            multiline
                                                        />
                                                    </Animated.View>
                                                ) : (
                                                    <>
                                                        <Text style={styles.actTitle}>{(a.actionId != null && edits[a.actionId]) ? edits[a.actionId] : a.title}</Text>
                                                        {(a.actionId != null && descEdits[a.actionId] != null ? descEdits[a.actionId] : a.description)
                                                            ? <Text style={styles.actDesc}>{a.actionId != null && descEdits[a.actionId] != null ? descEdits[a.actionId] : a.description}</Text>
                                                            : null}
                                                    </>
                                                )}
                                            </View>
                                            {!editing && a.difficultyLevel ? <Text style={styles.freq}>난이도 {a.difficultyLevel}</Text> : null}
                                        </View>
                                    ))}

                                    {editing ? <Text style={styles.editHint}>행동을 숫자 기준으로 구체적으로 수정하면 완주 확률이 올라가요.</Text> : null}

                                    <Button
                                        label={editing ? '수정한 코스로 시작' : '이 코스로 시작'}
                                        variant={isRec ? 'primary' : 'secondary'}
                                        onPress={() => selectGroup(group)}
                                        loading={submitting === group.candidateGroupId}
                                        disabled={submitting !== null}
                                        style={styles.pick}
                                    />
                                </View>
                            </Card>
                        </Animated.View>
                    );
                })}
            </View>

            <View style={styles.btnStack}>
                <Button
                    label="다른 코스 다시 받기"
                    icon="refresh"
                    variant="ghost"
                    onPress={handleRegenerate}
                    disabled={submitting !== null}
                />
                <Press scale={0.96} onPress={goToAssessment} style={styles.linkBtn}>
                    <Text style={styles.linkText}>마음에 드는 코스가 없어요</Text>
                    <Ionicons name="chevron-forward" size={14} color={V4.ink3} />
                </Press>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
    centerSm: { alignItems: 'center', justifyContent: 'center', paddingVertical: 30 },
    loadStage: { width: 160, height: 160, alignItems: 'center', justifyContent: 'center' },
    loadGlow: { position: 'absolute', width: 260, height: 260, left: -50, top: -50 },
    loadCore: {
        width: 76, height: 76, borderRadius: 38, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    loadingText: { ...T.small, color: V4.ink3, marginTop: 12 },

    coach: {
        overflow: 'hidden', backgroundColor: V4.redSoft, borderRadius: R4.card,
        padding: 18, marginBottom: 14, gap: 8,
    },
    coachHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    coachLabel: { ...T.caption, color: V4.red },
    coachText: { ...T.body, color: V4.ink },

    list: { gap: 12 },
    course: { overflow: 'hidden' },
    courseRec: { borderColor: V4.redTint, borderWidth: 1 },
    coursePad: { padding: 18 },
    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    theme: { flex: 1, ...T.h, color: V4.ink },
    recBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        backgroundColor: V4.red, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4,
    },
    recText: { ...T.caption, fontSize: 11, color: V4.onRed },
    cdesc: { ...T.small, color: V4.ink3, marginTop: 6 },

    aHeadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 4 },
    countRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
    alabel: { ...T.caption, color: V4.ink3 },
    acount: { ...T.caption, color: V4.ink },
    editToggle: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 6,
    },
    editToggleOn: { backgroundColor: V4.red },
    editToggleText: { ...T.caption, color: V4.ink2 },
    editToggleTextOn: { color: V4.onRed },

    act: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
    actDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    actDot: {
        width: 30, height: 30, borderRadius: 15, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    actDotHot: { backgroundColor: V4.red },
    actTitle: { ...T.bodyB, fontSize: 14, color: V4.ink },
    actDesc: { ...T.small, fontSize: 12, color: V4.ink3, marginTop: 1 },
    actEditInput: {
        ...T.bodyB, fontSize: 14, color: V4.ink, minHeight: 40, textAlignVertical: 'top',
        backgroundColor: V4.bg, borderWidth: 1.5, borderColor: V4.red, borderRadius: R4.sm,
        paddingHorizontal: 12, paddingVertical: 8,
    },
    actEditDesc: {
        ...T.small, color: V4.ink2, minHeight: 36, marginTop: 6, textAlignVertical: 'top',
        backgroundColor: V4.surface, borderRadius: R4.sm, paddingHorizontal: 12, paddingVertical: 8,
    },
    editHint: { ...T.small, color: V4.red, marginTop: 6 },
    freq: {
        ...T.caption, fontSize: 11, color: V4.ink2, backgroundColor: V4.surface,
        borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden',
    },
    pick: { marginTop: 14 },

    btnStack: { gap: 10, marginTop: 16 },
    linkBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, paddingVertical: 8 },
    linkText: { ...T.small, color: V4.ink3 },

    cardTitle: { ...T.h, color: V4.ink, marginBottom: 10 },
    diagSummary: { ...T.body, color: V4.ink },
    insList: { gap: 10, marginTop: 14 },
    ins: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    insText: { flex: 1, ...T.small, color: V4.ink2 },
    quote: {
        flexDirection: 'row', alignItems: 'flex-start', gap: 8,
        backgroundColor: V4.redSoft, borderRadius: R4.md, padding: 14, marginTop: 14,
    },
    quoteText: { flex: 1, ...T.small, color: V4.ink },

    recall: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: V4.redSoft, borderRadius: R4.md, padding: 12, marginBottom: 16,
    },
    recallText: { flex: 1, ...T.small, color: V4.ink },
    builderTitle: { ...T.h, color: V4.ink, marginBottom: 12 },
    bactList: { gap: 8 },
    bact: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: V4.surface, borderRadius: R4.md, padding: 12,
    },
    bactTitle: { flex: 1, ...T.bodyB, fontSize: 14, color: V4.ink },
    del: {
        width: 26, height: 26, borderRadius: 13, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    addRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
    addInput: {
        flex: 1, height: 50, ...T.body, color: V4.ink,
        backgroundColor: V4.surface, borderRadius: R4.full, borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 18,
    },
    addBtn: {
        width: 50, height: 50, borderRadius: 25, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },

    confirmTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
    confirmTitle: { flex: 1, ...T.bodyB, color: V4.ink },
    guideLabel: { ...T.caption, color: V4.ink3, marginTop: 16, marginBottom: 8 },
    guideInput: {
        minHeight: 48, ...T.small, color: V4.ink, textAlignVertical: 'top',
        backgroundColor: V4.surface, borderRadius: R4.md, borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 14, paddingVertical: 12,
    },
});
