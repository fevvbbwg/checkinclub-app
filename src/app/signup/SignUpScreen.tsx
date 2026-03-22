import {
    View,
    KeyboardAvoidingView,
    ScrollView,
    Platform
} from 'react-native';
import {useSignup} from "@hooks/signup/useSignup";
import SignupForm from "@components/ui/signup/SignupForm";

export default function SignUp() {
    const signup = useSignup();

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: '#11151C' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={{
                    flexGrow: 1,
                    justifyContent: 'center',
                    paddingHorizontal: 20,
                    paddingVertical: 40,
                }}
                showsVerticalScrollIndicator={false}
            >
                <SignupForm
                    {...signup}
                    onSubmit={signup.handleSignup}
                    onShowDatePicker={() => signup.setShowDatePicker(true)}
                    onCloseDatePicker={() => signup.setShowDatePicker(false)}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}