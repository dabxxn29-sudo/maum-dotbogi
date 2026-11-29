import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { EMOTIONS, emotionIdsOf } from './emotions'
import { COLORS } from './common'

const MAX_PIECES = 3

// 2번 화면: 어떤 감정에 가장 가까운가요?
// - 기본 감정 하나를 고르고, 그 안에서 세부 감정을 최대 3개 고른다
// - AI가 처음 표현을 보고 고른 후보에는 ✦ 표시만 붙인다 (미리 선택하지 않음)
export default function ChooseScreen({ diary, aiPieces, onNext, onBack }) {
  const [baseId, setBaseId] = useState(null)
  const [pieces, setPieces] = useState([])
  const [unknown, setUnknown] = useState(false) // 세부 감정은 잘 모르겠어요

  const aiNames = aiPieces.map((p) => p.name)
  const aiIds = emotionIdsOf(aiNames)
  const base = EMOTIONS.filter((e) => e.id == baseId)[0]

  const chooseBase = (id) => {
    setBaseId(id)
    setPieces([])
    setUnknown(false)
  }

  const togglePiece = (name) => {
    setUnknown(false)
    if (pieces.includes(name)) {
      setPieces(pieces.filter((n) => n != name))
      return
    }
    if (pieces.length >= MAX_PIECES) {
      alert(`세부 감정은 ${MAX_PIECES}개까지 고를 수 있어요.`)
      return
    }
    setPieces([...pieces, name])
  }

  const onPressNext = () => {
    if (base == null) {
      alert('가장 가까운 감정을 하나 골라 주세요.')
      return
    }
    if (pieces.length == 0 && !unknown) {
      alert('세부 감정을 고르거나 "잘 모르겠어요"를 눌러 주세요.')
      return
    }
    onNext({ baseId, pieces })
  }

  // 지금 펼친 감정 안에서 AI가 고른 세부 감정과 이유
  const aiInBase = base ? aiPieces.filter((p) => base.pieces.filter((x) => x.name == p.name).length > 0) : []

  return (
    <View style={styles.card}>
      <Text style={styles.label}>처음 표현</Text>
      <Text style={styles.diary}>"{diary}"</Text>

      <Text style={styles.title}>어떤 감정에 가장 가까운가요?</Text>
      <Text style={styles.help}>정확하지 않아도 괜찮아요. 가장 가까운 것 하나를 골라 보세요.</Text>
      {aiIds.length > 0 && <Text style={styles.aiHelp}>✦ 표시는 AI가 처음 표현을 보고 고른 후보예요. 참고만 해 주세요.</Text>}

      {[EMOTIONS.slice(0, 4), EMOTIONS.slice(4, 8)].map((row) => (
        <View style={styles.row}>
          {row.map((e) => {
            const on = baseId == e.id
            return (
              <TouchableOpacity
                style={[styles.base, { borderColor: e.color }, on ? { backgroundColor: e.color } : null]}
                onPress={() => chooseBase(e.id)}
              >
                <Text style={styles.baseIcon}>{e.icon}</Text>
                <Text style={[styles.baseText, on ? styles.onColor : null]}>{e.label}</Text>
                {aiIds.includes(e.id) && <Text style={[styles.badge, on ? styles.onColor : null]}>✦ AI</Text>}
              </TouchableOpacity>
            )
          })}
        </View>
      ))}

      {base && (
        <View>
          <Text style={styles.title2}>조금 더 구체적으로는? (최대 {MAX_PIECES}개)</Text>
          {[base.pieces.slice(0, 2), base.pieces.slice(2, 4)].map((row) => (
            <View style={styles.row}>
              {row.map((p) => {
                const on = pieces.includes(p.name)
                return (
                  <TouchableOpacity
                    style={[styles.piece, on ? { backgroundColor: base.color, borderColor: base.color } : null]}
                    onPress={() => togglePiece(p.name)}
                  >
                    <Text style={[styles.pieceName, on ? styles.onColor : null]}>
                      {p.name}{aiNames.includes(p.name) ? ' ✦' : ''}
                    </Text>
                    <Text style={[styles.pieceMeaning, on ? styles.onColor : null]}>{p.meaning}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          ))}
          <TouchableOpacity
            style={[styles.unknown, unknown ? styles.unknownOn : null]}
            onPress={() => { setUnknown(!unknown); setPieces([]) }}
          >
            <Text style={[styles.unknownText, unknown ? styles.unknownTextOn : null]}>잘 모르겠어요</Text>
          </TouchableOpacity>

          {aiInBase.map((p) => (
            <Text style={styles.reason}>✦ {p.name}: {p.reason}</Text>
          ))}

          <Text style={styles.selected}>
            {unknown ? `${base.label}으로 표현해요.` : pieces.length > 0 ? `선택: ${pieces.join(', ')}` : ''}
          </Text>
        </View>
      )}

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
  label: { fontSize: 12, color: COLORS.quiet },
  diary: { fontSize: 16, color: COLORS.ink, marginTop: 4 },
  title: { fontSize: 18, fontWeight: 'bold', color: COLORS.ink, marginTop: 18 },
  title2: { fontSize: 16, fontWeight: 'bold', color: COLORS.ink, marginTop: 18 },
  help: { fontSize: 13, color: COLORS.quiet, marginTop: 4 },
  aiHelp: { fontSize: 12, color: COLORS.star, marginTop: 4 },
  row: { flexDirection: 'row', marginTop: 6 },
  base: { flex: 1, margin: 3, padding: 8, borderRadius: 14, borderWidth: 2, alignItems: 'center' },
  baseIcon: { fontSize: 20 },
  baseText: { fontSize: 13, color: COLORS.ink, marginTop: 2 },
  badge: { fontSize: 10, color: COLORS.star, marginTop: 2 },
  onColor: { color: COLORS.onColor, fontWeight: 'bold' },
  piece: { flex: 1, margin: 3, padding: 10, borderRadius: 14, borderWidth: 1, borderColor: COLORS.line },
  pieceName: { fontSize: 15, fontWeight: 'bold', color: COLORS.ink },
  pieceMeaning: { fontSize: 11, color: COLORS.quiet, marginTop: 2 },
  unknown: { margin: 3, padding: 10, borderRadius: 14, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center' },
  unknownOn: { backgroundColor: COLORS.subTabOn, borderColor: COLORS.accent },
  unknownText: { fontSize: 14, color: COLORS.quiet },
  unknownTextOn: { color: COLORS.ink, fontWeight: 'bold' },
  reason: { fontSize: 12, color: COLORS.star, marginTop: 6 },
  selected: { fontSize: 13, color: COLORS.accent, marginTop: 8 },
  buttonRow: { flexDirection: 'row', marginTop: 20 },
  backButton: { flex: 1, height: 50, borderRadius: 14, borderWidth: 1, borderColor: COLORS.accent, justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  backText: { fontSize: 16, color: COLORS.accent, fontWeight: 'bold' },
  button: { flex: 2, height: 50, borderRadius: 14, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center', marginLeft: 6 },
  buttonText: { fontSize: 16, color: COLORS.onAccent, fontWeight: 'bold' },
})
