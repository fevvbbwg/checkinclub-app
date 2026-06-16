import React, { useState } from 'react';
import {
    StyleSheet, Text, TouchableOpacity, View,
    ScrollView, TextInput, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CharacterSpeechBubble from '@/components/character/CharacterSpeechBubble';
import CarSpinner from '@components/common/CarSpinner';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius, RacingTheme } from '@/constants/theme';
import { CandidateGroup, CandidateAction, GOAL_TYPE_INFO } from '@/types/goal';
import actionService from '@/services/ActionService';

const ACCENTS = ['#FF3048', '#F97316', '#EAB308', '#27C36A', '#5B8DEF', '#A855F7'];

interface GoalResultStepProps {
    goal: any;
    candidates: CandidateGroup[];
    loadingCandidates: boolean;
    handleSelectCandidates: (candidateGroupId: number) => Promise<void>;
    handleRegenerate: () => Promise<void>;
    handleBack: () => void;
}

function CardConnector({ fromColor, toColor }: { fromColor: string; toColor: string }) {
    return (
        <View style={styles.connectorWrapper}>
            <View style={[styles.connectorDot, { backgroundColor: fromColor, opacity: 0.6 }]} />
            <View style={[styles.connectorDot, { backgroundColor: fromColor, opacity: 0.35 }]} />
            <View style={[styles.connectorDot, { backgroundColor: toColor, opacity: 0.35 }]} />
            <Ionicons name="chevron-forward" size={13} color={toColor} style={{ opacity: 0.8 }} />
        </View>
    );
}

