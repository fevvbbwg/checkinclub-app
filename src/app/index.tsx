
import { Redirect } from 'expo-router';
import {useLogin} from "@hooks/login/useLogin";

export default function Index() {


    return <Redirect href="/login/LoginScreen" />;
}
