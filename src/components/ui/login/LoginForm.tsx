import React from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function LoginForm(props: any) {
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
                <TextInput
                    style={styles.input}
                    placeholder="아이디"
                    placeholderTextColor="#7A879E"
                    value={props.userId}
                    onChangeText={props.setUserId}
                    autoCapitalize="none"
                />
                <TextInput
                    style={styles.input}
                    placeholder="비밀번호"
                    placeholderTextColor="#7A879E"
                    secureTextEntry
                    value={props.password}
                    onChangeText={props.setPassword}
                />
            </View>

            <View style={styles.footerLinkContainer}>
                <TouchableOpacity onPress={props.moveToFindId}>
                    <Text style={styles.footerLinkText}>아이디 찾기</Text>
                </TouchableOpacity>

                <Text style={styles.divider}>|</Text>

                <TouchableOpacity onPress={props.moveToFindPassword}>
                    <Text style={styles.footerLinkText}>비밀번호 찾기</Text>
                </TouchableOpacity>

                <Text style={styles.divider}>|</Text>

                <TouchableOpacity onPress={props.moveToSignUp}>
                    <Text style={styles.footerLinkText}>회원가입</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={props.onSubmit}>
                <Text style={styles.loginButtonText}>로그인</Text>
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
    },
    footerLinkContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        marginBottom: 30,
    },
    footerLinkText: {
        color: '#A0AAB5',
        fontSize: 13,
        paddingHorizontal: 10,
    },
    divider: {
        color: '#2A3441',
        fontSize: 12,
    },
    loginButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#E53935',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        marginBottom: 20,
    },
    loginButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});