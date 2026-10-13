import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// ★ 경로 수정: checkin 폴더 내부이므로 ../../ 로 두 번 나가야 constants와 services가 나옵니다.
import { VEHICLE_LEVELS } from '../../constants/vehicle';
import checkInService from '../../services/checkinService';
import LevelUpModal from '../../components/ui/checkin/LevelUpModal';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import MorphText from '@components/v4/MorphText';
import { R4, T, V4 } from '@/constants/v4';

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
        <Screen showBack aura eyebrow="CHECK IN" title={vehicleName}>
            <Animated.View entering={FadeInDown.delay(60).springify().damping(18)}>
                <Card padding={22} style={styles.vehicle}>
                    <View style={styles.vehicleIcon}>
                        <Ionicons name="car-sport" size={44} color={V4.red} />
                    </View>
                    <View style={styles.lv}>
                        <Text style={styles.lvText}>LV </Text>
                        <MorphText value={vehicleLevel} style={styles.lvText} />
                    </View>

                    <View style={styles.expRow}>
                        <Text style={styles.expLabel}>다음 레벨까지</Text>
                        <Text style={styles.expText}>
                            <Text style={styles.expNow}>{exp}</Text> / {nextLevelData?.requiredExp || 'MAX'} EXP
                        </Text>
                    </View>
                    <Progress percent={progress} height={10} delay={200} style={styles.bar} />
                </Card>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(140).springify().damping(18)}>
                <Button label="Vision AI 스캔 및 체크인" icon="scan" onPress={handleCheckIn} />
            </Animated.View>

            {/* 모달 */}
            <LevelUpModal
                visible={modalVisible}
                level={modalData.level}
                vehicleName={modalData.name}
                onClose={handleModalClose}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    vehicle: { alignItems: 'center' },
    vehicleIcon: {
        width: 96, height: 96, borderRadius: 48, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },
    lv: {
        flexDirection: 'row', alignItems: 'center', marginTop: 14,
        backgroundColor: V4.ink, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 5,
    },
    lvText: { ...T.caption, color: V4.bg },
    expRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', alignSelf: 'stretch', marginTop: 20 },
    expLabel: { ...T.caption, color: V4.ink3 },
    expText: { ...T.small, color: V4.ink3 },
    expNow: { fontFamily: 'WantedSans-SemiBold', color: V4.ink },
    bar: { marginTop: 8 },
});
