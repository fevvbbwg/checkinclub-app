import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Image,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

export default function EditProfileScreen() {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    // 하드코딩 데이터 적용 (테스트용)
    const [name, setName] = useState('홍길동');
    const [nickname, setNickname] = useState('racer_kdh');
    const [bio, setBio] = useState('최고의 레이서를 꿈꾸는 개발자입니다.');
    const [image, setImage] = useState<string | null>(null);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('권한 필요', '사진첩 접근 권한이 거부되었습니다.');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: '#E5E5E5' }]} edges={['top', 'left', 'right']}>
            {/* 상단 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={S.rowCenter}>
                    <Ionicons name="chevron-back" size={24} color={C.text100} />
                    <Text style={[S.body, { fontWeight: '400' }]}>뒤로</Text>
                </TouchableOpacity>
                <Text style={[S.h3, { flex: 1, textAlign: 'center' }]}>프로필 편집</Text>
                <TouchableOpacity style={styles.topSaveBtn} onPress={() => router.back()}>
                    <Text style={{ color: '#fff', fontWeight: '400' }}>저장</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                bounces={true}
            >
                {/* 1. 프로필 사진 카드 */}
                <View style={[styles.card, { borderColor: '#2B4FA8', borderWidth: 2 }]}>
                    <TouchableOpacity onPress={pickImage} activeOpacity={0.7}>
                        <View style={styles.avatarCircle}>
                            {image ? (
                                <Image source={{ uri: image }} style={styles.avatarImage} />
                            ) : (
                                <View style={{ alignItems: 'center' }}>
                                    <Ionicons name="person" size={40} color={C.text400} />
                                    <Text style={[S.caption, { color: C.text400, marginTop: 4 }]}>이미지</Text>
                                </View>
                            )}
                            <View style={styles.cameraBadge}>
                                <Ionicons name="camera" size={16} color="#fff" />
                            </View>
                        </View>
                    </TouchableOpacity>
                    <Text style={[S.caption, { fontWeight: '400', marginTop: Spacing.sm, textAlign: 'center' }]}>프로필 사진 변경</Text>
                </View>

                {/* 2. 기본 정보 카드 */}
                <View style={styles.card}>
                    <Text style={[S.h4, { marginBottom: Spacing.xl }]}>기본 정보</Text>
                    <Text style={styles.inputLabel}>이름</Text>
                    <TextInput style={styles.input} value={name} onChangeText={setName} />

                    <Text style={styles.inputLabel}>닉네임</Text>
                    <View style={S.rowCenter}>
                        <Text style={styles.atSymbol}>@</Text>
                        <TextInput style={[styles.input, { flex: 1 }]} value={nickname} onChangeText={setNickname} />
                    </View>

                    <Text style={styles.inputLabel}>자기소개</Text>
                    <TextInput style={[styles.input, styles.textArea]} multiline maxLength={200} value={bio} onChangeText={setBio} />
                    <Text style={styles.charCount}>{bio.length}/200</Text>
                </View>

                {/* 3. 레이서 통계 카드 */}
                <View style={styles.card}>
                    <Text style={[S.h4, { marginBottom: Spacing.xl }]}>레이서 통계</Text>
                    <View style={S.rowBetween}>
                        <StatBox icon="trophy" color="#F39B28" value="32" label="완주한 레이스" />
                        <StatBox icon="disc" color="#2B4FA8" value="245KM" label="총 주행거리" />
                        <StatBox icon="flame" color="#E8192C" value="45일" label="최장 연속 출석" />
                    </View>
                </View>

                {/* 하단 버튼 영역 */}
                <TouchableOpacity style={styles.finalSaveBtn} onPress={() => router.back()}>
                    <Text style={styles.finalSaveBtnText}>변경사항 저장</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
                    <Text style={S.body}>취소</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

function StatBox({ icon, color, value, label }: any) {
    return (
        <View style={{ alignItems: 'center' }}>
            <Ionicons name={icon} size={24} color={color} />
            <Text style={{ fontWeight: '400', fontSize: 12, marginTop: 4 }}>{value}</Text>
            <Text style={{ fontSize: 12, color: '#9AA5BD', marginTop: 2 }}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, backgroundColor: '#fff', borderBottomWidth: 1.5, borderBottomColor: '#000' },
    topSaveBtn: { backgroundColor: '#000', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.xs, borderRadius: Radius.full },

    // 핵심 수정: 하단 여백을 대폭 늘림 (100 -> 기기에 따라 조정)
    scrollContent: { padding: Spacing.xl, paddingBottom: 60 },

    card: { backgroundColor: '#fff', borderRadius: Radius.xxl, padding: Spacing.xl, marginBottom: Spacing.lg, borderWidth: 1.5, borderColor: '#000', alignItems: 'stretch' },
    avatarCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#C7D5F1', alignSelf: 'center', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    avatarImage: { width: '100%', height: '100%' },
    cameraBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#6B7897', padding: 6, borderRadius: 22, borderWidth: 2, borderColor: '#fff' },
    inputLabel: { fontWeight: '400', fontSize: 12, marginBottom: Spacing.xs },
    input: { borderWidth: 1.5, borderColor: '#000', borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.md },
    atSymbol: { fontSize: 36, color: '#C7D5F1', marginRight: Spacing.sm, fontWeight: '400' },
    textArea: { height: 100, textAlignVertical: 'top' },
    charCount: { fontWeight: '400', fontSize: 12, marginTop: -Spacing.xs, textAlign: 'right' },
    finalSaveBtn: { backgroundColor: '#000', paddingVertical: Spacing.lg, borderRadius: Radius.md, alignItems: 'center', marginBottom: Spacing.sm },
    finalSaveBtnText: { color: '#fff', fontSize: 24, fontWeight: '400' },
    cancelBtn: { backgroundColor: '#fff', paddingVertical: Spacing.lg, borderRadius: Radius.md, alignItems: 'center', borderWidth: 1.5, borderColor: '#D6E0F6' },
});