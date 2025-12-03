import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StatusBar, Alert, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionType, setSessionType] = useState('Focus Session');
  const [stats, setStats] = useState({ sessions: 0, minutes: 0 });
  const timerRef = useRef(null);

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      completeSession();
    }

    return () => clearInterval(timerRef.current);
  }, [isActive, timeLeft]);

  const loadStats = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('@focus_stats');
      if (jsonValue != null) {
        setStats(JSON.parse(jsonValue));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveStats = async (newStats) => {
    try {
      const jsonValue = JSON.stringify(newStats);
      await AsyncStorage.setItem('@focus_stats', jsonValue);
    } catch (e) {
      console.error(e);
    }
  };

  const completeSession = () => {
    setIsActive(false);
    clearInterval(timerRef.current);

    const newStats = {
      sessions: stats.sessions + 1,
      minutes: stats.minutes + (sessionType === 'Focus Session' ? 25 : 0) // Simplified logic
    };

    if (sessionType === 'Focus Session' || sessionType === 'Deep Work') {
      const duration = sessionType === 'Focus Session' ? 25 : 45;
      newStats.minutes += duration;
    }

    setStats(newStats);
    saveStats(newStats);
    Alert.alert("Session Complete!", "Great job! Take a break.");
    resetTimer();
  };

  const startTimer = () => setIsActive(true);
  const pauseTimer = () => setIsActive(false);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(25 * 60);
    setSessionType('Focus Session');
  };

  const setPreset = (minutes, type) => {
    setIsActive(false);
    setTimeLeft(minutes * 60);
    setSessionType(type);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.contentContainer}>
        <Text style={styles.title}>Focus Timer</Text>
        <Text style={styles.subtitle}>Stay focused, stay productive</Text>

        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
          <Text style={styles.sessionText}>{sessionType}</Text>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={startTimer} disabled={isActive}>
            <Text style={styles.btnText}>Start</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={pauseTimer} disabled={!isActive}>
            <Text style={styles.btnText}>Pause</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnTertiary]} onPress={resetTimer}>
            <Text style={styles.btnText}>Reset</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.presets}>
          <Text style={styles.sectionTitle}>Quick Presets</Text>
          <View style={styles.presetGrid}>
            <TouchableOpacity style={styles.presetBtn} onPress={() => setPreset(25, 'Focus Session')}>
              <Text style={styles.presetText}>Pomodoro (25m)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.presetBtn} onPress={() => setPreset(15, 'Short Session')}>
              <Text style={styles.presetText}>Short (15m)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.presetBtn} onPress={() => setPreset(45, 'Deep Work')}>
              <Text style={styles.presetText}>Deep Work (45m)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.presetBtn} onPress={() => setPreset(5, 'Break')}>
              <Text style={styles.presetText}>Break (5m)</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.stats}>
          <Text style={styles.sectionTitle}>Total Stats</Text>
          <View style={styles.statGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.sessions}</Text>
              <Text style={styles.statLabel}>Sessions</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.minutes}</Text>
              <Text style={styles.statLabel}>Minutes</Text>
            </View>
          </View>
        </View>

        <View style={styles.adPlaceholder}>
          <Text style={styles.adText}>Ad Space</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    padding: 30,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#e0e0e0',
    textAlign: 'center',
    marginBottom: 40,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timerText: {
    fontSize: 80,
    fontWeight: 'bold',
    color: 'white',
    fontVariant: ['tabular-nums'],
  },
  sessionText: {
    fontSize: 18,
    color: '#e0e0e0',
    marginTop: 10,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  btn: {
    flex: 1,
    padding: 15,
    borderRadius: 15,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'white',
  },
  btnSecondary: {
    backgroundColor: 'rgba(245, 158, 11, 0.8)',
  },
  btnTertiary: {
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  presets: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    marginBottom: 15,
    fontWeight: '600',
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  presetBtn: {
    width: '48%',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: 'center',
  },
  presetText: {
    color: '#667eea',
    fontWeight: 'bold',
  },
  stats: {
    marginBottom: 20,
  },
  statGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  statLabel: {
    color: '#e0e0e0',
    fontSize: 12,
  },
  adPlaceholder: {
    height: 50,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    borderRadius: 10
  },
  adText: {
    color: 'rgba(255,255,255,0.5)'
  }
});
