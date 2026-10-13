import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import MorphText from '@components/v4/MorphText';
import { R4, S4, T, V4 } from '@/constants/v4';

interface Props {
    visible: boolean;
    level: number;
    vehicleName: string;
    onClose: () => void;
}

const rise = (i: number) => FadeInDown.delay(120 + i * 70).springify().damping(18).stiffness(170);

/** 차량 진화 축하. 감독관이 깡충 뛰고, 새 레벨 숫자가 굴러 들어온다 */
export default function LevelUpModal({ visible, level, vehicleName, onClose }: Props) {
    const { supervisor } = useSupervisor();

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            {visible && (
                <View style={styles.root}>
                    <Animated.View entering={FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
                        <BlurView intensity={28} tint="light" style={StyleSheet.absoluteFill} />
                        <View style={[StyleSheet.absoluteFill, styles.dim]} />
                        <View style={styles.glow}>
                            <Aura height={520} fade={null} strength={1.3} glow />
                        </View>
                    </Animated.View>

                    <Animated.View entering={FadeInDown.springify().damping(18).stiffness(180)} style={[styles.card, S4.float]}>
                        <Supervisor config={supervisor} size={112} mood="cheer" glow={1} interactive={false} />

                        <Animated.View entering={rise(0)} style={styles.head}>
                            <Text style={styles.title}>피트 스탑 완료! 차량 진화</Text>
                            <View style={styles.lv}>
                                <Text style={styles.lvText}>LV </Text>
                                <MorphText value={level} style={styles.lvText} stagger={60} />
                            </View>
                        </Animated.View>

                        <Animated.View entering={rise(1)}>
                            <Text style={styles.description}>
                                멋집니다! 차량이{' '}
                                <Text style={styles.highlight}>{vehicleName}</Text>
                                (으)로 업그레이드되었습니다.
                            </Text>
                        </Animated.View>

                        <Animated.View entering={rise(2)} style={styles.btnWrap}>
                            <Button label="레이스 계속하기" onPress={onClose} />
                        </Animated.View>
                    </Animated.View>
                </View>
            )}
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
    dim: { backgroundColor: 'rgba(255,255,255,0.4)' },
    glow: { position: 'absolute', left: 0, right: 0, top: '18%', height: 520 },
    card: {
        width: '100%', maxWidth: 360,
        backgroundColor: V4.bg, borderRadius: R4.sheet,
        paddingHorizontal: 22, paddingTop: 22, paddingBottom: 22,
        alignItems: 'center',
    },
    head: { alignItems: 'center', gap: 10, marginTop: 8 },
    title: { ...T.title, fontSize: 22, lineHeight: 28, color: V4.ink, textAlign: 'center' },
    lv: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: V4.red, borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 6,
    },
    lvText: { ...T.bodyB, color: V4.onRed },
    description: { ...T.body, color: V4.ink2, textAlign: 'center', marginTop: 14 },
    highlight: { fontFamily: 'Pretendard-SemiBold', color: V4.red },
    btnWrap: { alignSelf: 'stretch', marginTop: 20 },
});
