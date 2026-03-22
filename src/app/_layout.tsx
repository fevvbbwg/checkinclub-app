import { Stack } from 'expo-router';

export default function RootLayout() {
    // 엑스포 기본 탭 껍데기를 다 치우고, 화면 상단의 기본 헤더(제목줄)도 깔끔하게 숨깁니다!
    return <Stack screenOptions={{ headerShown: false }} />;
}
