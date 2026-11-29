import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import WeatherCard from './WeatherCard'
import { EMOTIONS, LEVELS, findRecordDyad } from './emotions'
import { toKoreanDate, COLORS } from './common'

const PAGE_SIZE = 4 // 한 번에 보여 줄 카드 수

// 나의 기록: 감정 카드 목록 (감정별 보기), 누르면 카드 상세, 삭제
export default function RecordsList({ records, commentLoadingId, onDelete, onGoExpress }) {
  const [filterId, setFilterId] = useState('all')
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const open = records.filter((r) => r.id == openId)[0]

  // ── 상세: 감정 카드 ──
  if (open) {
    const closeDetail = () => {
      setOpenId(null)
      setConfirmDelete(false)
    }
    const pressDelete = () => {
      if (!confirmDelete) {
        setConfirmDelete(true) // 한 번 더 누르면 삭제
        return
      }
      onDelete(open.id)
      closeDetail()
    }
    return (
      <View>
        <WeatherCard record={open} commentLoading={commentLoadingId == open.id} />
        <View style={styles.detailRow}>
          <TouchableOpacity style={styles.outlineButton} onPress={closeDetail}>
            <Text style={styles.outlineText}>← 목록으로</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={pressDelete}>
            <Text style={styles.delete}>🗑 {confirmDelete ? '한 번 더 누르면 삭제' : '삭제'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  // ── 목록 ──
  const filtered = records.filter((r) => filterId == 'all' || r.baseId == filterId)
  const sorted = [...filtered].sort((a, b) => (a.date == b.date ? b.id - a.id : a.date < b.date ? 1 : -1)) // 최신순
  const lastPage = Math.max(0, Math.ceil(sorted.length / PAGE_SIZE) - 1)
  const nowPage = Math.min(page, lastPage)
  const shown = sorted.slice(nowPage * PAGE_SIZE, nowPage * PAGE_SIZE + PAGE_SIZE)

  return (
    <View style={styles.card}>
      <Text style={styles.title}>나의 감정 카드 {records.length}장</Text>

      {/* 감정별 보기 */}
      {[[{ id: 'all', icon: '', label: '전체' }, ...EMOTIONS.slice(0, 4)], EMOTIONS.slice(4, 8)].map((row) => (
        <View style={styles.filterRow}>
          {row.map((e) => (
            <TouchableOpacity
              style={[styles.filter, filterId == e.id ? styles.filterOn : null]}
              onPress={() => { setFilterId(e.id); setPage(0) }}
            >
              <Text style={[styles.filterText, filterId == e.id ? styles.filterTextOn : null]}>{e.icon} {e.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {records.length == 0 && (
        <TouchableOpacity onPress={onGoExpress}>
          <Text style={styles.empty}>아직 기록이 없어요. 마음 들여다보러 가기 →</Text>
        </TouchableOpacity>
      )}
      {records.length > 0 && filtered.length == 0 && <Text style={styles.empty}>이 감정의 카드는 아직 없어요.</Text>}

      {shown.map((r) => {
        const base = EMOTIONS.filter((e) => e.id == r.baseId)[0]
        const mix = findRecordDyad(r)
        const levelWord = LEVELS.filter((l) => l.n == r.level)[0].word
        return (
          <TouchableOpacity style={[styles.item, { backgroundColor: base.color }]} onPress={() => setOpenId(r.id)}>
            <Text style={styles.itemIcon}>{base.icon}</Text>
            <View style={styles.itemBody}>
              <Text style={styles.itemDate}>
                {toKoreanDate(r.date)} · {mix ? `✦ ${mix.dyad.name}` : base.label} · 세기 {r.level} {levelWord}
              </Text>
              <Text style={styles.itemPieces}>{r.pieces.length > 0 ? r.pieces.join(', ') : base.label}</Text>
              <Text style={styles.itemBefore}>"{r.diary}"</Text>
            </View>
          </TouchableOpacity>
        )
      })}

      {lastPage > 0 && (
        <View style={styles.pager}>
          <TouchableOpacity onPress={() => setPage(Math.max(0, nowPage - 1))}>
            <Text style={[styles.link, nowPage == 0 ? styles.disabled : null]}>‹ 이전</Text>
          </TouchableOpacity>
          <Text style={styles.pageText}>{nowPage + 1} / {lastPage + 1}</Text>
          <TouchableOpacity onPress={() => setPage(Math.min(lastPage, nowPage + 1))}>
            <Text style={[styles.link, nowPage == lastPage ? styles.disabled : null]}>다음 ›</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.note}>※ 기록은 앱 안(useState)에만 저장돼서, 새로고침하면 시연용 예시 기록으로 돌아가요.</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, borderRadius: 20, padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', color: COLORS.ink },
  filterRow: { flexDirection: 'row', marginTop: 6 },
  filter: { flex: 1, margin: 2, padding: 6, borderRadius: 10, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center' },
  filterOn: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  filterText: { fontSize: 12, color: COLORS.ink },
  filterTextOn: { color: COLORS.onAccent, fontWeight: 'bold' },
  empty: { fontSize: 14, color: COLORS.quiet, marginTop: 16 },
  item: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 14, marginTop: 10 },
  itemIcon: { fontSize: 28, marginRight: 12 },
  itemBody: { flex: 1 },
  itemDate: { fontSize: 12, color: COLORS.onColor },
  itemPieces: { fontSize: 16, fontWeight: 'bold', color: COLORS.onColor, marginTop: 2 },
  itemBefore: { fontSize: 12, color: COLORS.onColor, marginTop: 2 },
  pager: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  pageText: { fontSize: 13, color: COLORS.quiet },
  link: { fontSize: 14, color: COLORS.accent },
  disabled: { color: '#4A5383' },
  note: { fontSize: 11, color: COLORS.quiet, marginTop: 14 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  outlineButton: { height: 46, paddingLeft: 20, paddingRight: 20, borderRadius: 23, borderWidth: 1.5, borderColor: COLORS.accent, justifyContent: 'center' },
  outlineText: { fontSize: 15, color: COLORS.accent, fontWeight: 'bold' },
  delete: { fontSize: 14, color: COLORS.danger },
})
