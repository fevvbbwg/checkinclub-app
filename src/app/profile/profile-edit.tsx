import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Image, Alert } from 'react-native';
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

    const [name, setName] = useState('홍길동');
    const [nickname, setNickname] = useState('racer_kdh');
    const [bio, setBio] = useState('최고의 레이서를 꿈꾸는 개발자입니다.');
    const [image, setImage] = useState<string | null>(null);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('권한 필요', '사진첩 접근 권한이 필요합니다.');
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
        <SafeAreaView style={[S.screen, { backgroundColor: '#E5E5E5' }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={S.rowCenter}>
                    <Ionicons name="chevron-back" size={24} color={C.text100} />
                    <Text style={[S.body, { fontWeight: '700' }]}>뒤로</Text>
                </TouchableOpacity>
                <Text style={[S.h3, { flex: 1, textAlign: 'center' }]}>프로필 편집</Text>
                <TouchableOpacity style={styles.topSaveBtn} onPress={() => router.back()}>
                    <Text style={{ color: '#fff', fontWeight: 'bold' }}>저장</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={[styles.card, { borderColor: '#3B82F6', borderWidth: 2 }]}>
                    <TouchableOpacity onPress={pickImage} style={styles.avatarCircle}>
                        {image ? <Image source={{ uri: image }} style={{width:'100%', height:'100%'}} /> : <Text>이미지</Text>}
                        <View style={styles.cameraBadge}><Ionicons name="camera" size={16} color="#fff" /></View>
                    </TouchableOpacity>
                    <Text style={styles.avatarLabel}>프로필 사진 변경</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>기본 정보</Text>
                    <Text style={styles.inputLabel}>이름</Text>
                    <TextInput style={styles.input} value={name} onChangeText={setName} />
                    <Text style={styles.inputLabel}>닉네임</Text>
                    <View style={S.rowCenter}>
                        <Text style={styles.atSymbol}>@</Text>
                        <TextInput style={[styles.input, { flex: 1 }]} value={nickname} onChangeText={setNickname} />
                    </View>
                    <Text style={styles.inputLabel}>자기소개</Text>
                    <TextInput style={[styles.input, {height: 80}]} multiline value={bio} onChangeText={setBio} />
                    <Text style={{textAlign:'right', fontWeight: 'bold'}}>{bio.length}/200</Text>
                </View>

                <TouchableOpacity style={styles.saveBtn} onPress={() => router.back()}><Text style={styles.saveBtnText}>변경사항 저장</Text></TouchableOpacity>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}><Text style={{fontWeight: 'bold'}}>취소</Text></TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1 },
    topSaveBtn: { backgroundColor: '#000', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
    scrollContent: { padding: 16 },
    card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1 },
    avatarCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#D1D5DB', alignSelf: 'center', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    cameraBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#64748B', padding: 4, borderRadius: 15 },
    avatarLabel: { textAlign: 'center', marginTop: 8, fontWeight: '700' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
    inputLabel: { fontWeight: 'bold', marginBottom: 4 },
    input: { borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 12 },
    atSymbol: { fontSize: 24, marginRight: 8, color: '#D1D5DB' },
    saveBtn: { backgroundColor: '#000', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 8 },
    saveBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    cancelBtn: { backgroundColor: '#fff', padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1 }
});