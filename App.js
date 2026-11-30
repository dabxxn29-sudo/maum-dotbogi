import { useState, useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import DiaryScreen from './DiaryScreen'
import ChooseScreen from './ChooseScreen'
import SplitScreen from './SplitScreen'
import WeatherCard from './WeatherCard'
import RecordsList from './RecordsList'
import KeyScreen from './KeyScreen'
import { hasApiKey } from './llmapi_groq'
import { findPieces, askComment } from './pieceAi'
import { todayString, daysAgo, COLORS } from './common'
import { EMOTIONS } from './emotions'

// 시연용 예시 기록 3개 (지어낸 내용, 실제 일기 아님)
const SAMPLES = [
  {
    id: 1, date: daysAgo(9), diary: '오늘 좋았어', baseId: 'joy', pieces: ['뿌듯함', '홀가분함'],
    causeId: 'achieve', level: 4, withIds: [],
    comment: { kind: '음식', item: '치즈 듬뿍 떡볶이', reason: '해낸 날엔 좋아하는 걸로 마무리해요', line: '오늘은 좀 놀아도 돼요' },
  },
  {
    id: 2, date: daysAgo(4), diary: '그냥 힘들어', baseId: 'fear', pieces: ['막막함', '초조함'],
    causeId: 'busy', level: 4, withIds: [],
    comment: { kind: '휴식', item: '휴대폰 끄고 20분 눕기', reason: '머리가 꽉 찼을 땐 잠깐 비우는 게 먼저예요', line: '목록은 누운 다음에 봐요' },
  },
  {
    id: 3, date: daysAgo(1), diary: '오늘 너무 짜증 나', baseId: 'sad', pieces: ['서운함'],
    causeId: 'people', level: 3, withIds: ['surprise'],
    comment: { kind: '활동', item: '좋아하는 영화 장면 다시 보기', reason: '서운한 마음을 잠깐 다른 이야기에 맡겨 봐요', line: '짜증 뒤에 서운함이 있었네요' },
  },
]

const TABS = [
  { id: 'express', label: '마음 들여다보기' },
  { id: 'records', label: '나의 기록' },
]

export default function App() {
  const [tab, setTab] = useState('express')
  const scrollRef = useRef() // 화면 스크롤 (수업 07장 useRef)
  const [keyReady, setKeyReady] = useState(hasApiKey()) // AI 키 준비 여부

  // 마음 들여다보기 순서: 'write'(처음 표현) → 'choose'(감정 고르기) → 'split'(마음 쪼개기) → 'card'(감정 카드)
  const [screen, setScreen] = useState('write')
  const [diary, setDiary] = useState('')
  const [aiPieces, setAiPieces] = useState([]) // AI ①이 고른 후보
  const [loading, setLoading] = useState(false)
  const [choice, setChoice] = useState(null)   // { baseId, pieces }
  const [pending, setPending] = useState(null) // 아직 기록에 넣기 전인 감정 카드
  const [commentLoadingId, setCommentLoadingId] = useState(null)

  // 기록 목록 (useState에만 저장, 새로고침하면 예시 기록으로 돌아감)
  const [records, setRecords] = useState(SAMPLES)

  // 화면이나 탭이 바뀌면 맨 위부터 보이도록 스크롤을 처음으로 (수업 07장 useEffect)
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: false })
  }, [screen, tab])

  // ① 처음 표현 → AI ①: 감정 후보 찾기 → ② 감정 고르기
  const onWrite = (text) => {
    setDiary(text)
    setAiPieces([])
    setScreen('choose')
    setLoading(true)
    findPieces(text, (result) => {
      setAiPieces(result)
      setLoading(false)
    })
  }

  // ② 감정 고르기 → ③ 마음 쪼개기
  const onChoose = (result) => {
    setChoice(result)
    setScreen('split')
  }

  // AI: 감정 카드 뒷면의 작은 추천 받기
  // (기다리는 동안 다른 기록이 바뀌어도 덮어쓰지 않도록 최신 상태로 업데이트)
  const requestComment = (record) => {
    setCommentLoadingId(record.id)
    const recentItems = records.filter((r) => r.comment != null).slice(-5).map((r) => r.comment.item)
    askComment(record, recentItems, (comment) => {
      setPending((p) => (p != null && p.id == record.id ? { ...p, comment } : p))
      setRecords((m) => m.map((r) => (r.id == record.id ? { ...r, comment } : r)))
      setCommentLoadingId(null)
    })
  }

  // ③ 마음 쪼개기 → ④ 감정 카드 (추천 요청)
  const onSplit = (result) => {
    const id = records.length == 0 ? 1 : Math.max(...records.map((r) => r.id)) + 1
    const record = { id, date: todayString(), diary, ...choice, ...result, comment: null }
    setPending(record)
    setScreen('card')
    requestComment(record)
  }

  // 처음부터 다시
  const onRestart = () => {
    setDiary('')
    setAiPieces([])
    setChoice(null)
    setPending(null)
    setScreen('write')
  }

  // Create: 기록에 추가 → 나의 기록으로
  const onAdd = () => {
    setRecords([...records, pending])
    onRestart()
    setTab('records')
  }

  // Delete
  const onDelete = (id) => {
    setRecords((m) => m.filter((r) => r.id != id))
  }

  return (
    // 휴대폰처럼 세로가 짧은 화면에서도 아래 버튼까지 내려갈 수 있도록 화면 전체를 스크롤
    <ScrollView ref={scrollRef} style={styles.container} contentContainerStyle={styles.content}>
      {/* 밤하늘 별 */}
      <View style={styles.starRow}>
        <Text style={styles.star}>✦</Text>
        <Text style={[styles.star, styles.starSmall]}>✧</Text>
        <Text style={styles.moon}>🌙</Text>
        <Text style={[styles.star, styles.starSmall]}>✧</Text>
        <Text style={styles.star}>✦</Text>
      </View>
      <View style={styles.header}>
        <Text style={styles.logo}>🔍 마음 돋보기</Text>
        <Text style={styles.slogan}>나의 마음을 더 정확하게 말하는 법</Text>
        {/* 감정 8색 띠: 플루치크 감정바퀴를 펼친 모양 */}
        <View style={styles.wheelBar}>
          {EMOTIONS.map((e) => (
            <View style={[styles.wheelPiece, { backgroundColor: e.color }]} />
          ))}
        </View>
      </View>

      {/* 키가 없으면(배포 사이트) 먼저 키 입력 화면 */}
      {!keyReady && <KeyScreen onReady={() => setKeyReady(true)} />}

      {keyReady && (
        <View style={styles.tabs}>
          {TABS.map((t) => (
            <TouchableOpacity style={[styles.tab, tab == t.id ? styles.tabOn : null]} onPress={() => setTab(t.id)}>
              <Text style={[styles.tabText, tab == t.id ? styles.tabTextOn : null]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* ── 마음 표현하기 ── */}
      {keyReady && tab == 'express' && screen == 'write' && <DiaryScreen onSave={onWrite} />}

      {keyReady && tab == 'express' && screen == 'choose' && loading && (
        <View style={styles.box}>
          <Text style={styles.boxText}>AI가 "{diary}"를 읽고 어울리는 감정을 찾고 있어요...</Text>
        </View>
      )}

      {keyReady && tab == 'express' && screen == 'choose' && !loading && (
        <ChooseScreen diary={diary} aiPieces={aiPieces} onNext={onChoose} onBack={() => setScreen('write')} />
      )}

      {keyReady && tab == 'express' && screen == 'split' && choice && (
        <SplitScreen baseId={choice.baseId} pieces={choice.pieces} onNext={onSplit} onBack={() => setScreen('choose')} />
      )}

      {keyReady && tab == 'express' && screen == 'card' && pending && (
        <View>
          <WeatherCard record={pending} commentLoading={commentLoadingId == pending.id} />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.subButton} onPress={() => setScreen('split')}>
              <Text style={styles.subButtonText}>← 이전</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={onAdd}>
              <Text style={styles.buttonText}>기록에 추가하기</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={onRestart}>
            <Text style={styles.restart}>처음부터 다시</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── 나의 기록 ── */}
      {keyReady && tab == 'records' && (
        <RecordsList
          records={records}
          commentLoadingId={commentLoadingId}
          onDelete={onDelete}
          onGoExpress={() => setTab('express')}
        />
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.sky },
  content: { paddingTop: 40, paddingLeft: 16, paddingRight: 16, paddingBottom: 160 }, // 아래 여백: 휴대폰 브라우저 메뉴 줄에 버튼이 가리지 않게
  starRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  star: { fontSize: 22, color: COLORS.star },
  starSmall: { fontSize: 14, marginTop: 14 },
  moon: { fontSize: 26 },
  wheelBar: { flexDirection: 'row', width: 200, height: 6, marginTop: 12 },
  wheelPiece: { flex: 1, height: 6 },
  header: { alignItems: 'center', marginTop: 4, marginBottom: 14 },
  logo: { fontSize: 30, fontWeight: 'bold', color: COLORS.ink },
  slogan: { fontSize: 14, color: COLORS.quiet, marginTop: 4 },
  tabs: { flexDirection: 'row', backgroundColor: COLORS.paper, borderRadius: 16, padding: 4, marginBottom: 12 },
  tab: { flex: 1, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  tabOn: { backgroundColor: COLORS.tabOn },
  tabText: { fontSize: 15, color: COLORS.quiet },
  tabTextOn: { color: COLORS.onAccent, fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', marginTop: 14 },
  subButton: { flex: 1, height: 50, borderRadius: 14, borderWidth: 1, borderColor: COLORS.accent, justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  subButtonText: { fontSize: 16, color: COLORS.accent, fontWeight: 'bold' },
  button: { flex: 2, height: 50, borderRadius: 14, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center', marginLeft: 6 },
  buttonText: { fontSize: 16, color: COLORS.onAccent, fontWeight: 'bold' },
  restart: { fontSize: 14, color: COLORS.accent, marginTop: 12 },
  box: { backgroundColor: COLORS.card, borderRadius: 20, padding: 20 },
  boxText: { fontSize: 16, color: COLORS.ink },
})