function ActionCard({
    action, index, accent, isEditing, onEditToggle, onChange,
}: {
    action: CandidateAction;
    index: number;
    accent: string;
    isEditing: boolean;
    onEditToggle: () => void;
    onChange: (field: 'title' | 'description' | 'verificationGuide', value: string) => void;
}) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={[styles.actionCard, { backgroundColor: C.bg300, borderColor: isEditing ? accent : accent + '50' }]}>
            <View style={[styles.accentBar, { backgroundColor: accent }]} />
            <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                    <Text style={[styles.actionIndex, { color: accent }]}>
                        {String(index + 1).padStart(2, '0')}
                    </Text>
                    <TouchableOpacity
                        onPress={onEditToggle}
                        style={[styles.editBtn, {
                            backgroundColor: isEditing ? accent + '20' : C.bg400,
                            borderColor: isEditing ? accent + '60' : C.border100,
                        }]}
                    >
                        <Ionicons name={isEditing ? 'checkmark' : 'pencil-outline'} size={13} color={isEditing ? accent : C.text400} />
                        <Text style={[styles.editBtnText, { color: isEditing ? accent : C.text400 }]}>
                            {isEditing ? '완료' : '수정'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {isEditing ? (
                    <TextInput
                        style={[styles.titleInput, { color: C.text100, borderBottomColor: accent + '60' }]}
                        value={action.title}
                        onChangeText={(v) => onChange('title', v)}
                        multiline
                        placeholderTextColor={C.text500}
                    />
                ) : (
                    <Text style={[styles.actionTitle, { color: C.text100 }]}>{action.title}</Text>
                )}

                {isEditing ? (
                    <TextInput
                        style={[styles.descInput, { color: C.text300, borderColor: C.border100, backgroundColor: C.bg400 }]}
                        value={action.description}
                        onChangeText={(v) => onChange('description', v)}
                        multiline
                        textAlignVertical="top"
                        placeholderTextColor={C.text500}
                    />
                ) : (
                    <Text style={[S.bodyS, { color: C.text400, lineHeight: 20, flex: 1 }]}>
                        {action.description}
                    </Text>
                )}

                <View style={[styles.verifyRow, { borderTopColor: accent + '30' }]}>
                    <Ionicons name="camera-outline" size={12} color={accent} />
                    {isEditing ? (
                        <TextInput
                            style={[styles.verifyInput, { color: C.text400 }]}
                            value={action.verificationGuide}
                            onChangeText={(v) => onChange('verificationGuide', v)}
                            placeholderTextColor={C.text500}
                        />
                    ) : (
                        <Text style={[S.caption, { color: C.text400, marginLeft: Spacing.xs, flex: 1 }]}>
                            {action.verificationGuide}
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );
}

export default function GoalResultStep({
    goal, candidates, loadingCandidates,
    handleSelectCandidates, handleRegenerate, handleBack,
}: GoalResultStepProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [selectedGroupIndex, setSelectedGroupIndex] = useState(0);
    const [editingActionId, setEditingActionId] = useState<number | null>(null);
    const [editedActions, setEditedActions] = useState<Record<number, Partial<CandidateAction>>>({});
    const [confirming, setConfirming] = useState(false);

    const typeInfo = GOAL_TYPE_INFO[goal?.goalType] ?? { icon: 'flag', label: '목표' };
    const typeColor = RacingTheme.goalTypeColors[goal?.goalType as keyof typeof RacingTheme.goalTypeColors];

    const selectedGroup = candidates[selectedGroupIndex];

    const getAction = (action: CandidateAction): CandidateAction => ({
        ...action,
        ...editedActions[action.actionId],
    });

    const handleChange = (actionId: number, field: 'title' | 'description' | 'verificationGuide', value: string) => {
        setEditedActions((prev) => ({
            ...prev,
            [actionId]: { ...prev[actionId], [field]: value },
        }));
    };

    const handleConfirmAll = async () => {
        if (!selectedGroup) return;
        setConfirming(true);
        try {
            const edits = Object.entries(editedActions);
            if (edits.length > 0) {
                await Promise.all(
                    edits.map(([idStr, fields]) => {
                        const actionId = Number(idStr);
                        const original = selectedGroup.actions.find((a) => a.actionId === actionId);
                        if (!original) return Promise.resolve();
                        return actionService.updateAction(actionId, {
                            title: fields.title ?? original.title,
                            description: fields.description ?? original.description,
                            verificationGuide: fields.verificationGuide ?? original.verificationGuide,
                        });
                    })
                );
            }
            await handleSelectCandidates(selectedGroup.candidateGroupId);
        } catch {
            Alert.alert('오류', '저장 중 문제가 발생했어요. 다시 시도해주세요.');
        } finally {
            setConfirming(false);
        }
    };

    if (loadingCandidates) {
        return (
            <View style={styles.loadingBox}>
                <CarSpinner size="large" label="코스를 다시 추천받고 있어요..." labelColor={C.text400} />
            </View>
        );
    }

    return (
        <View>
            <CharacterSpeechBubble
                emotion="overjoyed"
                title="레이스 코스 설계 완료!"
                subtitle="마음에 드는 코스를 골라봐요!"
            />

            <View style={[styles.goalCard, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                <View style={[styles.typeBadge, { backgroundColor: typeColor?.bg, alignSelf: 'center', marginBottom: Spacing.md }]}>
                    <Text style={[styles.typeBadgeText, { color: typeColor?.color }]}>{typeInfo.label}</Text>
                </View>
                <Text style={[styles.goalTitle, { color: C.text100 }]}>{goal?.title}</Text>
                <Text style={[S.caption, { color: C.text400, textAlign: 'center', marginTop: Spacing.sm }]}>
                    {goal?.startDate} → {goal?.targetDate}
                </Text>
            </View>

            <Text style={[S.h5, { marginBottom: Spacing.md }]}>코스를 선택해주세요</Text>
            <View style={styles.tabRow}>
                {candidates.map((group, i) => {
                    const isActive = i === selectedGroupIndex;
                    return (
                        <TouchableOpacity
                            key={group.candidateGroupId}
                            style={[styles.tab, {
                                backgroundColor: isActive ? C.primary : C.bg300,
                                borderColor: isActive ? C.primary : C.border100,
                            }]}
                            onPress={() => { setSelectedGroupIndex(i); setEditingActionId(null); }}
                            activeOpacity={0.8}
                        >
                            <Text style={[styles.tabText, { color: isActive ? '#fff' : C.text300 }]}>
                                코스 {group.setIndex}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {selectedGroup && (
                <View style={[styles.courseDesc, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                    <Text style={[styles.courseTheme, { color: C.text100 }]}>{selectedGroup.theme}</Text>
                    <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.xs }]}>{selectedGroup.description}</Text>
                </View>
            )}

            {selectedGroup && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    nestedScrollEnabled
                    contentContainerStyle={styles.actionScroll}
                >
                    {selectedGroup.actions.map((rawAction, index) => {
                        const action = getAction(rawAction);
                        const accent = ACCENTS[index % ACCENTS.length];
                        const nextAccent = ACCENTS[(index + 1) % ACCENTS.length];
                        const isLast = index === selectedGroup.actions.length - 1;

                        return (
                            <React.Fragment key={action.actionId}>
                                <ActionCard
                                    action={action}
                                    index={index}
                                    accent={accent}
                                    isEditing={editingActionId === action.actionId}
                                    onEditToggle={() => setEditingActionId(editingActionId === action.actionId ? null : action.actionId)}
                                    onChange={(field, value) => handleChange(action.actionId, field, value)}
                                />
                                {!isLast && <CardConnector fromColor={accent} toColor={nextAccent} />}
                            </React.Fragment>
                        );
                    })}
                </ScrollView>
            )}

            <TouchableOpacity
                style={[S.btnPrimary, theme.shadows.red, { marginTop: Spacing.xxl }, confirming && { opacity: 0.7 }]}
                onPress={handleConfirmAll}
                disabled={confirming || !selectedGroup}
                activeOpacity={0.85}
            >
                {confirming ? (
                    <View style={S.rowCenter}>
                        <CarSpinner size="small" />
                        <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>저장 중...</Text>
                    </View>
                ) : (
                    <Text style={S.btnPrimaryText}>이 코스로 레이스 시작!</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={[S.btnOutline, { marginTop: Spacing.md }]}
                onPress={handleRegenerate}
                disabled={confirming}
            >
                <Text style={S.btnOutlineText}>다시 추천받기</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={{ alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.sm }}
                onPress={handleBack}
                disabled={confirming}
            >
                <Text style={[S.caption, { color: C.text400 }]}>다시 설계하기</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    loadingBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 80,
    },
    goalCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.xxl,
    },
    typeBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 3,
        borderRadius: Radius.sm,
    },
    typeBadgeText: { fontSize: 11, fontWeight: '600' },
    goalTitle: {
        fontFamily: 'SUIT-Bold',
        fontSize: 22,
        textAlign: 'center',
        lineHeight: 30,
    },
    tabRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    tab: {
        flex: 1,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.full,
        borderWidth: 1,
        alignItems: 'center',
    },
    tabText: { fontSize: 13, fontWeight: '700' },
    courseDesc: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    courseTheme: {
        fontFamily: 'SUIT-Bold',
        fontSize: 15,
        lineHeight: 22,
    },
    actionScroll: {
        alignItems: 'flex-start',
        paddingBottom: Spacing.xs,
    },
    actionCard: {
        width: 220,
        minHeight: 270,
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    accentBar: { height: 4, width: '100%' },
    cardContent: { padding: Spacing.lg, flex: 1, gap: Spacing.sm },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.xs,
    },
    actionIndex: { fontSize: 28, fontWeight: '800', letterSpacing: -1, lineHeight: 32 },
    editBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 5,
        borderRadius: Radius.full,
        borderWidth: 1,
    },
    editBtnText: { fontSize: 11, fontWeight: '600' },
    actionTitle: { fontFamily: 'SUIT-Bold', fontSize: 17, lineHeight: 24 },
    titleInput: {
        fontFamily: 'SUIT-Bold',
        fontSize: 17,
        lineHeight: 24,
        borderBottomWidth: 1.5,
        paddingBottom: 4,
        paddingTop: 0,
    },
    descInput: {
        fontSize: 13,
        lineHeight: 19,
        borderRadius: Radius.sm,
        borderWidth: 1,
        padding: Spacing.sm,
        flex: 1,
        minHeight: 70,
        textAlignVertical: 'top',
    },
    verifyRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderTopWidth: 1,
        paddingTop: Spacing.sm,
        marginTop: 'auto',
    },
    verifyInput: { fontSize: 12, marginLeft: Spacing.xs, flex: 1, padding: 0 },
    connectorWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: Spacing.xs,
        alignSelf: 'center',
    },
    connectorDot: { width: 5, height: 5, borderRadius: 3 },
});
