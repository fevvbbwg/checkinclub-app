import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function FindPasswordScreen() {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [userId, setUserId] = useState('');
    const [phone, setPhone] = useState('');
    const [focusedField, setFocusedField] = useState<string | null>(null);

    const handleFindPassword = async () => {
        if (!userId || !phone) {
            Alert.alert('알림', '아이디와 전화번호를 모두 입력해주세요.');
            return;
        }
        const phoneRegex = /^[0-9]{10,11}$/;
        if (!phoneRegex.test(phone)) {
            Alert.alert('알림', '올바른 전화번호를 입력해주세요. (- 제외)');
            return;
        }
        console.log('Find Password Request:', { userId, phone });
        Alert.alert('안내', '', [
            { text: '확인', onPress: () => router.replace('/login/LoginScreen') }
        ]);
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: C.bg100 }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={[styles.glow, { backgroundColor: C.primaryGlow }]}>
                <Ionicons
                    name="flag-outline"
                    size={170}
                    color={C.primaryBorder}
                    style={styles.glowIcon}
                />
            </View>

            <View style={styles.inner}>

                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => router.back()}
                >
                    <Ionicons name="chevron-back" size={20} color={C.primary} />
                    <Text style={[S.bodyS, S.textRed]}>돌아가기</Text>
                </TouchableOpacity>

                <View style={styles.titleSection}>

                    <Text style={[S.h2, { letterSpacing: 1.5, marginBottom: Spacing.sm }]}>
                        <Text style={S.textRed}>CHECK-IN</Text>{' '}
                        <Text style={{ color: C.text100 }}>CLUB</Text>
                    </Text>

                    <View style={[S.divider, {marginBottom: Spacing.xxxl  }]} />

                    <Ionicons name="lock-closed-outline" size={36} color={C.primary} />
                    <Text style={[S.h3, { marginTop: Spacing.md }]}>비밀번호 찾기</Text>
                    <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm }]}>
                        가입 시 등록한 아이디와{'\n'}전화번호를 입력해주세요.
                    </Text>
                </View>

                <View style={[styles.card, { backgroundColor: C.bg300, borderColor: C.border100 }]}>

                    <View style={S.inputWrapper}>
                        <Text style={S.inputLabel}>아이디</Text>
                        <TextInput
                            style={[S.input, focusedField === 'id' && S.inputFocused]}
                            placeholder="가입 시 사용한 아이디"
                            placeholderTextColor={C.text500}
                            value={userId}
                            onChangeText={setUserId}
                            onFocus={() => setFocusedField('id')}
                            onBlur={() => setFocusedField(null)}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={[S.inputWrapper, { marginBottom: Spacing.xl }]}>
                        <Text style={S.inputLabel}>전화번호</Text>
                        <TextInput
                            style={[S.input, focusedField === 'phone' && S.inputFocused]}
                            placeholder="- 없이 입력"
                            placeholderTextColor={C.text500}
                            keyboardType="phone-pad"
                            value={phone}
                            onChangeText={setPhone}
                            onFocus={() => setFocusedField('phone')}
                            onBlur={() => setFocusedField(null)}
                        />
                    </View>

                    <TouchableOpacity
                        style={[S.btnPrimary, theme.shadows.red]}
                        onPress={handleFindPassword}
                        activeOpacity={0.85}
                    >
                        <Text style={S.btnPrimaryText}>비밀번호 찾기</Text>
                    </TouchableOpacity>

                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    glow: {
        position: 'absolute',
        width: 300,
        height: 300,
        borderRadius: 150,
        top: -60,
        right: -80,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    glowIcon: {
        opacity: 0.5,
        transform: [{ rotate: '-15deg' }],
        marginTop: Spacing.xxl,
    },
    inner: {
        flex: 1,
        paddingHorizontal: Spacing.xxl,
        paddingTop: Spacing.xxxl + Spacing.xl,
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xxxl,
    },
    titleSection: {
        marginBottom: Spacing.xxxl,
    },
    card: {
        borderRadius: Radius.xl,
        borderWidth: 1,
        padding: Spacing.xxl,
    },
});