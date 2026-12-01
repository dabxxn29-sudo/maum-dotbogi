import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { EMOTIONS, decideEmotion, findEmotionByPiece, findRecordDyad, UNKNOWN, LEVELS, CAUSES } from './emotions'
import { KINDS } from './pieceAi'
import WheelBar from './WheelBar'
import { SoloOrb, MixOrb } from './Orb'
import { toKoreanDate, COLORS } from './common'

// 감정 카드
// 앞면: 복합 감정이 있으면 두 렌즈가 겹친 모양, 없으면 렌즈 하나
// 뒷면: 오늘 마음에 건네는 AI의 작은 추천 (카드를 누르면 뒤집힌다)
export default function WeatherCard({ record, commentLoading }) {
  const [back, setBack] = useState(false)

  // 사용자가 고른 '가장 가까운 감정'을 카드의 대표 감정으로
  const emotion = EMOTIONS.filter((e) => e.id == record.baseId)[0] || decideEmotion(record.pieces) || UNKNOWN
  const cause = CAUSES.filter((c) => c.id == record.causeId)[0]
  const mix = findRecordDyad(record)

  // 감정바퀴 띠에서 켤 칸
  const litIds = record.baseId ? [record.baseId] : []
  for (const name of record.pieces) {
    const e = findEmotionByPiece(name)
    if (!litIds.includes(e.id)) litIds.push(e.id)
  }
  for (const id of record.withIds || []) {
    if (!litIds.includes(id)) litIds.push(id) // 함께 느낀 감정도 켜기
  }

  // 마음의 세기: ●●●○○ 꽤
  const levelInfo = LEVELS.filter((l) => l.n == record.level)[0]
  let dots = ''
  for (let i = 1; i <= 5; i++) dots += i <= record.level ? '●' : '○'

  // 복합 감정이면 바깥 테두리와 안쪽 테두리를 두 감정 색으로
  const outerColor = mix ? mix.first.color : emotion.color
  const innerColor = mix ? mix.second.color : COLORS.card

  return (
    <TouchableOpacity style={[styles.card, { borderColor: outerColor }]} onPress={() => setBack(!back)}>
      <View style={[styles.inner, { borderColor: innerColor }]}>
        {/* ── 앞면 ── */}
        {!back && (
          <View style={styles.face}>
            <Text style={styles.date}>{toKoreanDate(record.date)}</Text>

            {mix ? (
              <View style={styles.face}>
                {/* 두 구슬이 이어지며 맞닿은 곳이 빛나는 모양: 두 감정이 섞인 날 */}
                <MixOrb first={mix.first} second={mix.second} />
                <Text style={styles.mixLabel}>✦ 오늘의 복합 감정 ✦</Text>
                <Text style={styles.mixName}>{mix.dyad.name}</Text>
                <Text style={styles.formula}>
                  <Text style={{ color: mix.first.color }}>{mix.first.label}</Text>
                  {'  +  '}
                  <Text style={{ color: mix.second.color }}>{mix.second.label}</Text>
                </Text>
              </View>
            ) : (
              <View style={styles.face}>
                {/* 빛나는 구슬 하나: 한 감정이 또렷한 날 */}
                <SoloOrb emotion={emotion} />
                <Text style={[styles.weather, { color: emotion.color }]}>오늘의 감정 · {emotion.id ? emotion.label : emotion.weather}</Text>
              </View>
            )}

            <View style={styles.wheel}>
              <WheelBar litIds={litIds} />
            </View>
            {levelInfo && <Text style={styles.level}>세기 {dots} {levelInfo.word}</Text>}

            <View style={styles.pieceRow}>
              {record.pieces.length == 0 && <Text style={[styles.piece, styles.unknownPiece]}>세부 감정은 아직 들여다보는 중</Text>}
              {record.pieces.map((name) => (
                <Text style={[styles.piece, { backgroundColor: findEmotionByPiece(name).color }]}>{name}</Text>
              ))}
            </View>

            {/* 뭉뚱그린 처음 표현 → 숨은 감정 */}
            <View style={styles.infoBox}>
              <Text style={styles.info}><Text style={styles.infoLabel}>처음 표현  </Text>"{record.diary}"</Text>
              {cause && <Text style={styles.info}><Text style={styles.infoLabel}>이유  </Text>{cause.label}</Text>}
            </View>

            <View style={styles.hintPill}>
              <Text style={styles.hint}>카드를 눌러 오늘의 작은 추천 보기</Text>
            </View>
          </View>
        )}

        {/* ── 뒷면: 오늘 마음에 건네는 작은 추천 ── */}
        {back && (
          <View style={styles.face}>
            {mix && <Text style={styles.backMix}>✦ {mix.dyad.name} · {mix.dyad.meaning}</Text>}
            {commentLoading && <Text style={styles.reason}>오늘의 추천을 고르고 있어요...</Text>}
            {!commentLoading && record.comment == null && (
              <Text style={styles.reason}>추천을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</Text>
            )}
            {!commentLoading && record.comment != null && (
              <View style={styles.face}>
                <Text style={styles.backTitle}>
                  {KINDS[record.comment.kind] || '🌤'} 오늘의 작은 추천{record.comment.kind != '' ? ` · ${record.comment.kind}` : ''}
                </Text>
                {record.comment.item != '' && <Text style={styles.menu}>{record.comment.item}</Text>}
                {record.comment.reason != '' && <Text style={styles.reason}>{record.comment.reason}</Text>}
                {record.comment.line != '' && <Text style={styles.line}>“{record.comment.line}”</Text>}
              </View>
            )}
            <View style={styles.hintPill}>
              <Text style={styles.hint}>다시 누르면 앞면으로 돌아가요</Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, padding: 6, height: 520, backgroundColor: COLORS.card, borderWidth: 3 },
  inner: { flex: 1, borderRadius: 18, borderWidth: 2, padding: 16 },
  face: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  date: { fontSize: 13, color: COLORS.quiet, textAlign: 'center' },

  weather: { fontSize: 18, fontWeight: 'bold', marginTop: 6, textAlign: 'center' },

  mixLabel: { fontSize: 12, color: COLORS.star, marginTop: 6, textAlign: 'center' },
  mixName: { fontSize: 32, fontWeight: 'bold', color: COLORS.ink, marginTop: 2, textAlign: 'center' },
  formula: { fontSize: 14, color: COLORS.quiet, marginTop: 4, textAlign: 'center' },

  level: { fontSize: 12, color: COLORS.quiet, marginTop: 6, textAlign: 'center' },
  wheel: { marginTop: 14 },
  pieceRow: { flexDirection: 'row', marginTop: 12 },
  piece: { margin: 4, padding: 7, borderRadius: 14, fontSize: 13, color: COLORS.onColor, backgroundColor: COLORS.paper },
  unknownPiece: { color: COLORS.ink },

  infoBox: { marginTop: 10, padding: 10, borderRadius: 12, backgroundColor: COLORS.paper },
  info: { fontSize: 13, color: COLORS.ink, marginTop: 2 },
  infoLabel: { color: COLORS.quiet },
  hintPill: { backgroundColor: COLORS.subTabOn, borderRadius: 8, padding: 6, marginTop: 14 },
  hint: { fontSize: 12, color: COLORS.accent, textAlign: 'center' },
  backMix: { fontSize: 13, color: COLORS.star, textAlign: 'center' },
  backTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.ink, marginTop: 10, textAlign: 'center' },
  menu: { fontSize: 26, fontWeight: 'bold', color: COLORS.ink, marginTop: 16, textAlign: 'center' },
  reason: { fontSize: 15, color: COLORS.ink, marginTop: 10, textAlign: 'center' },
  line: { fontSize: 15, color: COLORS.ink, marginTop: 14, textAlign: 'center' },
})
