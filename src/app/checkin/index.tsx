import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';

// ★ 경로 수정: checkin 폴더 내부이므로 ../../ 로 두 번 나가야 constants와 services가 나옵니다.
import { VEHICLE_LEVELS, VEHICLE_ASSETS } from '../../constants/vehicle';
import checkInService from '../../services/checkinService';
import LevelUpModal from '../../components/ui/checkin/LevelUpModal';

export default function CheckInScreen() {
    const router = useRouter();

    const [exp, setExp] = useState(150);
    const [vehicleLevel, setVehicleLevel] = useState(1);
    const [vehicleName, setVehicleName] = useState("낡은 장난감 카트");

    const [modalVisible, setModalVisible] = useState(false);
    const [modalData, setModalData] = useState({ level: 1, name: "" });

    const currentLevelData = VEHICLE_LEVELS.find((v: any) => v.level === vehicleLevel);
    const nextLevelData = VEHICLE_LEVELS.find((v: any) => v.level === vehicleLevel + 1);

    const progress = nextLevelData
        ? ((exp - currentLevelData!.requiredExp) / (nextLevelData.requiredExp - currentLevelData!.requiredExp)) * 100
        : 100;

    const handleCheckIn = async () => {
        try {
            const mockImageUri = "file://.../photo.jpg";
            const dummyTaskId = 1;

            const result = await checkInService.checkInWithPhoto(dummyTaskId, "Vision AI 인증 체크인", mockImageUri);

            setExp(result.totalExp);

            if (result.isVehicleUpgraded) {
                setVehicleLevel(result.newVehicleLevel);
                setVehicleName(result.newVehicleName);
                setModalData({ level: result.newVehicleLevel, name: result.newVehicleName });
                setModalVisible(true);
            } else {
                Alert.alert("체크인 성공", `+${result.expGained} EXP 획득!`, [
                    { text: "확인", onPress: () => router.push('/dashboard' as any) }
                ]);
            }
        } catch (error) {
            Alert.alert("인증 실패", "네트워크 오류입니다.");
        }
    };

    const handleModalClose = () => {
        setModalVisible(false);
        router.push('/dashboard' as any);
    };

    return (
        <View style={styles.container}>
            {/* 차량 표시 영역 */}
            <View style={styles.vehicleSection}>
                {vehicleLevel ? (
                    <Image
                        source={{ uri: VEHICLE_ASSETS[vehicleLevel] }}
                        style={styles.vehicleImage}
                        resizeMode="contain"
                    />
                ) : null}
                <Text style={styles.vehicleTitle}>Lv.{vehicleLevel} {vehicleName}</Text>
            </View>

            {/* 경험치 바 */}
            <View style={styles.expSection}>
                <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
                <Text style={styles.expText}>
                    {exp} / {nextLevelData?.requiredExp || 'MAX'} EXP
                </Text>
            </View>

            {/* 하단 버튼 */}
            <TouchableOpacity style={styles.actionButton} onPress={handleCheckIn}>
                <Text style={styles.actionButtonText}>Vision AI 스캔 및 체크인</Text>
            </TouchableOpacity>

            {/* 모달 */}
            <LevelUpModal
                visible={modalVisible}
                level={modalData.level}
                vehicleName={modalData.name}
                onClose={handleModalClose}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 24, backgroundColor: '#F9FAFB', justifyContent: 'center' },
    vehicleSection: { alignItems: 'center', marginBottom: 48 },
    vehicleImage: { width: 240, height: 160, marginBottom: 16 },
    vehicleTitle: { fontSize: 24, fontWeight: '800', color: '#111827' },
    expSection: { marginBottom: 48 },
    progressBar: { height: 16, backgroundColor: '#E5E7EB', borderRadius: 8, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: '#10B981' },
    expText: { textAlign: 'right', marginTop: 8, fontSize: 14, color: '#6B7280', fontWeight: '600' },
    actionButton: { backgroundColor: '#2563EB', paddingVertical: 20, borderRadius: 12, alignItems: 'center' },
    actionButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' }
});