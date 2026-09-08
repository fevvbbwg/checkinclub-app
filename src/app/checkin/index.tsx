import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';

// ★ 경로 수정: checkin 폴더 내부이므로 ../../ 로 두 번 나가야 constants와 services가 나옵니다.
import { VEHICLE_LEVELS, vehicleIcon } from '../../constants/vehicle';
import checkInService from '../../services/checkinService';
import LevelUpModal from '../../components/ui/checkin/LevelUpModal';
import SegmentProgress from '@components/ui/progress/SegmentProgress';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';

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
            <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>CHECK IN</Text>
                <Text style={styles.metaLv}>LV {vehicleLevel}</Text>
            </View>

            <GlassView intensity={20} style={styles.vehicleSection}>
                {vehicleLevel ? (
                    <View style={styles.vehicleImage}>
                        <PixelIcon name={vehicleIcon(vehicleLevel)} size={116} />
                    </View>
                ) : null}
                <Text style={styles.vehicleTitle}>{vehicleName}</Text>

                <View style={styles.expRow}>
                    <Text style={styles.expLabel}>NEXT LEVEL</Text>
                    <Text style={styles.expText}>
                        {exp} / {nextLevelData?.requiredExp || 'MAX'} EXP
                    </Text>
                </View>
                <SegmentProgress percent={progress} />
            </GlassView>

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
    container: { flex: 1, paddingHorizontal: 18, paddingTop: 58, paddingBottom: 24, justifyContent: 'center' },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, marginBottom: 18 },
    metaLabel: { fontSize: 12, fontFamily: 'Mona', color: '#58514B', letterSpacing: 0.72 },
    metaLv: { fontSize: 12, fontFamily: 'Mona', color: '#FCFCFA', backgroundColor: '#191511', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7, letterSpacing: 0.72, overflow: 'hidden' },
    vehicleSection: {
        alignItems: 'center', marginBottom: 20, borderRadius: 28, paddingVertical: 26, paddingHorizontal: 20, gap: 14,
        backgroundColor: 'rgba(255, 254, 250, 0.14)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.82)',
        shadowColor: '#6E5F45', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 32, elevation: 3,
    },
    vehicleImage: { width: 240, height: 160, alignItems: 'center', justifyContent: 'center' },
    vehicleTitle: { fontSize: 24, fontFamily: 'Mona', color: '#191511', letterSpacing: -0.48 },
    expRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', alignSelf: 'stretch' },
    expLabel: { fontSize: 12, fontFamily: 'Mona', color: '#5C554E', letterSpacing: 0.72 },
    expText: { fontSize: 12, fontFamily: 'Mona', color: '#5C554E' },
    actionButton: {
        height: 54, borderRadius: 27, backgroundColor: '#FF3048', alignItems: 'center', justifyContent: 'center',
        shadowColor: '#FF3048', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.34, shadowRadius: 24, elevation: 6,
    },
    actionButtonText: { color: '#FCFCFA', fontSize: 12, fontFamily: 'Mona', letterSpacing: 0.72 },
});