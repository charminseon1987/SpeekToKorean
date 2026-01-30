import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    SafeAreaView,
    TouchableOpacity,
    ScrollView,
    Image,
    Dimensions,
    Animated,
    TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ChevronLeft,
    Play,
    Music,
    BookOpen,
    Share2,
    Heart,
    Sparkles,
    Info,
    Mic,
    RefreshCw,
    CheckCircle2,
    XCircle
} from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

const { width } = Dimensions.get('window');

// --- Types ---
interface VocabItem {
    word: string;
    pronunciation: string;
    meaning: string;
}

interface QuizItem {
    sentence: string;
    blank: string;
    answer: string;
    translation: string;
    hint: string;
}

export default function KpopStudyScreen({ onBack }: { onBack: () => void }) {
    const [activeTab, setActiveTab] = useState<'lyrics' | 'culture' | 'vocab' | 'practice'>('lyrics');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [accuracy, setAccuracy] = useState<number | null>(null);
    const [quizStep, setQuizStep] = useState(0);
    const [userInput, setUserInput] = useState('');
    const [quizResult, setQuizResult] = useState<'none' | 'correct' | 'wrong'>('none');

    const VOCAB: VocabItem[] = [
        { word: '아파트', pronunciation: 'A-pa-teu', meaning: 'Apartment (Game)' },
        { word: '좋아하다', pronunciation: 'Jo-a-ha-da', meaning: 'To like' },
        { word: '랜덤 게임', pronunciation: 'Raen-deom Ge-im', meaning: 'Random Game' },
        { word: '건배', pronunciation: 'Geon-bae', meaning: 'Cheers / Toast' },
        { word: '취하다', pronunciation: 'Chwi-ha-da', meaning: 'To get drunk' },
        { word: '마시다', pronunciation: 'Ma-si-da', meaning: 'To drink' },
        { word: '밤', pronunciation: 'Bam', meaning: 'Night' },
    ];

    const QUIZ: QuizItem[] = [
        {
            sentence: "채영이가 (      ) 랜덤 게임!",
            blank: "좋아하는",
            answer: "좋아하는",
            translation: "The random game that Chaeyoung likes!",
            hint: "(jo-a-ha-neun)"
        },
        {
            sentence: "술을 마시기 전에 (      )를 외쳤다.",
            blank: "건배",
            answer: "건배",
            translation: "We shouted 'Cheers' before drinking.",
            hint: "(geon-bae)"
        },
        {
            sentence: "어젯밤 우리는 (      )에 갔다.",
            blank: "아파트",
            answer: "아파트",
            translation: "Last night we went to the Apartment.",
            hint: "(a-pa-teu)"
        }
    ];

    const handleSpeech = (text: string) => {
        setIsSpeaking(true);
        Speech.speak(text, {
            language: 'ko-KR',
            onDone: () => setIsSpeaking(false),
            onError: () => setIsSpeaking(false),
        });
    };

    const startRecording = async () => {
        try {
            await Audio.requestPermissionsAsync();
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });
            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );
            setRecording(recording);
            setIsRecording(true);
        } catch (err) {
            console.error('Failed to start recording', err);
        }
    };

    const stopRecording = async () => {
        setIsRecording(false);
        await recording?.stopAndUnloadAsync();
        setRecording(null);
        // Simulate STT Accuracy Measurement
        const mockAccuracy = Math.floor(Math.random() * (100 - 85 + 1) + 85);
        setAccuracy(mockAccuracy);
    };

    const checkAnswer = () => {
        if (userInput.trim() === QUIZ[quizStep].answer) {
            setQuizResult('correct');
        } else {
            setQuizResult('wrong');
        }
    };

    const renderLyricsSection = () => (
        <View style={styles.sectionContainer}>
            <View style={styles.lyricsCard}>
                <Text style={styles.lyricsHeader}>Deep Dive Lyrics Analysis</Text>
                <Text style={styles.lyricsOriginal}>"채영이가 좋아하는 랜덤 게임"</Text>
                <Text style={styles.lyricsMeaning}>"The random game that Chaeyoung likes"</Text>
                <Text style={styles.lyricsGrammar}>
                    <Text style={{ fontWeight: 'bold', color: '#6366f1' }}>Grammar Pin:</Text> -는 (Adnominal Suffix).
                    Turns a verb into an adjective describing the following noun.
                </Text>

                <View style={styles.divider} />

                <Text style={styles.lyricsOriginal}>"아파트, 아파트"</Text>
                <Text style={styles.lyricsMeaning}>"Apartment, Apartment"</Text>

                <TouchableOpacity
                    style={[styles.playButton, isSpeaking && styles.playButtonActive]}
                    onPress={() => handleSpeech('채영이가 좋아하는 랜덤 게임. 아파트, 아파트.')}
                >
                    <Play fill="#fff" color="#fff" size={16} />
                    <Text style={styles.playText}>{isSpeaking ? 'Reading...' : 'Listen & Repeat'}</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.pronunCard}>
                <Text style={styles.pronunTitle}>Pronunciation Challenge</Text>
                <Text style={styles.pronunPhonetic}>[Raen-deom Ge-im]</Text>
                <TouchableOpacity
                    style={[styles.micButton, isRecording && styles.micButtonActive]}
                    onPressIn={startRecording}
                    onPressOut={stopRecording}
                >
                    <Mic color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.micHint}>Hold to record your voice</Text>

                {accuracy !== null && (
                    <Animated.View style={styles.accuracyBubble}>
                        <Sparkles color="#A855F7" size={16} />
                        <Text style={styles.accuracyText}>Accuracy: {accuracy}%</Text>
                    </Animated.View>
                )}
            </View>
        </View>
    );

    const renderCultureSection = () => (
        <View style={styles.sectionContainer}>
            <BlurView intensity={20} tint="dark" style={styles.cultureCard}>
                <View style={styles.cultureHeader}>
                    <BookOpen color="#A855F7" size={20} />
                    <Text style={styles.cultureTitle}>Essential Educational Context</Text>
                </View>
                <Text style={styles.contentLabel}>[1] Language of Social Interaction</Text>
                <Text style={styles.cultureText}>
                    K-pop lyrics often use informal/casual language (Panmal) to build intimacy. In "APT.",
                    the repetition of "아파트" serves as a rhythmic hook, but in conversation,
                    it's important to know the formal term: "아파트먼트" (rarely used) vs "아파트" (standard).
                </Text>

                <View style={styles.divider} />

                <Text style={styles.contentLabel}>[2] Advanced Grammar: The Adnominal '-는'</Text>
                <Text style={styles.cultureText}>
                    The phrase "좋아하는 랜덤 게임" utilizes the present tense adjective creator.
                    When attached to a verb stem (좋아하-), it modifies the noun (게임).
                    Example: 가는 사람 (The person who goes), 먹는 음식 (The food I eat).
                </Text>

                <View style={styles.divider} />

                <Text style={styles.contentLabel}>[3] Situational Vocabulary</Text>
                <View style={styles.tagRow}>
                    <View style={styles.tag}><Text style={styles.tagText}>주말 (Weekend)</Text></View>
                    <View style={styles.tag}><Text style={styles.tagText}>친구 (Friend)</Text></View>
                    <View style={styles.tag}><Text style={styles.tagText}>모임 (Gathering)</Text></View>
                </View>
            </BlurView>
        </View>
    );

    const renderPracticeSection = () => (
        <View style={styles.sectionContainer}>
            <View style={styles.quizCard}>
                <View style={styles.quizHeaderRow}>
                    <Text style={styles.quizStepIndicator}>Exercise {quizStep + 1} of {QUIZ.length}</Text>
                    <TouchableOpacity
                        style={styles.smallPlayButton}
                        onPress={() => handleSpeech(QUIZ[quizStep].sentence.replace('(      )', QUIZ[quizStep].answer))}
                    >
                        <Play fill="#fff" color="#fff" size={12} />
                    </TouchableOpacity>
                </View>

                <Text style={styles.quizSentence}>{QUIZ[quizStep].sentence}</Text>
                <Text style={styles.quizTranslation}>{QUIZ[quizStep].translation}</Text>
                <Text style={styles.phoneticHint}>Hint: {QUIZ[quizStep].hint}</Text>

                <TextInput
                    style={styles.quizInput}
                    placeholder="Type the missing word..."
                    placeholderTextColor="#94A3B8"
                    value={userInput}
                    onChangeText={setUserInput}
                    autoCapitalize="none"
                />

                <View style={styles.quizActionRow}>
                    <TouchableOpacity style={styles.checkButton} onPress={checkAnswer}>
                        <Text style={styles.checkButtonText}>Check</Text>
                    </TouchableOpacity>
                    {quizResult !== 'none' && (
                        <TouchableOpacity
                            style={styles.nextButton}
                            onPress={() => {
                                setQuizStep((quizStep + 1) % QUIZ.length);
                                setUserInput('');
                                setQuizResult('none');
                            }}
                        >
                            <RefreshCw color="#fff" size={20} />
                        </TouchableOpacity>
                    )}
                </View>

                {quizResult === 'correct' && (
                    <View style={styles.resultFeedback}>
                        <CheckCircle2 color="#22C55E" size={24} />
                        <Text style={[styles.resultText, { color: '#22C55E' }]}>Perfect! Exactly right.</Text>
                    </View>
                )}
                {quizResult === 'wrong' && (
                    <View style={styles.resultFeedback}>
                        <XCircle color="#EF4444" size={24} />
                        <Text style={[styles.resultText, { color: '#EF4444' }]}>Try again! Hint: Look at the Vocab tab.</Text>
                    </View>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={['#0F172A', '#1E293B']} style={StyleSheet.absoluteFill} />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Hero Area */}
                <View style={styles.heroArea}>
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1621619856624-42f063add56e?q=80&w=600&auto=format&fit=crop' }}
                        style={styles.heroImage}
                    />
                    <TouchableOpacity onPress={onBack} style={styles.backButton}>
                        <ChevronLeft color="#fff" size={28} />
                    </TouchableOpacity>
                    <View style={styles.heroOverlay}>
                        <LinearGradient colors={['transparent', 'rgba(15, 23, 42, 1)']} style={styles.heroGradient}>
                            <Text style={styles.songTitle}>APT.</Text>
                            <Text style={styles.artistName}>Rosé & Bruno Mars</Text>
                            <View style={styles.badgeRow}>
                                <View style={[styles.trendingBadge, { backgroundColor: '#A855F7' }]}>
                                    <Sparkles color="#fff" size={14} />
                                    <Text style={styles.badgeText}>Deep Dive Mode</Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </View>
                </View>

                {/* Tab Selector */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity onPress={() => setActiveTab('lyrics')} style={[styles.tab, activeTab === 'lyrics' && styles.activeTab]}>
                        <Music color={activeTab === 'lyrics' ? '#6366f1' : '#94A3B8'} size={20} />
                        <Text style={[styles.tabText, activeTab === 'lyrics' && styles.activeTabText]}>Lyrics</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setActiveTab('culture')} style={[styles.tab, activeTab === 'culture' && styles.activeTab]}>
                        <Sparkles color={activeTab === 'culture' ? '#6366f1' : '#94A3B8'} size={20} />
                        <Text style={[styles.tabText, activeTab === 'culture' && styles.activeTabText]}>Culture</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setActiveTab('vocab')} style={[styles.tab, activeTab === 'vocab' && styles.activeTab]}>
                        <BookOpen color={activeTab === 'vocab' ? '#6366f1' : '#94A3B8'} size={20} />
                        <Text style={[styles.tabText, activeTab === 'vocab' && styles.activeTabText]}>Vocab</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setActiveTab('practice')} style={[styles.tab, activeTab === 'practice' && styles.activeTab]}>
                        <Play color={activeTab === 'practice' ? '#6366f1' : '#94A3B8'} size={20} />
                        <Text style={[styles.tabText, activeTab === 'practice' && styles.activeTabText]}>Practice</Text>
                    </TouchableOpacity>
                </View>

                {activeTab === 'lyrics' && renderLyricsSection()}
                {activeTab === 'culture' && renderCultureSection()}
                {activeTab === 'practice' && renderPracticeSection()}
                {activeTab === 'vocab' && (
                    <View style={styles.sectionContainer}>
                        {VOCAB.map((item, index) => (
                            <TouchableOpacity key={index} style={styles.vocabItem} onPress={() => handleSpeech(item.word)}>
                                <View>
                                    <Text style={styles.vocabWord}>{item.word}</Text>
                                    <Text style={styles.vocabPronun}>{item.pronunciation}</Text>
                                </View>
                                <Text style={styles.vocabMeaning}>{item.meaning}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    scrollContent: { paddingBottom: 40 },
    heroArea: { height: 350, width: '100%', position: 'relative' },
    heroImage: { ...StyleSheet.absoluteFillObject },
    backButton: { position: 'absolute', top: 20, left: 16, zIndex: 10, backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: 20, padding: 6 },
    heroOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end' },
    heroGradient: { padding: 24, paddingBottom: 32 },
    songTitle: { fontSize: 40, fontWeight: '900', color: '#fff', letterSpacing: -1 },
    artistName: { fontSize: 18, color: 'rgba(255, 255, 255, 0.8)', marginBottom: 16, fontWeight: '600' },
    badgeRow: { flexDirection: 'row', alignItems: 'center' },
    trendingBadge: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12, marginRight: 16 },
    badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
    tabContainer: { flexDirection: 'row', paddingHorizontal: 10, marginTop: -10, marginBottom: 20 },
    tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, gap: 4 },
    activeTab: { borderBottomWidth: 2, borderBottomColor: '#6366f1' },
    tabText: { color: '#94A3B8', fontWeight: '600', fontSize: 12 },
    activeTabText: { color: '#fff' },
    sectionContainer: { paddingHorizontal: 20 },
    contentLabel: { color: '#A855F7', fontSize: 14, fontWeight: 'bold', marginBottom: 8, marginTop: 4 },
    tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
    tag: { backgroundColor: 'rgba(99, 102, 241, 0.2)', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 12 },
    tagText: { color: '#fff', fontSize: 12, fontWeight: '600' },
    lyricsCard: { backgroundColor: '#1E293B', borderRadius: 24, padding: 24, marginBottom: 20 },
    lyricsHeader: { color: '#6366f1', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },
    lyricsOriginal: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
    lyricsMeaning: { fontSize: 16, color: '#94A3B8', marginBottom: 8 },
    lyricsGrammar: { fontSize: 13, color: '#CBD5E1', lineHeight: 18, backgroundColor: 'rgba(99, 102, 241, 0.1)', padding: 12, borderRadius: 12 },
    divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.05)', marginVertical: 16 },
    playButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#334155', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 16, alignSelf: 'flex-start', gap: 8 },
    playButtonActive: { backgroundColor: '#6366f1' },
    playText: { color: '#fff', fontWeight: 'bold' },
    pronunCard: { backgroundColor: '#1E293B', borderRadius: 24, padding: 24, alignItems: 'center' },
    pronunTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
    pronunPhonetic: { color: '#6366f1', fontSize: 14, marginBottom: 20 },
    micButton: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#6366f1', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    micButtonActive: { backgroundColor: '#EF4444', transform: [{ scale: 1.1 }] },
    micHint: { color: '#94A3B8', fontSize: 12 },
    accuracyBubble: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(168, 85, 247, 0.2)', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginTop: 16, gap: 8 },
    accuracyText: { color: '#A855F7', fontWeight: 'bold' },
    cultureCard: { borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', overflow: 'hidden' },
    cultureHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    cultureTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    cultureText: { fontSize: 14, color: '#CBD5E1', lineHeight: 22, marginBottom: 16 },
    cultureImage: { width: '100%', height: 150, borderRadius: 16 },
    vocabItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1E293B', padding: 20, borderRadius: 20, marginBottom: 12 },
    vocabWord: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    vocabPronun: { fontSize: 12, color: '#6366f1', marginTop: 2 },
    vocabMeaning: { fontSize: 15, color: '#94A3B8', fontWeight: '600' },
    quizCard: { backgroundColor: '#1E293B', borderRadius: 24, padding: 24 },
    quizHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    smallPlayButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#6366f1', justifyContent: 'center', alignItems: 'center' },
    quizStepIndicator: { color: '#6366f1', fontSize: 12, fontWeight: 'bold' },
    quizSentence: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
    quizTranslation: { fontSize: 14, color: '#94A3B8', marginBottom: 12 },
    phoneticHint: { fontSize: 13, color: '#F472B6', fontWeight: '600', fontStyle: 'italic', marginBottom: 24 },
    quizInput: { backgroundColor: '#0F172A', borderRadius: 16, padding: 16, color: '#fff', fontSize: 16, borderWidth: 1, borderColor: '#334155', marginBottom: 20 },
    quizActionRow: { flexDirection: 'row', gap: 12 },
    checkButton: { flex: 1, backgroundColor: '#6366f1', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
    checkButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    nextButton: { width: 52, backgroundColor: '#334155', borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    resultFeedback: { flexDirection: 'row', alignItems: 'center', marginTop: 20, gap: 10, padding: 12, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 12 },
    resultText: { fontSize: 14, fontWeight: '600' },
});
