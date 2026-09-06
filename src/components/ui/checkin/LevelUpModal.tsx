import React from 'react';
import { Modal, View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { VEHICLE_ASSETS } from '../../../constants/vehicle';

interface Props {
    visible: boolean;
    level: number;
    vehicleName: string;
    onClose: () => void;
}

export default function LevelUpModal({ visible, level, vehicleName, onClose }: Props) {
    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.overlay}>
                <View style={styles.card}>
                    <Text style={styles.title}>🎉 피트 스탑 완료! 차량 진화 🎉</Text>
                    {level && (
                        <Image source={{ uri: VEHICLE_ASSETS[level] }} style={styles.image} resizeMode="contain" />
                    )}
                    <Text style={styles.description}>
                        멋집니다! 차량이 <Text style={styles.highlight}>{vehicleName}</Text>(으)로 업그레이드되었습니다.
                    </Text>
                    <TouchableOpacity style={styles.button} onPress={onClose}>
                        <Text style={styles.buttonText}>레이스 계속하기</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
    card: { width: '85%', backgroundColor: '#fff', borderRadius: 16, padding: 24, alignItems: 'center' },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#FF3B30' },
    image: { width: 180, height: 120, marginBottom: 16 },
    description: { fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 24 },
    highlight: { fontWeight: 'bold', color: '#007AFF', fontSize: 18 },
    button: { backgroundColor: '#333', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 8 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});