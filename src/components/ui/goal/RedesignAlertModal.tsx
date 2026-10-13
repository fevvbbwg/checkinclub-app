import React from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import { R4, S4, T, V4 } from '@/constants/v4';

interface Props {
    visible: boolean;
    goalTitle: string;
    goalId: number;
    consecutiveFailures: number;
    loading?: boolean;
    onAccept: () => void;
    onDismiss: () => void;
}

const rise = (i: number) => FadeInDown.delay(120 + i * 60).springify().damping(18).stiffness(180);

/**
 * 연속으로 놓친 목표에 재설계를 권하는 창. 꾸짖는 경고가 아니라 제안으로 읽혀야 해서
 * 빨간 경고색 대신 흰 카드에 연한 빛, 배지 하나만 빨갛게 둔다.
 */
export function RedesignAlertModal({
    visible,
    goalTitle,
    consecutiveFailures,
    loading = false,
    onAccept,
    onDismiss,
}: Props) {
    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onDismiss} statusBarTranslucent>
            {visible && (
                <View style={styles.root}>
                    <Animated.View entering={FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
                        <BlurView intensity={28} tint="light" style={StyleSheet.absoluteFill} />
                        <View style={[StyleSheet.absoluteFill, styles.dim]} />
                    </Animated.View>

                    <Animated.View
                        entering={FadeInDown.springify().damping(18).stiffness(180)}
                        style={[styles.card, S4.float]}
                    >
                        <Aura height={200} strength={0.8} fade={V4.bg} />

                        <Animated.View entering={ZoomIn.delay(80).springify().damping(12).stiffness(240)} style={[styles.badge, S4.red]}>
                            <Ionicons name="refresh" size={30} color={V4.onRed} />
                        </Animated.View>

                        <Animated.View entering={rise(0)} style={styles.chip}>
                            <Ionicons name="alert-circle" size={13} color={V4.red} />
                            <Text style={styles.chipText}>{consecutiveFailures}일 연속 목표 미달성</Text>
                        </Animated.View>

                        <Animated.Text entering={rise(1)} style={styles.title} numberOfLines={2}>{goalTitle}</Animated.Text>
                        <Animated.Text entering={rise(2)} style={styles.body}>
                            이! 연속으로 목표 달성에 어려움을 겪고 있군요.{'\n'}
                            무리한 계획일 수 있으니, AI가 상황에 맞게{'\n'}
                            새로운 액션 코스로 궤도를 수정해 드릴까요?
                        </Animated.Text>

                        {loading ? (
                            <Animated.View entering={FadeIn.duration(200)} style={styles.loading}>
                                <ActivityIndicator color={V4.red} />
                                <Text style={styles.loadingText}>AI가 코스를 재설계하는 중...</Text>
                            </Animated.View>
                        ) : (
                            <Animated.View entering={rise(3)} style={styles.actions}>
                                <Button label="AI 재설계 받기" icon="sparkles-outline" onPress={onAccept} />
                                <Button label="괜찮아, 내가 해볼게" variant="secondary" onPress={onDismiss} />
                            </Animated.View>
                        )}
                    </Animated.View>
                </View>
            )}
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    dim: { backgroundColor: 'rgba(255,255,255,0.4)' },

    card: {
        width: '100%', maxWidth: 360, overflow: 'hidden',
        backgroundColor: V4.bg, borderRadius: R4.sheet,
        paddingHorizontal: 22, paddingTop: 28, paddingBottom: 22,
        alignItems: 'center',
    },
    badge: {
        width: 72, height: 72, borderRadius: 36, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    chip: {
        flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 18,
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 5,
    },
    chipText: { ...T.caption, color: V4.red },
    title: { ...T.title, fontSize: 22, lineHeight: 28, color: V4.ink, textAlign: 'center', marginTop: 12 },
    body: { ...T.body, color: V4.ink2, textAlign: 'center', marginTop: 10 },

    loading: { alignItems: 'center', gap: 10, paddingVertical: 18 },
    loadingText: { ...T.small, color: V4.ink3 },

    actions: { alignSelf: 'stretch', gap: 10, marginTop: 22 },
});
