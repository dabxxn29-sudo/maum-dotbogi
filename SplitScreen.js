import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { EMOTIONS, CAUSES, LEVELS } from './emotions'
import { COLORS } from './common'

const MAX_WITH = 2 // 함께 느낀 감정은 최대 2개

// 3번 화면: 마음을 조금 더 쪼개기
// ① 무엇 때문에 ② 얼마나 강하게 ③ 함께 느낀 다른 감정
export default function SplitScreen({ baseId, pieces, onNext, onBack }) {
  const [causeId, setCauseId] = useState(null)
  const [level, setLevel] = useState(3)
  const [withIds, setWithIds] = useState([])

  // 이미 고른 감정은 "함께 느낀 감정" 목록에서 뺀다
  const base = EMOTIONS.filter((e) => e.id == baseId)[0]
  const others = EMOTIONS.filter((e) => e.id != baseId)

  const toggleWith = (id) => {
    if (withIds.includes(id)) {
      setWithIds(withIds.filter((x) => x != id))
      return
    }
    if (withIds.length >= MAX_WITH) {
      alert(`함께 느낀 감정은 ${MAX_WITH}개까지 고를 수 있어요.`)
      return
    }
    setWithIds([...withIds, id])
  }

  const onPressNext = () => {
    if (causeId == null) {
      alert('무엇 때문에 그런 것 같은지 골라 주세요. 모르겠다면 "잘 모르겠어요"를 골라도 돼요.')
      return
    }
    onNext({ causeId, level, withIds })
  }


  return (
    <View style={styles.card}>
      <Text style={styles.title}>마음을 조금 더 쪼개 볼까요?</Text>
      <Text style={styles.help}>고른 감정: {base.icon} {base.label}{pieces.length > 0 ? ` · ${pieces.join(', ')}` : ''}</Text>

      {/* ① 원인 */}
      <Text style={styles.section}>① 무엇 때문에 그런 것 같나요?</Text>
      {[CAUSES.slice(0, 2), CAUSES.slice(2, 4), CAUSES.slice(4, 6)].map((row) => (
        <View style={styles.row}>
          {row.map((c) => (
            <TouchableOpacity style={[styles.chip, causeId == c.id ? styles.chipOn : null]} onPress={() => setCauseId(c.id)}>
              <Text style={[styles.chipText, causeId == c.id ? styles.chipTextOn : null]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {/* ② 세기 */}
      <Text style={styles.section}>② 얼마나 강하게 느껴지나요?</Text>
      <View style={styles.row}>
        {LEVELS.map((l) => (
          <TouchableOpacity style={[styles.level, level == l.n ? styles.chipOn : null]} onPress={() => setLevel(l.n)}>
            <Text style={[styles.levelNum, level == l.n ? styles.chipTextOn : null]}>{l.n}</Text>
            <Text style={[styles.levelWord, level == l.n ? styles.chipTextOn : null]}>{l.word}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ③ 함께 느낀 감정 */}
      <Text style={styles.section}>③ 함께 느낀 다른 감정이 있나요? (선택, 최대 {MAX_WITH}개)</Text>
      {[others.slice(0, 4), others.slice(4, 8)].map((row) => (
        <View style={styles.row}>
          {row.map((e) => {
            const on = withIds.includes(e.id)
            return (
              <TouchableOpacity
                style={[styles.emotion, { borderColor: e.color }, on ? { backgroundColor: e.color } : null]}
                onPress={() => toggleWith(e.id)}
              >
                <Text style={[styles.emotionText, on ? styles.onColor : null]}>{e.icon} {e.label}</Text>
              </TouchableOpacity>
            )
          })}
        </View>
      ))}


      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backText}>이전</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={onPressNext}>
          <Text style={styles.buttonText}>다음</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, borderRadius: 20, padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.ink },
  help: { fontSize: 13, color: COLORS.quiet, marginTop: 4 },
  section: { fontSize: 15, fontWeight: 'bold', color: COLORS.ink, marginTop: 18, marginBottom: 4 },
  row: { flexDirection: 'row', marginTop: 4 },
  chip: { flex: 1, margin: 3, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center' },
  chipOn: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  chipText: { fontSize: 13, color: COLORS.ink },
  chipTextOn: { color: COLORS.onAccent, fontWeight: 'bold' },
  level: { flex: 1, margin: 3, padding: 8, borderRadius: 12, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center' },
  levelNum: { fontSize: 16, fontWeight: 'bold', color: COLORS.ink },
  levelWord: { fontSize: 11, color: COLORS.quiet, marginTop: 2 },
  emotion: { flex: 1, margin: 3, padding: 8, borderRadius: 12, borderWidth: 2, alignItems: 'center' },
  emotionText: { fontSize: 13, color: COLORS.ink },
  onColor: { color: COLORS.onColor, fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', marginTop: 20 },
  backButton: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  backText: { fontSize: 16, color: COLORS.accent, fontWeight: 'bold' },
  button: {
    flex: 2,
    height: 50,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  buttonText: { fontSize: 16, color: COLORS.onAccent, fontWeight: 'bold' },
})
