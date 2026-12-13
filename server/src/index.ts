import cors from "cors";
import express, { type Request, type Response } from "express";
import { applyLan, gameStatus, initialState, legalMoves, sqName, type GameState } from "../../src/engine";

const app = express();
app.use(cors());
app.use(express.json());

interface Room { id: string; state: GameState; moves: string[]; createdAt: number }
const rooms = new Map<string, Room>();
let seq = 0;
const now = () => Date.now();
app.get("/health", (_req: Request, res: Response) => res.json({ ok: true, rooms: rooms.size }));
app.post("/rooms", (_req: Request, res: Response) => {
  const room: Room = { id: `r${++seq}`, state: initialState(), moves: [], createdAt: now() };
  rooms.set(room.id, room);
  res.status(201).json({ id: room.id, turn: room.state.turn, board: room.state.b, moves: [], status: gameStatus(room.state), captured: room.state.cap });
});
app.get("/rooms/:id", (req: Request, res: Response) => {
  const room = rooms.get(req.params.id);
  if (!room) return res.status(404).json({ error: "room not found" });
  const st = gameStatus(room.state);
  const hints: Record<string, string[]> = {};
  if (!st.over) room.state.b.forEach((p, i) => { if (p && p.c === room.state.turn) { const ms = legalMoves(room.state, i); if (ms.length) hints[sqName(i)] = ms.map(m => sqName(m.to)); } });
  return res.json({ id: room.id, turn: room.state.turn, board: room.state.b, moves: room.moves, status: st, captured: room.state.cap, hints });
});
app.post("/rooms/:id/moves", (req: Request, res: Response) => {
  const room = rooms.get(req.params.id);
  if (!room) return res.status(404).json({ error: "room not found" });
  if (gameStatus(room.state).over) return res.status(400).json({ error: "game over" });
  const lan = String(req.body?.lan ?? "");
  const promo = req.body?.promoType;
  if (promo && !["q", "r", "b", "n"].includes(promo)) return res.status(400).json({ error: "bad promoType" });
  if (!applyLan(room.state, lan, promo)) return res.status(400).json({ error: "illegal move" });
  room.moves.push(lan);
  const st = gameStatus(room.state);
  return res.json({ id: room.id, turn: room.state.turn, board: room.state.b, moves: room.moves, status: st, captured: room.state.cap });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`chess server http://localhost:${port}`));
