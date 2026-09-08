import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';
import { vehicleIcon } from '../../../constants/vehicle';
import { useTheme } from '@/context/ThemeContext';

interface Props {
    visible: boolean;
    level: number;
    vehicleName: string;
    onClose: () => void;
}

export default function LevelUpModal({ visible, level, vehicleName, onClose }: Props) {
    const { theme } = useTheme();
    const C = theme.colors;

    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={[styles.overlay, { backgroundColor: C.overlay }]}>
                <GlassView intensity={24} style={[styles.card, { borderColor: C.border100 }]}>
                    <View style={styles.titleRow}>
                        <PixelIcon name="star" size={18} />
                        <Text style={[styles.title, { color: C.primary }]}>
                            피트 스탑 완료! 차량 진화
                        </Text>
                        <PixelIcon name="star" size={18} />
                    </View>

                    <View style={styles.vehicle}>
                        <PixelIcon name={vehicleIcon(level)} size={132} />
                    </View>

                    <Text style={[styles.description, { color: C.text200 }]}>
                        멋집니다! 차량이{' '}
                        <Text style={[styles.highlight, { color: C.primary }]}>{vehicleName}</Text>
                        (으)로 업그레이드되었습니다.
                    </Text>

                    <TouchableOpacity
                        style={[styles.button, { backgroundColor: C.primary }]}
                        onPress={onClose}
                        activeOpacity={0.88}
                    >
                        <Text style={styles.buttonText}>레이스 계속하기</Text>
                    </TouchableOpacity>
                </GlassView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    card: {
        width: '85%',
        borderRadius: 22,
        borderWidth: 1.5,
        paddingVertical: 26,
        paddingHorizontal: 24,
        alignItems: 'center',
    },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },
    title: { fontSize: 24, fontWeight: '400', fontFamily: 'Mona' },
    vehicle: { marginBottom: 18 },
    description: { fontSize: 12, textAlign: 'center', lineHeight: 18, marginBottom: 24 },
    highlight: { fontWeight: '400', fontSize: 12 },
    button: { paddingVertical: 14, paddingHorizontal: 32, borderRadius: 999 },
    buttonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '400' },
});
