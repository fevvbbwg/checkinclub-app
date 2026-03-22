import {useLogin} from "@hooks/login/useLogin";
import {StyleSheet, View} from "react-native";
import LoginForm from "@components/ui/login/LoginForm";



export default function LoginScreen() {
    const login = useLogin();

    return (
        <LoginForm
            {...login}
            onSubmit={login.handleLogin}
        />
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
    },
});