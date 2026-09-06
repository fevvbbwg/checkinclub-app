import React, { useEffect } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import PixelIcon from '@components/pixel/PixelIcon';
import CheckinCarCharacter from '@components/character/CheckinCarCharacter';

interface Props {
    visible: boolean;
    onClose: () => void;
    aiFeedback?: string;
    currentStreak?: number;
    distanceEarned?: number;
    expGained?: number;
    isVehicleUpgraded?: boolean;
    newVehicleLevel?: number;
    newVehicleName?: string;
}

const CONFETTI = [
    { x: 30, c: '#6FD79A', d: 0 }, { x: 80, c: '#7FB0F0', d: 120 }, { x: 130, c: '#FFD34D', d: 240 },
    { x: 175, c: '#B488EE', d: 80 }, { x: 220, c: '#FF8AA3', d: 320 }, { x: 55, c: '#FFA95C', d: 200 },
    { x: 200, c: '#6FD79A', d: 160 }, { x: 105, c: '#FF8AA3', d: 360 },
];

function ConfettiPiece({ x, c, d }: { x: number; c: string; d: number }) {
    const t = useSharedValue(0);
    useEffect(() => {
        t.value = withDelay(d, withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1, false));
    }, []);
    const style = useAnimatedStyle(() => ({
        transform: [{ translateY: t.value * 150 }, { rotate: `${t.value * 420}deg` }],
        opacity: 1 - t.value,
    }));
    return <Animated.View style={[styles.confetti, { left: x, backgroundColor: c }, style]} />;
}

export default function CheckInResultModal({ visible, onClose, aiFeedback, currentStreak, distanceEarned, expGained, isVehicleUpgraded, newVehicleLevel, newVehicleName }: Props) {
    const scale = useSharedValue(0.8);
    const opacity = useSharedValue(0);
    const bounce = useSharedValue(0);

    useEffect(() => {
        if (visible) {
            scale.value = withSpring(1, { damping: 12, stiffness: 160 });
            opacity.value = withTiming(1, { duration: 220 });
            bounce.value = withRepeat(withSequence(
                withTiming(-6, { duration: 420, easing: Easing.out(Easing.quad) }),
                withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) }),
            ), -1, false);
        } else {
            scale.value = 0.8;
            opacity.value = 0;
        }
    }, [visible]);

    const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));
    const charStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bounce.value }] }));

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.confettiArea} pointerEvents="none">
                    {CONFETTI.map((cf, i) => <ConfettiPiece key={i} {...cf} />)}
                </View>

                <Animated.View style={[styles.card, cardStyle]}>
                    <Animated.View style={[styles.charDisc, charStyle]}>
                        <CheckinCarCharacter emotion="overjoyed" width={64} height={64} />
                    </Animated.View>

                    <View style={styles.badge}>
                        <PixelIcon name="check" size={14} />
                        <Text style={styles.badgeText}>CHECK-IN</Text>
                    </View>
                    <Text style={styles.title}>체크인 완료!</Text>
                    <Text style={styles.sub}>오늘도 한 칸 전진했어요 🏁</Text>

                    <View style={styles.statRow}>
                        <View style={styles.statChip}>
                            <PixelIcon name="fire" size={16} />
                            <Text style={styles.statValue}>{currentStreak ?? 0}일</Text>
                            <Text style={styles.statLabel}>연속</Text>
                        </View>
                        {(expGained ?? 0) > 0 && (
                            <View style={styles.statChip}>
                                <PixelIcon name="bolt" size={16} />
                                <Text style={styles.statValue}>+{expGained}</Text>
                                <Text style={styles.statLabel}>EXP</Text>
                            </View>
                        )}
                        {(distanceEarned ?? 0) > 0 && (
                            <View style={styles.statChip}>
                                <PixelIcon name="car" size={16} />
                                <Text style={styles.statValue}>+{distanceEarned}km</Text>
                                <Text style={styles.statLabel}>거리</Text>
                            </View>
                        )}
                    </View>

                    {isVehicleUpgraded && (
                        <View style={styles.upgradeBox}>
                            <View style={styles.upgradeDisc}><PixelIcon name="car" size={20} /></View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.upgradeLabel}>차량 진화! Lv.{newVehicleLevel}</Text>
                                <Text style={styles.upgradeName}>{newVehicleName}(으)로 업그레이드됐어요</Text>
                            </View>
                        </View>
                    )}

                    {aiFeedback ? (
                        <View style={styles.aiBox}>
                            <View style={styles.aiHead}>
                                <View style={styles.aiDisc}><PixelIcon name="coach" size={18} /></View>
                                <Text style={styles.aiLabel}>AI 감독관의 조언</Text>
                            </View>
                            <Text style={styles.aiText}>{aiFeedback}</Text>
                        </View>
                    ) : null}

                    <TouchableOpacity style={styles.btn} onPress={onClose} activeOpacity={0.88}>
                        <Text style={styles.btnText}>계속 달리기!</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(43,25,60,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
    confettiArea: { position: 'absolute', top: '24%', left: 0, right: 0, height: 200, alignItems: 'center' },
    confetti: { position: 'absolute', top: 0, width: 8, height: 8, borderRadius: 2 },

    card: { width: '100%', maxWidth: 340, backgroundColor: '#FFFFFF', borderRadius: 26, padding: 22, paddingTop: 44, alignItems: 'center' },
    charDisc: { position: 'absolute', top: -34, width: 80, height: 80, borderRadius: 24, backgroundColor: '#E2ECFF', alignItems: 'center', justifyContent: 'center' },

    badge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#DCF6EA', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 4, marginTop: 8 },
    badgeText: { fontSize: 10.5, fontFamily: 'Maru', color: '#1F9A5C', letterSpacing: 0.5 },
    title: { fontSize: 22, fontFamily: 'Pretendard-SemiBold', color: '#151A2D', marginTop: 10 },
    sub: { fontSize: 13, fontFamily: 'Maru', color: '#6F7588', marginTop: 4 },

    statRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
    statChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FBF4FA', borderRadius: 13, paddingHorizontal: 14, paddingVertical: 9 },
    statValue: { fontSize: 14, fontFamily: 'Maru', color: '#151A2D' },
    statLabel: { fontSize: 11, fontFamily: 'Maru', color: '#9A8BB5' },

    upgradeBox: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#FFF0DA', borderWidth: 1, borderColor: '#FFD9A6', borderRadius: 16, padding: 13, marginTop: 14 },
    upgradeDisc: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
    upgradeLabel: { fontSize: 13, fontFamily: 'Maru', color: '#C77E1A' },
    upgradeName: { fontSize: 12, fontFamily: 'Maru', color: '#9A7B3A', marginTop: 1 },

    aiBox: { width: '100%', backgroundColor: '#F6F1FF', borderRadius: 16, padding: 14, marginTop: 18 },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 },
    aiDisc: { width: 30, height: 30, borderRadius: 9, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
    aiLabel: { fontSize: 12, fontFamily: 'Maru', color: '#7E54C9' },
    aiText: { fontSize: 13, fontFamily: 'Maru', color: '#5A4D78', lineHeight: 20 },

    btn: { width: '100%', backgroundColor: '#FF3048', borderRadius: 15, paddingVertical: 15, alignItems: 'center', marginTop: 18 },
    btnText: { fontSize: 15, fontFamily: 'Maru', color: '#fff' },
});
