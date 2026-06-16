import React, { useCallback, useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GradientBackground from '@components/pixel/GradientBackground';
import GoalResultStep from '@components/ui/goal/steps/GoalResultStep2';
import { CandidateGroup } from '@/types/goal';
import actionService from '@services/ActionService';

interface Props {
    visible: boolean;
    goalId: number;
    goalTitle?: string;
    onClose: () => void;
    onSuccess?: () => void;
}

const HC = { red: '#FF3048', text: '#151A2D' };

export default function GoalRedesignModal({ visible, goalId, goalTitle, onClose, onSuccess }: Props) {
    const [candidates, setCandidates] = useState<CandidateGroup[]>([]);
    const [loading, setLoading] = useState(false);

    const load = useCallback(async () => {
        if (!goalId) return;
        setLoading(true);
        try {
            let c = await actionService.getCandidates(goalId);
            if (!c || c.length === 0) c = await actionService.generateCandidates(goalId);
            setCandidates(Array.isArray(c) ? c : []);
        } catch {
            try {
                setCandidates(await actionService.generateCandidates(goalId));
            } catch {
                setCandidates([]);
            }
        } finally {
            setLoading(false);
        }
    }, [goalId]);

    useEffect(() => {
        if (visible) load();
    }, [visible, load]);

    const regenerate = async () => {
        setLoading(true);
        try {
            setCandidates(await actionService.generateCandidates(goalId));
        } catch {
        } finally {
            setLoading(false);
        }
    };

    const select = async (candidateGroupId: number) => {
        await actionService.selectCandidates(goalId, candidateGroupId);
        onSuccess?.();
        onClose();
    };

    const complete = () => {
        onSuccess?.();
        onClose();
    };

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose} transparent>
            <View style={{ flex: 1 }}>
                <GradientBackground />
                <View style={styles.header}>
                    <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
                        <Ionicons name="close" size={20} color={HC.text} />
                    </TouchableOpacity>
                    <Text style={styles.title}>AI 코스 재설계</Text>
                    <View style={{ width: 40 }} />
                </View>
                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    <GoalResultStep
                        goal={{ goalId }}
                        candidates={candidates}
                        loadingCandidates={loading}
                        handleSelectCandidates={select}
                        handleRegenerate={regenerate}
                        handleBack={onClose}
                        userContext={goalTitle ? `목표: ${goalTitle}` : ''}
                        onComplete={complete}
                    />
                </ScrollView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 56, paddingBottom: 8 },
    closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.78)', alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 17, fontFamily: 'SUIT-Bold', color: HC.text },
    scroll: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40 },
});
