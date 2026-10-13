import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Aura from './Aura';
import Press from './Press';
import Glass from './Glass';
import { R4, S4, Spring, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export interface QuickAction {
    key: string;
    label: string;
    desc: string;
    icon: IconName;
    onPress: () => void;
}

/**
 * 체크인 버튼을 길게 누르면 뜨는 바로가기 — Arc Search 의 Long Press Assistant.
 * 뒤 화면은 흐려지며 물러나고, 바닥에서 빛이 차오르고,
 * 버튼들은 체크인 버튼 자리에서 아래부터 차례로 튀어나온다.
 */
export default function QuickActions({
    visible,
    actions,
    onClose,
}: {
    visible: boolean;
    actions: QuickAction[];
    onClose: () => void;
}) {
    const insets = useSafeAreaInsets();
    const bottom = Math.max(insets.bottom - 6, 12);

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            {visible && (
                <View style={StyleSheet.absoluteFill}>
                    <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(180)} style={StyleSheet.absoluteFill}>
                        <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
                        <View style={[StyleSheet.absoluteFill, styles.dim]} />
                        <View style={styles.glow}>
                            <Aura height={520} fade={null} strength={1.4} />
                        </View>
                    </Animated.View>

                    <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

                    <View style={[styles.stack, { paddingBottom: bottom + 64 + 18 }]} pointerEvents="box-none">
                        {actions.map((a, i) => (
                            <Animated.View
                                key={a.key}
                                // 아래 항목이 먼저 — 버튼에서 위로 솟아오르는 순서
                                entering={popIn((actions.length - 1 - i) * 55)}
                                exiting={FadeOut.duration(120)}
                            >
                                <Press
                                    style={S4.float}
                                    scale={0.95}
                                    onPress={() => {
                                        onClose();
                                        a.onPress();
                                    }}
                                >
                                    {/* 흐려진 화면 위에 뜬 유리 판 — 뒤의 빛이 은은하게 비친다 */}
                                    <Glass interactive radius={R4.card} style={styles.item}>
                                        <View style={styles.icon}>
                                            <Ionicons name={a.icon} size={20} color={V4.red} />
                                        </View>
                                        <View style={styles.flex}>
                                            <Text style={styles.label}>{a.label}</Text>
                                            <Text style={styles.desc}>{a.desc}</Text>
                                        </View>
                                    </Glass>
                                </Press>
                            </Animated.View>
                        ))}
                    </View>

                    <Animated.View
                        entering={FadeIn.duration(160)}
                        style={[styles.closeWrap, { bottom }]}
                    >
                        <Press style={S4.red} scale={0.88} onPress={onClose}>
                            <Glass tint={V4.red} interactive radius={32} style={styles.close}>
                                <Ionicons name="close" size={28} color={V4.onRed} />
                            </Glass>
                        </Press>
                    </Animated.View>
                </View>
            )}
        </Modal>
    );
}

function popIn(delay: number) {
    return () => {
        'worklet';
        return {
            initialValues: { opacity: 0, transform: [{ translateY: 40 }, { translateX: 40 }, { scale: 0.6 }] },
            animations: {
                opacity: withDelay(delay, withTiming(1, { duration: 160 })),
                transform: [
                    { translateY: withDelay(delay, withSpring(0, Spring.bouncy)) },
                    { translateX: withDelay(delay, withSpring(0, Spring.bouncy)) },
                    { scale: withDelay(delay, withSpring(1, Spring.bouncy)) },
                ],
            },
        };
    };
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    dim: { backgroundColor: 'rgba(255,255,255,0.35)' },
    // 머리의 빛을 뒤집어 바닥에 깐다 — 체크인 버튼 쪽에서 차오르는 것처럼
    glow: { position: 'absolute', left: 0, right: 0, bottom: -120, height: 520, transform: [{ rotate: '180deg' }] },
    stack: {
        position: 'absolute', left: 0, right: 0, bottom: 0,
        alignItems: 'flex-end', gap: 10, paddingHorizontal: 16,
    },
    item: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        minWidth: 250,
        paddingVertical: 14, paddingLeft: 14, paddingRight: 20,
    },
    icon: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },
    label: { ...T.bodyB, color: V4.ink },
    desc: { ...T.small, color: V4.ink3, marginTop: 1 },
    closeWrap: { position: 'absolute', right: 16 },
    close: {
        width: 64, height: 64,
        alignItems: 'center', justifyContent: 'center',
    },
});
