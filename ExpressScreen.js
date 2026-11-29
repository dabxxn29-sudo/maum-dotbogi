import { useState, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { ruleExpression, LEVELS, CAUSES, EMOTIONS } from './emotions'
import { makeExpression } from './pieceAi'
import { COLORS } from './common'

// 4번 화면: 이렇게 표현해볼 수 있어요
// 처음 표현과, 고른 감정으로 만든 "구체적으로 말하면" 문장을 보여 주고 직접 고칠 수 있게 한다
// 문장은 AI가 만들고, 실패하면 규칙으로 만든 문장을 쓴다
export default function ExpressScreen({ diary, baseId, pieces, causeId, level, withIds, onAdd, onBack, onRestart }) {
  const base = EMOTIONS.filter((e) => e.id == baseId)[0]
  // 세부 감정을 고르지 않았으면("잘 모르겠어요") 기본 감정 이름으로 표현한다
  const words = pieces.length > 0 ? pieces : [base.label]

  const [sentence, setSentence] = useState('')
  const [loading, setLoading] = useState(true)
  const [byAi, setByAi] = useState(true) // AI 문장인지 규칙 문장인지

  // 문장 만들기 (처음 한 번, "다른 표현 보기"를 누를 때마다)
  const request = () => {
    setLoading(true)
    makeExpression(diary, words, causeId, level, withIds, (text) => {
      if (text == null) {
        setSentence(ruleExpression(words, causeId, level, withIds))
        setByAi(false)
      } else {
        setSentence(text)
        setByAi(true)
      }
      setLoading(false)
    })
  }

  useEffect(() => {
    request()
  }, [])

  const onPressAdd = () => {
    if (sentence.trim() == '') {
      alert('표현 문장을 적어 주세요.')
      return
    }
    onAdd(sentence.trim())
  }

  const cause = CAUSES.filter((c) => c.id == causeId)[0]
  const word = LEVELS.filter((l) => l.n == level)[0].word

  return (
    <View style={styles.card}>
      <Text style={styles.title}>이렇게 표현해볼 수 있어요</Text>

      <View style={styles.box}>
        <Text style={styles.label}>처음 표현</Text>
        <Text style={styles.before}>"{diary}"</Text>
      </View>

      <Text style={styles.arrow}>↓</Text>

      <View style={[styles.box, styles.afterBox]}>
        <Text style={styles.label}>구체적으로 말하면</Text>
        {loading && <Text style={styles.loading}>AI가 고른 감정으로 문장을 다듬고 있어요...</Text>}
        {!loading && (
          <TextInput style={styles.input} value={sentence} multiline onChangeText={(t) => setSentence(t)} />
        )}
        <Text style={styles.meta}>
          {base.icon} {words.join(' · ')} / {cause ? cause.label : ''} / 세기 {level} ({word})
        </Text>
      </View>

      <Text style={styles.notice}>✏️ 진단이 아니라 예시 문장이에요. 내 마음에 맞게 자유롭게 고쳐 주세요.</Text>
      {!loading && !byAi && (
        <Text style={styles.notice}>AI 연결이 어려워 기본 문장으로 보여 드려요.</Text>
      )}

      {!loading && (
        <TouchableOpacity onPress={request}>
          <Text style={styles.link}>🔄 다른 표현 보기</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.button} onPress={onPressAdd}>
        <Text style={styles.buttonText}>기록에 추가하기</Text>
      </TouchableOpacity>

      <View style={styles.bottomRow}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.link}>← 이전 단계</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onRestart}>
          <Text style={styles.link}>처음부터 다시</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, borderRadius: 20, padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.ink },
  box: { marginTop: 14, padding: 14, borderRadius: 14, backgroundColor: COLORS.paper },
  afterBox: { borderWidth: 2, borderColor: COLORS.accent },
  label: { fontSize: 12, color: COLORS.quiet },
  before: { fontSize: 16, color: COLORS.quiet, marginTop: 4 },
  arrow: { fontSize: 20, color: COLORS.accent, marginTop: 6, marginLeft: 20 },
  loading: { fontSize: 14, color: COLORS.quiet, marginTop: 8 },
  input: { height: 96, marginTop: 6, fontSize: 17, color: COLORS.ink },
  meta: { fontSize: 12, color: COLORS.quiet, marginTop: 6 },
  notice: { fontSize: 12, color: COLORS.quiet, marginTop: 10 },
  link: { fontSize: 14, color: COLORS.accent, marginTop: 14 },
  button: {
    height: 50,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { fontSize: 16, color: COLORS.onAccent, fontWeight: 'bold' },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between' },
})
