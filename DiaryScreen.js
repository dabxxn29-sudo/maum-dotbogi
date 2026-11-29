import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { todayString, toKoreanDate, COLORS, MAX_LENGTH } from './common'

// 1번 화면: 처음 표현 (짧고 뭉뚱그린 말이어도 괜찮다)
const EXAMPLES = ['오늘 너무 짜증 나', '그냥 힘들어', '기분이 좀 이상해', '오늘 좋았어']
export default function DiaryScreen({ onSave }) {
  const [text, setText] = useState('')
  const [cut, setCut] = useState(false) // 50자를 넘어서 잘렸는지

  // 글자 수 제한: 50자를 넘으면 앞의 50자만 남긴다
  // (긴 글을 붙여 넣어도 앞부분은 들어가도록)
  const onChangeText = (value) => {
    setText(value.slice(0, MAX_LENGTH))
    setCut(value.length > MAX_LENGTH)
  }

  const onPressSave = () => {
    if (text.trim() == '') {
      alert('오늘 하루를 한 줄로 적어 주세요.')
      return
    }
    onSave(text.trim())
  }

  return (
    <View style={styles.card}>
      <Text style={styles.date}>{toKoreanDate(todayString())}</Text>
      <Text style={styles.question}>지금 마음을 한마디로 말해 볼까요?</Text>
      <Text style={styles.guide}>"짜증 나", "힘들어"처럼 짧고 뭉뚱그린 말이어도 괜찮아요. 다음 단계에서 함께 구체적으로 나눠 볼게요.</Text>

      <TextInput
        style={styles.input}
        value={text}
        multiline
        onChangeText={onChangeText}
      />

      <Text style={styles.exampleLabel}>이런 말로 시작해도 좋아요</Text>
      {[EXAMPLES.slice(0, 2), EXAMPLES.slice(2, 4)].map((row) => (
        <View style={styles.exampleRow}>
          {row.map((ex) => (
            <TouchableOpacity style={styles.example} onPress={() => onChangeText(ex)}>
              <Text style={styles.exampleText}>{ex}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      <View style={styles.countRow}>
        {cut && <Text style={styles.cut}>{MAX_LENGTH}자를 넘는 부분은 잘렸어요</Text>}
        <Text style={styles.count}>{text.length} / {MAX_LENGTH}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={onPressSave}>
        <Text style={styles.buttonText}>다음</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
  },
  date: { fontSize: 14, color: COLORS.quiet },
  question: { fontSize: 22, fontWeight: 'bold', color: COLORS.ink, marginTop: 6 },
  guide: { fontSize: 14, color: COLORS.quiet, marginTop: 6 },
  input: {
    height: 110,
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    fontSize: 16,
    color: COLORS.ink,
  },
  exampleLabel: { fontSize: 13, color: COLORS.quiet, marginTop: 12 },
  exampleRow: { flexDirection: 'row', marginTop: 6 },
  example: { flex: 1, margin: 3, padding: 8, borderRadius: 12, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center' },
  exampleText: { fontSize: 13, color: COLORS.ink },
  countRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 },
  cut: { fontSize: 12, color: COLORS.danger || '#C0504D', marginRight: 8 },
  count: { fontSize: 12, color: COLORS.quiet },
  button: {
    backgroundColor: COLORS.accent,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { color: COLORS.onAccent, fontSize: 16, fontWeight: 'bold' },
})
