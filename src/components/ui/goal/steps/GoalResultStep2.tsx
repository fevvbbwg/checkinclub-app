import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CandidateGroup, CandidateAction } from '@/types/goal';
import PixelIcon from '@components/pixel/PixelIcon';
import actionService from '@services/ActionService';

const HC = {
    red: '#FF3048',
    purple: '#7E54C9',
    text: '#151A2D',
    sub: '#6F7588',
    faint: '#9A8BB5',
    card: 'rgba(255,255,255,0.9)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 3,
};

const ACT_ICONS = ['target', 'check', 'fire', 'star'];
const ACT_BG = ['#FFE3EC', '#E2ECFF', '#FFF0DA', '#DCF6EA'];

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
            <View style={styles.coachDisc}><PixelIcon name="coach" size={34} /></View>
            <View style={styles.bubble}>
                <Text style={styles.bubbleT}>AI 감독관</Text>
                <Text style={styles.bubbleD}>{text}</Text>
            </View>
        </View>
    );
}

export default function GoalResultStep2(props: Props) {
    const { candidates, loadingCandidates, handleSelectCandidates, handleRegenerate, handleBack, userContext, onComplete, goal } = props;

    const [view, setView] = useState<'candidates' | 'assessment' | 'builder'>('candidates');
    const [submitting, setSubmitting] = useState<number | null>(null);
    const [assessment, setAssessment] = useState<Assessment | null>(null);
    const [loadingAssessment, setLoadingAssessment] = useState(false);
    const [customActions, setCustomActions] = useState<CustomAct[]>([]);
    const [newTitle, setNewTitle] = useState('');
    const [creating, setCreating] = useState(false);

    const select = async (id: number) => {
        setSubmitting(id);
        try { await handleSelectCandidates(id); } finally { setSubmitting(null); }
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

    const submitCustom = async () => {
        if (customActions.length === 0 || !goal?.goalId) return;
        setCreating(true);
        try {
            await actionService.createCustomActions(
                goal.goalId,
                customActions.map((a) => ({ title: a.title, recurrenceRule: 'DAILY', difficultyLevel: 2 }))
            );
            (onComplete ?? handleBack)();
        } finally {
            setCreating(false);
        }
    };

    if (loadingCandidates) {
        return (
            <View style={styles.center}>
                <View style={styles.coachDiscBig}><PixelIcon name="coach" size={48} /></View>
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
                    <View style={[styles.card, softShadow]}>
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
                    </View>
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
                    onPress={submitCustom}
                    disabled={creating || customActions.length === 0}
                    activeOpacity={0.88}
                >
                    {creating ? <ActivityIndicator color="#fff" /> : <Text style={[styles.pickText, { color: '#fff' }]}>이 코스로 시작하기</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setView('assessment')} activeOpacity={0.7}>
                    <Text style={styles.noMatch}>← 진단으로 돌아가기</Text>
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
                return (
                    <View key={group.candidateGroupId} style={[styles.card, softShadow, isRec && styles.cardRec]}>
                        <View style={styles.cardHead}>
                            <PixelIcon name={isRec ? 'fire' : 'check'} size={20} />
                            <Text style={styles.theme}>{group.theme || `코스 ${group.setIndex}`}</Text>
                            {isRec ? <View style={styles.recBadge}><Text style={styles.recText}>추천</Text></View> : null}
                        </View>
                        {group.description ? <Text style={styles.cdesc}>{group.description}</Text> : null}

                        <Text style={styles.alabel}>포함된 행동 {actions.length}</Text>
                        {actions.map((a: CandidateAction, ai: number) => (
                            <View key={a.actionId ?? ai} style={styles.act}>
                                <View style={[styles.actDisc, { backgroundColor: ACT_BG[ai % ACT_BG.length] }]}>
                                    <PixelIcon name={ACT_ICONS[ai % ACT_ICONS.length]} size={14} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actTitle} numberOfLines={1}>{a.title}</Text>
                                    {a.description ? <Text style={styles.actDesc} numberOfLines={1}>{a.description}</Text> : null}
                                </View>
                                {a.difficultyLevel ? <Text style={styles.freq}>난이도 {a.difficultyLevel}</Text> : null}
                            </View>
                        ))}

                        <TouchableOpacity
                            style={[styles.pick, isRec ? styles.pickSolid : styles.pickGhost]}
                            onPress={() => select(group.candidateGroupId)}
                            disabled={submitting !== null}
                            activeOpacity={0.88}
                        >
                            {submitting === group.candidateGroupId ? (
                                <ActivityIndicator color={isRec ? '#fff' : HC.red} />
                            ) : (
                                <Text style={[styles.pickText, isRec ? { color: '#fff' } : { color: HC.red }]}>이 코스로 시작</Text>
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
    coachDiscBig: { width: 96, height: 96, borderRadius: 28, backgroundColor: '#E2ECFF', alignItems: 'center', justifyContent: 'center' },
    loadingText: { fontSize: 13, color: HC.sub, fontFamily: 'SUIT', marginTop: 12 },

    coach: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginBottom: 14 },
    coachDisc: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#E2ECFF', alignItems: 'center', justifyContent: 'center' },
    bubble: { flex: 1, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, borderTopLeftRadius: 4, padding: 13 },
    bubbleT: { fontSize: 12, fontFamily: 'SUIT-Bold', color: HC.purple },
    bubbleD: { fontSize: 13, color: '#5A4D78', lineHeight: 19, fontFamily: 'SUIT', marginTop: 4 },

    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, padding: 15, marginBottom: 12 },
    cardRec: { borderWidth: 2, borderColor: '#FFC0D0' },
    cardTitle: { fontSize: 15, fontFamily: 'SUIT-Bold', color: HC.text, marginBottom: 10 },
    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    theme: { flex: 1, fontSize: 15, fontFamily: 'SUIT-Bold', color: HC.text },
    recBadge: { backgroundColor: '#FFE3EC', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
    recText: { fontSize: 10, fontFamily: 'SUIT-Bold', color: HC.red },
    cdesc: { fontSize: 12, color: HC.sub, lineHeight: 18, fontFamily: 'SUIT', marginTop: 5 },

    alabel: { fontSize: 11, fontFamily: 'SUIT-Bold', color: HC.faint, marginTop: 12, marginBottom: 7 },
    act: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 },
    actDisc: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    actTitle: { fontSize: 13, fontFamily: 'SUIT-SemiBold', color: '#3A3350' },
    actDesc: { fontSize: 11, color: HC.faint, fontFamily: 'SUIT', marginTop: 1 },
    freq: { fontSize: 10, fontFamily: 'SUIT-Bold', color: HC.purple, backgroundColor: '#F1EBFF', borderRadius: 7, paddingHorizontal: 7, paddingVertical: 2 },

    pick: { height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 13 },
    pickSolid: { backgroundColor: HC.red },
    pickGhost: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#FFC0D0' },
    pickText: { fontSize: 14, fontFamily: 'SUIT-Bold' },

    softBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: HC.cardBorder, marginBottom: 8 },
    softText: { fontSize: 13, fontFamily: 'SUIT-Bold', color: HC.purple },
    noMatch: { textAlign: 'center', fontSize: 13, fontFamily: 'SUIT-Bold', color: HC.sub, textDecorationLine: 'underline', marginTop: 10 },

    diagSummary: { fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text, lineHeight: 21, marginBottom: 12 },
    ins: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 10 },
    insText: { flex: 1, fontSize: 13, color: '#3A3350', lineHeight: 19, fontFamily: 'SUIT' },
    quote: { backgroundColor: '#F1EBFF', borderRadius: 13, padding: 13, fontSize: 13, color: HC.purple, fontFamily: 'SUIT-SemiBold', lineHeight: 19, marginTop: 6 },

    recall: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F1EBFF', borderRadius: 12, padding: 11, marginBottom: 14 },
    recallText: { flex: 1, fontSize: 12, color: HC.purple, fontFamily: 'SUIT-SemiBold', lineHeight: 17 },
    builderTitle: { fontSize: 17, fontFamily: 'SUIT-Bold', color: HC.text, marginBottom: 14 },
    bact: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 14, padding: 12, marginBottom: 9 },
    bactTitle: { flex: 1, fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text },
    del: { fontSize: 18, color: '#C9BEE2', paddingHorizontal: 2 },
    addRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
    addInput: { flex: 1, height: 48, borderRadius: 13, borderWidth: 1.5, borderColor: '#E7DCF0', backgroundColor: '#FBF4FA', paddingHorizontal: 14, fontSize: 14, color: HC.text, fontFamily: 'SUIT' },
    addBtn: { width: 48, height: 48, borderRadius: 13, backgroundColor: HC.red, alignItems: 'center', justifyContent: 'center' },
});
