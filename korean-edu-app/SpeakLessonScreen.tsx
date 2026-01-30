import React, { useState, useEffect, useRef } from 'react';
import {
    StyleSheet,
    Text,
    View,
    SafeAreaView,
    TouchableOpacity,
    Dimensions,
    Animated,
    ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import {
    ChevronLeft,
    Mic,
    Volume2,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    Play
} from 'lucide-react-native';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// --- Mock Data (Based on Trending Content Analysis) ---
const DRILLS = [
    {
        id: '1',
        korean: "무궁화 꽃이 피었습니다",
        english: "The Hibiscus flower has bloomed",
        pronunciation: "Mu-gung-hwa kko-chi pi-eot-seum-ni-da",
        context: "Squid Game 2 - Iconic phrase",
        topic: "Grammar: Passive form"
    },
    {
        id: '2',
        korean: "지금부터 게임을 시작합니다",
        english: "The game starts now",
        pronunciation: "Ji-geum-bu-teo ge-im-ul si-jak-ham-ni-da",
        context: "Squid Game 2 - High stakes",
        topic: "Sentence: Present formal"
    },
    {
        id: '3',
        korean: "나 되게 신나, 연진아",
        english: "I'm so excited, Yeon-jin",
        pronunciation: "Na doe-ge sin-na, Yeon-jin-a",
        context: "The Glory - Slang/Casual",
        topic: "Topic: Casual speech"
    }
];

export default function SpeakLessonScreen({ onBack }: { onBack: () => void }) {
    const [currentStep, setCurrentStep] = useState(0);
    const [isRecording, setIsRecording] = useState(false);
    const [accuracy, setAccuracy] = useState<number | null>(null);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const waveAnims = [useRef(new Animated.Value(5)).current, useRef(new Animated.Value(5)).current, useRef(new Animated.Value(5)).current, useRef(new Animated.Value(5)).current];

    useEffect(() => {
        startEntranceAnim();
    }, [currentStep]);

    const startEntranceAnim = () => {
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
        }).start();
    };

    const startPulse = () => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            ])
        ).start();

        waveAnims.forEach((anim, i) => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(anim, { toValue: 15 + Math.random() * 25, duration: 300 + i * 50, useNativeDriver: false }),
                    Animated.timing(anim, { toValue: 5, duration: 300 + i * 50, useNativeDriver: false }),
                ])
            ).start();
        });
    };

    const stopPulse = () => {
        pulseAnim.stopAnimation();
        pulseAnim.setValue(1);
        waveAnims.forEach(anim => anim.stopAnimation());
    };

    const handleSpeech = (text: string) => {
        setIsSpeaking(true);
        Speech.speak(text, {
            language: 'ko-KR',
            pitch: 1.0,
            rate: 0.9,
            onDone: () => setIsSpeaking(false),
        });
    };

    const startRecording = async () => {
        try {
            await Audio.requestPermissionsAsync();
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });
            setIsRecording(true);
            setAccuracy(null);
            startPulse();
        } catch (err) {
            console.error('Failed to start recording', err);
        }
    };

    const stopRecording = async () => {
        setIsRecording(false);
        stopPulse();
        // Simulate high-fidelity analysis
        setTimeout(() => {
            const score = 85 + Math.floor(Math.random() * 15);
            setAccuracy(score);
        }, 1000);
    };

    const nextDrill = () => {
        if (currentStep < DRILLS.length - 1) {
            setCurrentStep(currentStep + 1);
            setAccuracy(null);
        } else {
            onBack();
        }
    };

    const currentDrill = DRILLS[currentStep];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />
            <LinearGradient colors={['#0F172A', '#1E293B']} style={StyleSheet.absoluteFill} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <ChevronLeft color="#fff" size={24} />
                </TouchableOpacity>
                <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${((currentStep + 1) / DRILLS.length) * 100}%` }]} />
                </View>
                <Text style={styles.stepText}>{currentStep + 1}/{DRILLS.length}</Text>
            </View>

            {/* Main Content */}
            <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
                <BlurView intensity={10} tint="dark" style={styles.contextBadge}>
                    <Sparkles color="#A855F7" size={14} />
                    <Text style={styles.contextText}>{currentDrill.context}</Text>
                </BlurView>

                <View style={styles.drillCenter}>
                    <Text style={styles.koreanText}>{currentDrill.korean}</Text>
                    <Text style={styles.pronunText}>{currentDrill.pronunciation}</Text>
                    <Text style={styles.englishText}>{currentDrill.english}</Text>
                </View>

                <TouchableOpacity
                    style={styles.listenAgain}
                    onPress={() => handleSpeech(currentDrill.korean)}
                    disabled={isSpeaking}
                >
                    {isSpeaking ? <ActivityIndicator size="small" color="#6366f1" /> : <Volume2 color="#6366f1" size={20} />}
                    <Text style={styles.listenText}>Listen & Learn</Text>
                </TouchableOpacity>
            </Animated.View>

            {/* Footer / Interaction */}
            <View style={styles.footer}>
                {accuracy !== null ? (
                    <motion.View style={styles.resultContainer}>
                        <View style={styles.resultHeader}>
                            {accuracy >= 90 ? <CheckCircle2 color="#22C55E" size={40} /> : <AlertCircle color="#EAB308" size={40} />}
                            <Text style={[styles.accuracyText, { color: accuracy >= 90 ? '#22C55E' : '#EAB308' }]}>{accuracy}% Accuracy</Text>
                        </View>
                        <TouchableOpacity style={styles.nextButton} onPress={nextDrill}>
                            <Text style={styles.nextButtonText}>Next Drill</Text>
                            <CheckCircle2 color="#fff" size={20} />
                        </TouchableOpacity>
                    </motion.View>
                ) : (
                    <View style={styles.recordingContainer}>
                        <View style={styles.waveform}>
                            {waveAnims.map((anim, i) => (
                                <Animated.View key={i} style={[styles.waveBar, { height: anim }]} />
                            ))}
                        </View>
                        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                            <TouchableOpacity
                                style={[styles.recordButton, isRecording && styles.activeRecord]}
                                onPressIn={startRecording}
                                onPressOut={stopRecording}
                            >
                                <Mic color="#fff" size={32} />
                            </TouchableOpacity>
                        </Animated.View>
                        <Text style={styles.instructionText}>{isRecording ? "Listening..." : "Hold to Speak"}</Text>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, gap: 16 },
    backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
    progressTrack: { flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: '#6366f1' },
    stepText: { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: '700' },
    content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
    contextBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12, marginBottom: 40, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    contextText: { color: '#A855F7', fontSize: 13, fontWeight: 'bold' },
    drillCenter: { alignItems: 'center', marginBottom: 40 },
    koreanText: { fontSize: 42, fontWeight: '900', color: '#fff', textAlign: 'center', lineHeight: 52 },
    pronunText: { fontSize: 16, color: '#6366f1', marginTop: 12, fontWeight: '600' },
    englishText: { fontSize: 20, color: 'rgba(255,255,255,0.4)', marginTop: 16, textAlign: 'center' },
    listenAgain: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 20, backgroundColor: 'rgba(99, 102, 241, 0.1)' },
    listenText: { color: '#6366f1', fontWeight: 'bold' },
    footer: { paddingBottom: 60, alignItems: 'center' },
    recordingContainer: { alignItems: 'center' },
    waveform: { flexDirection: 'row', gap: 4, marginBottom: 20, alignItems: 'center', height: 40 },
    waveBar: { width: 4, backgroundColor: '#6366f1', borderRadius: 2 },
    recordButton: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#6366f1', justifyContent: 'center', alignItems: 'center', shadowColor: '#6366f1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 10, elevation: 8 },
    activeRecord: { backgroundColor: '#EF4444', shadowColor: '#EF4444' },
    instructionText: { color: 'rgba(255,255,255,0.5)', fontSize: 14, marginTop: 16, fontWeight: '600' },
    resultContainer: { width: width - 40, padding: 24, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    resultHeader: { gap: 12, alignItems: 'center', marginBottom: 24 },
    accuracyText: { fontSize: 28, fontWeight: '900' },
    nextButton: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#6366f1', paddingVertical: 16, paddingHorizontal: 40, borderRadius: 20, width: '100%', justifyContent: 'center' },
    nextButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

const Sparkles = ({ color, size }: { color: string, size: number }) => (
    <View style={{ transform: [{ rotate: '45deg' }] }}>
        <Star color={color} size={size} fill={color} />
    </View>
);

const Star = ({ color, size, fill }: { color: string, size: number, fill?: string }) => (
    <Text style={{ color, fontSize: size }}>✦</Text>
);
