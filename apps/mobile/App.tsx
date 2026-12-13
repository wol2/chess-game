import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAudioPlayer } from "expo-audio";
import { StatusBar } from "expo-status-bar";
import {
  FILES, GLYPH, VALUES, cloneState, findLegalMove, gameStatus, initialState,
  legalMoves, applyMove, type GameState, type Move, type PieceType,
} from "@chess/engine";

// Plain RN styles (web + native). Board uses Unicode glyphs — no native SVG dependency.
const bgmSource = require("./assets/bgm.mp3");

export default function App() {
  const player = useAudioPlayer(bgmSource);
  const [state, setState] = useState<GameState>(() => initialState());
  const [selected, setSelected] = useState<number | null>(null);
  const [lastMove, setLastMove] = useState<{ from: number; to: number } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [started, setStarted] = useState(false);
  const [promoPending, setPromoPending] = useState<Move | null>(null);
  const [musicOn, setMusicOn] = useState(false);

  const status = useMemo(() => gameStatus(state), [state]);
  const selectedMoves: Move[] = selected === null ? [] : legalMoves(state, selected);
  const reachable = new Set(selectedMoves.map(m => m.to));
  const diff = state.cap.w.reduce((a, t) => a + VALUES[t], 0) - state.cap.b.reduce((a, t) => a + VALUES[t], 0);
  const turnName = state.turn === "w" ? "백" : "흑";
  const statusText = status.over
    ? status.winner ? `체크메이트! ${status.winner === "w" ? "백" : "흑"}이 승리했습니다.` : "무승부입니다."
    : `${turnName}의 차례입니다.${status.check ? " 체크!" : ""}`;

  function commit(m: Move) {
    const next = cloneState(state);
    const found = findLegalMove(next, m.from, m.to) ?? m;
    if (m.promoType) found.promoType = m.promoType;
    applyMove(next, found);
    setStarted(true); setState(next); setLastMove({ from: m.from, to: m.to });
    setSelected(null); setPromoPending(null);
  }
  function onSquare(i: number) {
    if (promoPending || status.over) return;
    if (selected === null) {
      if (legalMoves(state, i).length) setSelected(i);
      return;
    }
    const m = selectedMoves.find(x => x.to === i);
    if (m) { if (m.promo) setPromoPending(m); else commit(m); return; }
    if (i === selected) { setSelected(null); return; }
    setSelected(legalMoves(state, i).length ? i : null);
  }
  function newGame() {
    setState(initialState()); setSelected(null); setLastMove(null);
    setPromoPending(null); setStarted(false);
  }
  function toggleMusic() {
    player.loop = true;
    if (musicOn) player.pause(); else player.play(); // expo-audio has pause()
    setMusicOn(!musicOn);
  }

  const rows = [0, 1, 2, 3, 4, 5, 6, 7]; if (flipped) rows.reverse();
  const cols = [0, 1, 2, 3, 4, 5, 6, 7]; if (flipped) cols.reverse();

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <StatusBar style="light" />
      <Text style={styles.title}>♞ 체스</Text>
      <Text style={styles.status}>{statusText}</Text>
      <View style={styles.board}>
        {rows.map(r => (
          <View key={r} style={styles.row}>
            {cols.map(c => {
              const i = r * 8 + c;
              const p = state.b[i];
              const isLast = lastMove !== null && (i === lastMove.from || i === lastMove.to);
              const isSel = i === selected;
              const isCheck = status.check && i === status.kingSq;
              const canReach = reachable.has(i);
              return (
                <Pressable
                  key={c}
                  onPress={() => onSquare(i)}
                  style={[styles.sq, (r + c) % 2 === 0 ? styles.light : styles.dark,
                    isLast && styles.last, isSel && styles.selected, isCheck && styles.check]}
                >
                  {c === cols[0] && <Text style={styles.rank}>{8 - r}</Text>}
                  {r === rows[7] && <Text style={styles.file}>{FILES[c]}</Text>}
                  {p ? <Text style={[styles.piece, p.c === "w" ? styles.pieceW : styles.pieceB]}>{GLYPH[p.t]}</Text> : null}
                  {canReach && <View style={p ? styles.ring : styles.dot} />}
                </Pressable>
              );
            })}
          </View>
        ))}
        {promoPending && (
          <View style={styles.promo}>
            <Text style={styles.promoTitle}>승격할 기물을 선택하세요</Text>
            <View style={styles.promoRow}>
              {(["q", "r", "b", "n"] as PieceType[]).map(t => (
                <Pressable key={t} style={styles.promoBtn} onPress={() => commit({ ...promoPending, promoType: t })}>
                  <Text style={styles.promoGlyph}>{GLYPH[t]}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </View>
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>게임</Text>
        <View style={styles.turnRow}><Text style={styles.dim}>현재 차례</Text><Text style={styles.turn}>{status.over ? "종료" : turnName}</Text></View>
        <Text style={styles.cap}>백이 잡은 기물: {state.cap.w.length ? state.cap.w.map(t => GLYPH[t]).join(" ") : "-"}{diff > 0 ? ` +${diff}` : ""}</Text>
        <Text style={styles.cap}>흑이 잡은 기물: {state.cap.b.length ? state.cap.b.map(t => GLYPH[t]).join(" ") : "-"}{diff < 0 ? ` +${-diff}` : ""}</Text>
        <Pressable style={styles.btn} onPress={newGame}><Text style={styles.btnText}>새 게임</Text></Pressable>
        <Pressable style={[styles.btn, styles.ghost, started && styles.disabled]} disabled={started} onPress={() => { if (!started) setFlipped(!flipped); }}>
          <Text style={styles.btnText}>보드 뒤집기</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.ghost]} onPress={toggleMusic}>
          <Text style={styles.btnText}>{musicOn ? "🎵 배경음악 끄기" : "🎵 배경음악 켜기"}</Text>
        </Pressable>
        <Text style={styles.hint}>기물을 탭하면 이동 가능한 칸이 점/링으로 표시됩니다. 음악: Debussy — Clair de lune (Public domain).</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: "#0e1113", alignItems: "center", padding: 16, paddingTop: 32 },
  title: { color: "#eef1f4", fontSize: 28, fontWeight: "800", alignSelf: "flex-start" },
  status: { color: "#a9b4be", alignSelf: "flex-start", marginVertical: 6 },
  board: { width: "100%", maxWidth: 560, aspectRatio: 1, backgroundColor: "#241f1b", borderRadius: 14, padding: 8, position: "relative" },
  row: { flex: 1, flexDirection: "row" },
  sq: { flex: 1, alignItems: "center", justifyContent: "center", position: "relative" },
  light: { backgroundColor: "#eeeed2" }, dark: { backgroundColor: "#769656" },
  last: { backgroundColor: "#d9c65a" }, selected: { backgroundColor: "#ffd664" }, check: { backgroundColor: "#ff6b6b" },
  rank: { position: "absolute", top: 2, left: 3, fontSize: 10, fontWeight: "700", color: "#5a6b5a" },
  file: { position: "absolute", bottom: 2, right: 3, fontSize: 10, fontWeight: "700", color: "#5a6b5a" },
  piece: { fontSize: 34, lineHeight: 38 }, pieceW: { color: "#ffffff" }, pieceB: { color: "#141414" },
  dot: { position: "absolute", width: 14, height: 14, borderRadius: 7, backgroundColor: "rgba(20,40,20,.30)" },
  ring: { position: "absolute", width: "88%", height: "88%", borderRadius: 999, borderWidth: 3, borderColor: "rgba(20,40,20,.45)" },
  promo: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(8,10,12,.72)", alignItems: "center", justifyContent: "center", borderRadius: 14 },
  promoTitle: { color: "#fff", fontWeight: "700", marginBottom: 12 },
  promoRow: { flexDirection: "row", gap: 10 }, promoBtn: { width: 60, height: 60, borderRadius: 12, backgroundColor: "rgba(255,255,255,.14)", alignItems: "center", justifyContent: "center" },
  promoGlyph: { fontSize: 36, color: "#fff" },
  panel: { width: "100%", maxWidth: 560, marginTop: 16, backgroundColor: "rgba(255,255,255,.07)", borderColor: "rgba(255,255,255,.12)", borderWidth: 1, borderRadius: 16, padding: 16 },
  panelTitle: { color: "#eef1f4", fontSize: 18, fontWeight: "800", marginBottom: 10 },
  turnRow: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "rgba(0,0,0,.25)", borderRadius: 10, padding: 10, marginBottom: 10 },
  dim: { color: "#a9b4be" }, turn: { color: "#fff", fontWeight: "800" },
  cap: { color: "#dfe6ec", fontSize: 15, marginBottom: 4 },
  btn: { minHeight: 48, borderRadius: 999, backgroundColor: "#769656", alignItems: "center", justifyContent: "center", marginTop: 10, paddingHorizontal: 16 },
  ghost: { backgroundColor: "rgba(255,255,255,.12)" }, disabled: { opacity: 0.4 },
  btnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  hint: { color: "#a9b4be", fontSize: 12, lineHeight: 17, marginTop: 12 },
});
