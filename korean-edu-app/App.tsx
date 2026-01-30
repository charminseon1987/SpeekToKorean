import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image,
  Animated,
  Platform
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BookOpen,
  MessageCircle,
  Settings,
  Trophy,
  Search,
  Sparkles,
  ChevronRight,
  Play,
  Music,
  User,
  Zap
} from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import ChatScreen from './ChatScreen';
import KpopStudyScreen from './KpopStudyScreen';
import SpeakLessonScreen from './SpeakLessonScreen';

const { width, height } = Dimensions.get('window');

// --- Asset Constants (Absolute Paths from generated assets) ---
const HERO_IMAGE = 'file:///C:/Users/SBT Global/.gemini/antigravity/brain/39574546-6ab3-4e77-ad4a-c0e0c566ec75/nanobanana_korean_3d_hero_1769757757425.png';
const BG_IMAGE = 'file:///C:/Users/SBT Global/.gemini/antigravity/brain/39574546-6ab3-4e77-ad4a-c0e0c566ec75/glassmorphism_background_korean_1769757816922.png';

// --- Types ---
interface Lesson {
  id: string;
  title: string;
  level: string;
  duration: string;
  progress: number;
  type?: 'kpop' | 'normal';
  color: string;
}

// --- Mock Data ---
const RECENT_LESSONS: Lesson[] = [
  { id: 'kpop-1', title: 'APT. (Rosé & Bruno Mars)', level: 'Trending', duration: '5 min', progress: 0, type: 'kpop', color: '#A855F7' },
  { id: '1', title: '비즈니스 이메일 작성법', level: 'Intermediate', duration: '15 min', progress: 0.8, color: '#6366f1' },
  { id: '2', title: '한국의 존댓말과 위계질서', level: 'Intermediate', duration: '20 min', progress: 0.3, color: '#0EA5E9' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('Home');
  const [screen, setScreen] = useState<'Home' | 'Chat' | 'Kpop' | 'Speak'>('Home');
  const [scrollAnim] = useState(new Animated.Value(0));
  const heroScale = useState(new Animated.Value(0.95))[0];
  const floatingAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    // Initial entrance animation
    Animated.spring(heroScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();

    // Floating loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatingAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatingAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const translateY = floatingAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  if (screen === 'Chat') return <ChatScreen onBack={() => setScreen('Home')} />;
  if (screen === 'Kpop') return <KpopStudyScreen onBack={() => setScreen('Home')} />;
  if (screen === 'Speak') return <SpeakLessonScreen onBack={() => setScreen('Home')} />;

  const renderHome = () => (
    <View style={styles.content}>
      {/* Premium Hero Area (Spline Style) */}
      <View style={styles.heroWrapper}>
        <Animated.View style={[styles.heroCard, { transform: [{ scale: heroScale }] }]}>
          <Image source={{ uri: BG_IMAGE }} style={StyleSheet.absoluteFill} blurRadius={10} />
          <LinearGradient colors={['rgba(99, 102, 241, 0.4)', 'transparent']} style={StyleSheet.absoluteFill} />

          <View style={styles.heroTextContent}>
            <BlurView intensity={20} style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>LEVEL 4</Text>
            </BlurView>
            <Text style={styles.heroTitle}>오늘의{'\n'}한국어 미션</Text>
            <TouchableOpacity style={styles.heroButton} onPress={() => setScreen('Speak')}>
              <Text style={styles.heroButtonText}>지금 시작</Text>
              <Zap fill="#fff" color="#fff" size={16} />
            </TouchableOpacity>
          </View>

          <Animated.Image
            source={{ uri: HERO_IMAGE }}
            style={[styles.nanobanana, { transform: [{ translateY }] }]}
          />
        </Animated.View>
      </View>

      {/* Stats Quick View */}
      <View style={styles.statsRow}>
        <BlurView intensity={20} tint="dark" style={styles.statBox}>
          <Trophy color="#F59E0B" size={20} />
          <Text style={styles.statVal}>12</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </BlurView>
        <BlurView intensity={20} tint="dark" style={styles.statBox}>
          <Sparkles color="#A855F7" size={20} />
          <Text style={styles.statVal}>840</Text>
          <Text style={styles.statLabel}>XP Gained</Text>
        </BlurView>
        <BlurView intensity={20} tint="dark" style={styles.statBox}>
          <BookOpen color="#6366f1" size={20} />
          <Text style={styles.statVal}>156</Text>
          <Text style={styles.statLabel}>Words</Text>
        </BlurView>
      </View>

      {/* Recent Activity List */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>학습 리스트</Text>
          <TouchableOpacity><Text style={styles.seeAll}>전체보기</Text></TouchableOpacity>
        </View>

        {RECENT_LESSONS.map((lesson) => (
          <TouchableOpacity
            key={lesson.id}
            style={styles.lessonCard}
            onPress={() => lesson.type === 'kpop' ? setScreen('Kpop') : null}
          >
            <BlurView intensity={15} tint="dark" style={styles.lessonBlur}>
              <View style={[styles.lessonIcon, { backgroundColor: lesson.color + '20' }]}>
                {lesson.type === 'kpop' ? <Music color={lesson.color} size={22} /> : <BookOpen color={lesson.color} size={22} />}
              </View>
              <View style={styles.lessonText}>
                <Text style={styles.lessonTitleText}>{lesson.title}</Text>
                <Text style={styles.lessonSubText}>{lesson.level} • {lesson.duration}</Text>
              </View>
              <View style={styles.chevronBox}>
                <ChevronRight color="rgba(255,255,255,0.4)" size={20} />
              </View>
            </BlurView>
          </TouchableOpacity>
        ))}
      </View>

      {/* AI Orchestrator Call to Action */}
      <TouchableOpacity style={styles.aiTutorTrigger} onPress={() => setScreen('Chat')}>
        <LinearGradient
          colors={['#1e1b4b', '#312e81']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.aiGradient}
        >
          <View style={styles.aiIconRing}>
            <Sparkles color="#fff" size={24} />
          </View>
          <View style={styles.aiInfo}>
            <Text style={styles.aiTitle}>AI 멀티 에이전트 튜터</Text>
            <Text style={styles.aiSubTitle}>질문에 맞춘 최적의 교육 플랜을 세워드려요.</Text>
          </View>
          <View style={styles.goChat}>
            <MessageCircle color="#fff" size={20} />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <Image source={{ uri: BG_IMAGE }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(15, 23, 42, 0.8)', 'rgba(15, 23, 42, 0.95)']} style={StyleSheet.absoluteFill} />

      <View style={styles.headerFloating}>
        <BlurView intensity={30} tint="dark" style={styles.headerBlur}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>K</Text>
            </View>
            <Text style={styles.userName}>K-Banani 님</Text>
          </View>
          <TouchableOpacity style={styles.searchIcon}>
            <Search color="#fff" size={20} />
          </TouchableOpacity>
        </BlurView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollArea}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollAnim } } }], { useNativeDriver: false })}
      >
        {renderHome()}
      </ScrollView>

      {/* Bottom Nav */}
      <View style={styles.navWrapper}>
        <BlurView intensity={40} tint="dark" style={styles.navContent}>
          {[
            { name: 'Home', icon: BookOpen, label: '학습' },
            { name: 'Chat', icon: MessageCircle, label: '에이전트' },
            { name: 'Goal', icon: Trophy, label: '성과' },
            { name: 'Profile', icon: User, label: '정보' },
          ].map((item) => (
            <TouchableOpacity
              key={item.name}
              onPress={() => { setActiveTab(item.name); if (item.name === 'Chat') setScreen('Chat'); }}
              style={styles.navItem}
            >
              <item.icon color={activeTab === item.name ? '#6366f1' : 'rgba(255,255,255,0.4)'} size={24} />
              <Text style={[styles.navLabel, activeTab === item.name && styles.activeNavLink]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </BlurView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scrollArea: { paddingTop: 100, paddingBottom: 110 },
  headerFloating: { position: 'absolute', top: 50, left: 20, right: 20, zIndex: 100 },
  headerBlur: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#A855F7', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontWeight: 'bold' },
  userName: { color: '#fff', marginLeft: 10, fontWeight: '700', fontSize: 16 },
  searchIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 20 },
  heroWrapper: { marginBottom: 24, height: 280 },
  heroCard: { flex: 1, borderRadius: 32, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', position: 'relative' },
  heroTextContent: { padding: 24, zIndex: 2 },
  levelBadge: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', marginBottom: 12 },
  levelBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  heroTitle: { fontSize: 32, fontWeight: '900', color: '#fff', lineHeight: 38 },
  heroButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 20, alignSelf: 'flex-start', marginTop: 24, gap: 8 },
  heroButtonText: { color: '#0F172A', fontWeight: '900', fontSize: 15 },
  nanobanana: { position: 'absolute', right: -20, bottom: -40, width: 220, height: 220, zIndex: 1 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  statBox: { width: (width - 64) / 3, padding: 16, borderRadius: 24, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  statVal: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginTop: 8 },
  statLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: '600', marginTop: 2 },
  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' },
  sectionTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  seeAll: { color: '#6366f1', fontSize: 13, fontWeight: '600' },
  lessonCard: { marginBottom: 12 },
  lessonBlur: { flexDirection: 'row', padding: 16, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', alignItems: 'center' },
  lessonIcon: { width: 50, height: 50, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  lessonText: { flex: 1, marginLeft: 16 },
  lessonTitleText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  lessonSubText: { color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2 },
  chevronBox: { width: 32, height: 32, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  aiTutorTrigger: { marginBottom: 40 },
  aiGradient: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 28 },
  aiIconRing: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  aiInfo: { flex: 1, marginLeft: 16 },
  aiTitle: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  aiSubTitle: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 4 },
  goChat: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  navWrapper: { position: 'absolute', bottom: 30, left: 20, right: 20 },
  navContent: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 14, borderRadius: 32, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  navItem: { alignItems: 'center' },
  navLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 10, marginTop: 4, fontWeight: '600' },
  activeNavLink: { color: '#6366f1' },
});
