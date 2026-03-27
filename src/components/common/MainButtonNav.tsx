import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';

interface BottomNavProps {
    currentTab: 'home' | 'crew' | 'ai' | 'profile';
}

export default function BottomNav({ currentTab }: BottomNavProps) {
    return (
        <View style={styles.bottomNavContainer}>
            <TouchableOpacity style={styles.navTab} onPress={() => router.replace('/main/MainScreen')}>
                <Text style={[styles.navTabText, currentTab === 'home' && styles.navTabActive]}>홈</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navTab} onPress={() => router.replace('/Crew/FindCrewScreen')}>
                <Text style={[styles.navTabText, currentTab === 'crew' && styles.navTabActive]}>경주단</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navTab} onPress={() => {/* router.replace('/Ai/AiScreen') */}}>
                <Text style={[styles.navTabText, currentTab === 'ai' && styles.navTabActive]}>AI 코치</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navTab} onPress={() => router.replace('/profile/ProfileScreen')}>
                <Text style={[styles.navTabText, currentTab === 'profile' && styles.navTabActive]}>프로필</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    bottomNavContainer: {
        width: '100%',
        height: 80,
        backgroundColor: '#1A212D',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        position: 'absolute',
        bottom: 0,
        paddingBottom: 15,
        borderTopWidth: 1,
        borderTopColor: '#2A3441',
    },
    navTab: {
        alignItems: 'center',
    },
    navTabText: {
        color: '#A0AAB5',
        fontSize: 12,
        fontWeight: 'bold',
    },
    navTabActive: {
        color: '#FFFFFF',
        textShadowColor: '#E53935',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
    },
});
