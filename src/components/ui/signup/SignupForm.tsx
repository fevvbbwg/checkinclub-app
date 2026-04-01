import DateTimePicker from '@react-native-community/datetimepicker';
import React from 'react';
import {
    Dimensions,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

export default function SignupForm(props: any) {
    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <View style={styles.logoPlaceholder}>
                    <Text style={styles.logoPlaceholderText}>로고</Text>
                </View>

                <Text style={styles.title}>
                    CHECK-IN <Text style={styles.titleHighlight}>CLUB</Text>
                </Text>
            </View>

            <View style={styles.inputContainer}>
                <TextInput style={styles.input} placeholder="아이디" value={props.userId} onChangeText={props.setUserId} />
                <TextInput style={styles.input} placeholder="비밀번호" secureTextEntry value={props.password} onChangeText={props.setPassword}
                    textContentType="none"
                    autoComplete="off"
                    importantForAutofill="no"
                />
                <TextInput style={styles.input} placeholder="비밀번호 확인" secureTextEntry value={props.passwordConfirm} onChangeText={props.setPasswordConfirm}
                    textContentType="none"
                    autoComplete="off"
                    importantForAutofill="no"
                />
                <TextInput style={styles.input} placeholder="이름" value={props.userName} onChangeText={props.setUserName} />
                <TextInput style={styles.input} placeholder="전화번호" value={props.phone} onChangeText={props.setPhone} />
                <TextInput style={styles.input} placeholder="이메일" value={props.email} onChangeText={props.setEmail} />

                <TouchableOpacity style={styles.input} onPress={props.onShowDatePicker}>
                    <Text style={{ color: props.birthDateString ? '#FFFFFF' : '#7A879E' }}>
                        {props.birthDateString || '생년월일 선택'}
                    </Text>
                </TouchableOpacity>

                {props.showDatePicker && (
                    <DateTimePicker
                        value={props.birthDate}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={props.onChangeDate}
                    />
                )}

                {Platform.OS === 'ios' && props.showDatePicker && (
                    <TouchableOpacity style={styles.iosDatePickerButton} onPress={props.onCloseDatePicker}>
                        <Text style={styles.iosDatePickerButtonText}>완료</Text>
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.footerLinkContainer}>
                <TouchableOpacity onPress={props.moveToLogin}>
                    <Text style={styles.footerLinkText}>
                        이미 계정이 있나요? <Text style={styles.linkHighlight}>로그인</Text>
                    </Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.signupButton} onPress={props.onSubmit}>
                <Text style={styles.signupButtonText}>회원가입</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#11151C',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: width * 0.08,
    },
    headerContainer: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 40,
    },
    logoPlaceholder: {
        width: 140,
        height: 140,
        backgroundColor: '#1A212D',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#2A3441',
    },
    logoPlaceholderText: {
        color: '#7A879E',
        fontSize: 16,
        fontWeight: 'bold',
    },
    title: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
        letterSpacing: 1,
        textAlign: 'center',
    },
    titleHighlight: {
        color: '#E53935',
    },
    inputContainer: {
        width: '100%',
        marginBottom: 20,
    },
    input: {
        width: '100%',
        height: 55,
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        paddingHorizontal: 16,
        marginBottom: 16,
        color: '#FFFFFF',
        fontSize: 16,
        borderRadius: 8,
        justifyContent: 'center',
    },
    iosDatePickerButton: {
        backgroundColor: '#2A3441',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 16,
    },
    iosDatePickerButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    footerLinkContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 30,
    },
    footerLinkText: {
        color: '#A0AAB5',
        fontSize: 14,
    },
    linkHighlight: {
        color: '#E53935',
        fontWeight: 'bold',
    },
    signupButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#E53935',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
    },
    signupButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
});