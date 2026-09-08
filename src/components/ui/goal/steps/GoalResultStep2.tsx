import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CandidateGroup, CandidateAction } from '@/types/goal';
import PixelIcon from '@components/pixel/PixelIcon';
import actionService, { ClassifiedAction } from '@services/ActionService';
import GlassView from '@components/common/GlassView';

const HC = {
    red: '#E8192C',
    purple: '#1E3F94',
    text: '#183472',
    sub: '#6B7897',
    faint: '#9AA5BD',
    card: 'rgba(255,255,255,0.9)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#13285F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 3,
};

const ACT_ICONS = ['target', 'check', 'fire', 'star'];
const ACT_BG = ['#FFECEF', '#E8EEFB', '#E8EEFB', '#E8EEFB'];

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

function Coach({ text }: { text: string }) {
    return (
        <View style={styles.coach}>
            <View style={styles.coachDisc}><PixelIcon name="aiBuddy" size={34} /></View>
            <GlassView style={styles.bubble}>
                <Text style={styles.bubbleT}>AI 감독관</Text>
                <Text style={styles.bubbleD}>{text}</Text>
            </GlassView>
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
                <View style={styles.coachDiscBig}><PixelIcon name="aiBuddy" size={48} /></View>
                <ActivityIndicator color={HC.red} style={{ marginTop: 16 }} />
                <Text style={styles.loadingText}>코스를 가져오는 중...</Text>
            </View>
        );
    }

    if (view === 'assessment') {
        return (
            <View>
                <Coach text="추천이 안 맞을 수 있죠. 먼저 어떤 레이서인지 정리해드릴게요!" />
                {loadingAssessment ? (
                    <View style={styles.center}><ActivityIndicator color={HC.red} /><Text style={styles.loadingText}>진단 중...</Text></View>
                ) : (
                    <GlassView style={[styles.card, softShadow]}>
                        <Text style={styles.cardTitle}>AI 감독관 진단</Text>
                        <Text style={styles.diagSummary}>{assessment?.summary}</Text>
                        {(assessment?.insights ?? []).map((ins, i) => (
                            <View key={i} style={styles.ins}>
                                <View style={[styles.actDisc, { backgroundColor: ACT_BG[i % ACT_BG.length] }]}>
                                    <PixelIcon name={ACT_ICONS[i % ACT_ICONS.length]} size={14} />
                                </View>
                                <Text style={styles.insText}>{ins}</Text>
                            </View>
                        ))}
                        {assessment?.suggestion ? <Text style={styles.quote}>{assessment.suggestion}</Text> : null}
                    </GlassView>
                )}
                <TouchableOpacity style={[styles.pick, styles.pickSolid, { marginTop: 8 }]} onPress={() => setView('builder')} activeOpacity={0.88}>
                    <Text style={[styles.pickText, { color: '#fff' }]}>이 분석으로 직접 코스 만들기</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.pick, styles.pickGhost, { marginTop: 8 }]} onPress={() => setView('candidates')} activeOpacity={0.88}>
                    <Text style={[styles.pickText, { color: HC.red }]}>추천 코스 다시 보기</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (view === 'builder') {
        return (
            <View>
                {assessment?.suggestion ? (
                    <View style={styles.recall}><PixelIcon name="coach" size={16} /><Text style={styles.recallText} numberOfLines={2}>{assessment.suggestion}</Text></View>
                ) : null}
                <Text style={styles.builderTitle}>어떤 행동을 넣을까요?</Text>

                {customActions.map((a, i) => (
                    <View key={i} style={[styles.bact, softShadow]}>
                        <View style={[styles.actDisc, { backgroundColor: ACT_BG[i % ACT_BG.length] }]}><PixelIcon name={ACT_ICONS[i % ACT_ICONS.length]} size={14} /></View>
                        <Text style={styles.bactTitle} numberOfLines={1}>{a.title}</Text>
                        <Text style={styles.freq}>매일</Text>
                        <TouchableOpacity onPress={() => setCustomActions((prev) => prev.filter((_, idx) => idx !== i))} hitSlop={8}>
                            <Text style={styles.del}>×</Text>
                        </TouchableOpacity>
                    </View>
                ))}

                <View style={styles.addRow}>
                    <TextInput
                        style={styles.addInput}
                        placeholder="행동 이름 (예: 영어 단어 30개)"
                        placeholderTextColor={HC.faint}
                        value={newTitle}
                        onChangeText={setNewTitle}
                        onSubmitEditing={addAction}
                    />
                    <TouchableOpacity style={styles.addBtn} onPress={addAction} activeOpacity={0.85}>
                        <PixelIcon name="plus" size={12} tint="#fff" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[styles.pick, styles.pickSolid, { marginTop: 14, opacity: customActions.length === 0 ? 0.5 : 1 }]}
                    onPress={goToConfirm}
                    disabled={classifying || customActions.length === 0}
                    activeOpacity={0.88}
                >
                    {classifying ? <ActivityIndicator color="#fff" /> : <Text style={[styles.pickText, { color: '#fff' }]}>다음: 행동 유형 확인</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setView('assessment')} activeOpacity={0.7}>
                    <Text style={styles.noMatch}>← 진단으로 돌아가기</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (view === 'confirmCustom') {
        return (
            <View>
                <Coach text="입력하신 행동은 그대로 두고, 측정형/노력형만 맞춰봤어요. 맞지 않으면 눌러서 바꾸세요." />

                {classified.map((c, i) => {
                    const measure = c.kind === 'MEASUREMENT';
                    return (
                        <View key={i} style={[styles.confirmCard, softShadow]}>
                            <View style={styles.confirmTop}>
                                <View style={[styles.actDisc, { backgroundColor: ACT_BG[i % ACT_BG.length] }]}>
                                    <PixelIcon name={ACT_ICONS[i % ACT_ICONS.length]} size={14} />
                                </View>
                                <Text style={styles.confirmTitle}>{c.title}</Text>
                            </View>

                            <View style={styles.kindRow}>
                                <TouchableOpacity
                                    style={[styles.kindBtn, !measure && styles.kindBtnActiveEffort]}
                                    onPress={() => measure && toggleKind(i)}
                                    activeOpacity={0.85}
                                >
                                    <Text style={[styles.kindBtnText, !measure && styles.kindBtnTextActive]}>노력형 (O/X)</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.kindBtn, measure && styles.kindBtnActiveMeasure]}
                                    onPress={() => !measure && toggleKind(i)}
                                    activeOpacity={0.85}
                                >
                                    <Text style={[styles.kindBtnText, measure && styles.kindBtnTextActive]}>측정형 (수치)</Text>
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.guideLabel}>인증 방법</Text>
                            <TextInput
                                style={styles.guideInput}
                                value={c.verificationGuide}
                                onChangeText={(t) => setGuide(i, t)}
                                placeholder={measure ? '예: 체중(kg)을 입력해 인증' : '예: 완료 후 사진으로 체크인'}
                                placeholderTextColor={HC.faint}
                                multiline
                            />
                        </View>
                    );
                })}

                <TouchableOpacity
                    style={[styles.pick, styles.pickSolid, { marginTop: 14 }]}
                    onPress={submitConfirmed}
                    disabled={creating || classified.length === 0}
                    activeOpacity={0.88}
                >
                    {creating ? <ActivityIndicator color="#fff" /> : <Text style={[styles.pickText, { color: '#fff' }]}>이 코스로 시작하기</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setView('builder')} activeOpacity={0.7}>
                    <Text style={styles.noMatch}>← 행동 다시 편집</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View>
            <Coach text="목표에 맞는 코스를 설계했어요! 어떤 행동이 들어가는지 보고 골라보세요." />

            {candidates.map((group, gi) => {
                const isRec = gi === 0;
                const actions = group.actions ?? [];
                const editing = editingGroup === group.candidateGroupId;
                return (
                    <View key={group.candidateGroupId} style={[styles.card, softShadow, isRec && styles.cardRec]}>
                        <View style={styles.cardHead}>
                            <PixelIcon name={isRec ? 'fire' : 'check'} size={20} />
                            <Text style={styles.theme}>{group.theme || `코스 ${group.setIndex}`}</Text>
                            {isRec ? <View style={styles.recBadge}><Text style={styles.recText}>추천</Text></View> : null}
                        </View>
                        {group.description ? <Text style={styles.cdesc}>{group.description}</Text> : null}

                        <View style={styles.aHeadRow}>
                            <Text style={styles.alabel}>포함된 행동 {actions.length}</Text>
                            <TouchableOpacity
                                onPress={() => (editing ? setEditingGroup(null) : startEdit(group))}
                                hitSlop={8}
                                activeOpacity={0.7}
                                style={styles.editToggle}
                            >
                                <PixelIcon name={editing ? 'check' : 'bulb'} size={11} />
                                <Text style={styles.editToggleText}>{editing ? '수정 완료' : '직접 수정'}</Text>
                            </TouchableOpacity>
                        </View>

                        {actions.map((a: CandidateAction, ai: number) => (
                            <View key={a.actionId ?? ai} style={styles.act}>
                                <View style={[styles.actDisc, { backgroundColor: ACT_BG[ai % ACT_BG.length] }]}>
                                    <PixelIcon name={ACT_ICONS[ai % ACT_ICONS.length]} size={14} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    {editing && a.actionId != null ? (
                                        <>
                                            <TextInput
                                                style={styles.actEditInput}
                                                value={edits[a.actionId] ?? a.title}
                                                onChangeText={(t) => setEdits((prev) => ({ ...prev, [a.actionId]: t }))}
                                                placeholder="행동 이름 (예: 스쿼트 20개)"
                                                placeholderTextColor={HC.faint}
                                                multiline
                                            />
                                            <TextInput
                                                style={styles.actEditDesc}
                                                value={descEdits[a.actionId] ?? a.description ?? ''}
                                                onChangeText={(t) => setDescEdits((prev) => ({ ...prev, [a.actionId]: t }))}
                                                placeholder="행동 설명 (예: 천천히 정자세로 20개)"
                                                placeholderTextColor={HC.faint}
                                                multiline
                                            />
                                        </>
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

                        <TouchableOpacity
                            style={[styles.pick, isRec ? styles.pickSolid : styles.pickGhost]}
                            onPress={() => selectGroup(group)}
                            disabled={submitting !== null}
                            activeOpacity={0.88}
                        >
                            {submitting === group.candidateGroupId ? (
                                <ActivityIndicator color={isRec ? '#fff' : HC.red} />
                            ) : (
                                <Text style={[styles.pickText, isRec ? { color: '#fff' } : { color: HC.red }]}>
                                    {editing ? '수정한 코스로 시작' : '이 코스로 시작'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                );
            })}

            <TouchableOpacity style={[styles.softBtn, softShadow]} onPress={handleRegenerate} activeOpacity={0.85} disabled={submitting !== null}>
                <PixelIcon name="coach" size={16} />
                <Text style={styles.softText}>다른 코스 다시 받기</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={goToAssessment} activeOpacity={0.7}>
                <Text style={styles.noMatch}>마음에 드는 코스가 없어요 →</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 50 },
    coachDiscBig: { width: 96, height: 96, borderRadius: 26, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    loadingText: { fontSize: 12, color: HC.sub, fontFamily: 'Mona', marginTop: 12 },

    coach: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginBottom: 14 },
    coachDisc: { width: 56, height: 56, borderRadius: 20, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    bubble: { flex: 1, backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, borderTopLeftRadius: 4, padding: 13 },
    bubbleT: { fontSize: 12, fontFamily: 'Mona', color: HC.purple },
    bubbleD: { fontSize: 12, color: '#6B7897', lineHeight: 18, fontFamily: 'Mona', marginTop: 4 },

    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, padding: 15, marginBottom: 12 },
    cardRec: { borderWidth: 2, borderColor: '#C7D5F1' },
    cardTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginBottom: 10 },
    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    theme: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.text },
    recBadge: { backgroundColor: '#FFECEF', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
    recText: { fontSize: 12, fontFamily: 'Mona', color: HC.red },
    cdesc: { fontSize: 12, color: HC.sub, lineHeight: 18, fontFamily: 'Mona', marginTop: 5 },

    aHeadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 7 },
    alabel: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },
    editToggle: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EFF3FB', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
    editToggleText: { fontSize: 12.5, fontFamily: 'Mona', color: HC.purple },
    actEditInput: { backgroundColor: 'rgba(255, 255, 255, 0.24)', borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, fontSize: 12, fontFamily: 'Mona', color: HC.text, minHeight: 38, textAlignVertical: 'top' },
    actEditDesc: { backgroundColor: 'rgba(255, 255, 255, 0.24)', borderWidth: 1.5, borderColor: '#EFF3FB', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, fontSize: 12, fontFamily: 'Mona', color: HC.sub, minHeight: 34, marginTop: 6, textAlignVertical: 'top' },
    editHint: { fontSize: 12, fontFamily: 'Mona', color: HC.purple, marginTop: 4, marginBottom: 2, lineHeight: 18 },
    act: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 },
    actDisc: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    actTitle: { fontSize: 12, fontFamily: 'Mona', color: '#183472' },
    actDesc: { fontSize: 12, color: HC.faint, fontFamily: 'Mona', marginTop: 1 },
    freq: { fontSize: 12, fontFamily: 'Mona', color: HC.purple, backgroundColor: '#EFF3FB', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },

    pick: { height: 44, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginTop: 13 },
    pickSolid: { backgroundColor: HC.red },
    pickGhost: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#C7D5F1' },
    pickText: { fontSize: 12, fontFamily: 'Mona' },

    softBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, borderRadius: 18, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderWidth: 1.5, borderColor: HC.cardBorder, marginBottom: 8 },
    softText: { fontSize: 12, fontFamily: 'Mona', color: HC.purple },
    noMatch: { textAlign: 'center', fontSize: 12, fontFamily: 'Mona', color: HC.sub, textDecorationLine: 'underline', marginTop: 10 },

    diagSummary: { fontSize: 12, fontFamily: 'Mona', color: HC.text, lineHeight: 18, marginBottom: 12 },
    ins: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 10 },
    insText: { flex: 1, fontSize: 12, color: '#183472', lineHeight: 18, fontFamily: 'Mona' },
    quote: { backgroundColor: '#EFF3FB', borderRadius: 18, padding: 13, fontSize: 12, color: HC.purple, fontFamily: 'Mona', lineHeight: 18, marginTop: 6 },

    recall: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#EFF3FB', borderRadius: 18, padding: 11, marginBottom: 14 },
    recallText: { flex: 1, fontSize: 12, color: HC.purple, fontFamily: 'Mona', lineHeight: 18 },
    builderTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginBottom: 14 },
    bact: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 18, padding: 12, marginBottom: 9 },
    bactTitle: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.text },
    del: { fontSize: 12, color: '#9AA5BD', paddingHorizontal: 2 },
    addRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
    addInput: { flex: 1, height: 48, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)', backgroundColor: 'rgba(255, 255, 255, 0.24)', paddingHorizontal: 14, fontSize: 12, color: HC.text, fontFamily: 'Mona' },
    addBtn: { width: 48, height: 48, borderRadius: 18, backgroundColor: HC.red, alignItems: 'center', justifyContent: 'center' },

    confirmCard: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, padding: 16, marginBottom: 12 },
    confirmTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
    confirmTitle: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.text, lineHeight: 18 },
    kindRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
    kindBtn: { flex: 1, paddingVertical: 11, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)', backgroundColor: 'rgba(255, 255, 255, 0.24)', alignItems: 'center' },
    kindBtnActiveEffort: { borderColor: '#D9772F', backgroundColor: '#E8EEFB' },
    kindBtnActiveMeasure: { borderColor: '#1E3F94', backgroundColor: '#E8EEFB' },
    kindBtnText: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },
    kindBtnTextActive: { color: HC.text },
    guideLabel: { fontSize: 12, fontFamily: 'Mona', color: HC.sub, marginBottom: 6 },
    guideInput: { minHeight: 44, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)', backgroundColor: 'rgba(255, 255, 255, 0.24)', paddingHorizontal: 14, paddingVertical: 10, fontSize: 12, color: HC.text, fontFamily: 'Mona', textAlignVertical: 'top' },
});
