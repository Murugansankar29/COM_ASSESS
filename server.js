import express from 'express';
import http from 'http';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';

const PORT = process.env.PORT || 8080;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Serve static built client when available (for production)
const distPath = path.join(__dirname, 'dist');
if (process.env.NODE_ENV === 'production' || true) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    // let API or WS routes handle their endpoints
    if (req.path.startsWith('/api') || req.path === '/health') return next();
    res.sendFile(path.join(distPath, 'index.html'), (err) => { if (err) next(); });
  });
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const QUESTIONS = [
  'Introduce yourself in one minute.',
  'Describe a challenging project you worked on.',
  'Explain a technical concept to a non-technical audience.',
  'Talk about a time you resolved a team conflict.',
  'What motivates you as an engineer?'
];

function safeSend(ws, obj) {
  try { ws.send(JSON.stringify(obj)); } catch {}
}

function evaluate(text) {
  const score = +(Math.random() * 10).toFixed(1);
  const feedback =
    score > 8 ? 'Excellent clarity and pacing.'
    : score > 6 ? 'Good pronunciation. Slightly improve pacing.'
    : score > 4 ? 'Understandable, but work on articulation.'
    : 'Try again, speak a bit more clearly and steadily.';
  return { score, feedback };
}

wss.on('connection', (ws) => {
  console.log('[WS] Client connected');

  safeSend(ws, { type: 'welcome', text: 'Connected to Communication Round WS' });
  safeSend(ws, { type: 'question', text: QUESTIONS[0], index: 0 });

  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (data) => {
    let msg;
    try { msg = JSON.parse(String(data)); } catch { return; }

    if (msg.type === 'asr' && typeof msg.text === 'string') {
      const { mode, text, questionIndex = 0 } = msg;

      if (mode === 'partial') {
        if (text.trim().length > 0) {
          safeSend(ws, { type: 'feedback', text: 'Heard you...', score: null, partial: true });
        }
        return;
      }

      if (mode === 'final') {
        const { score, feedback } = evaluate(text);
        safeSend(ws, { type: 'feedback', text: feedback, score, partial: false });
        const nextIndex = questionIndex + 1;
        if (nextIndex < QUESTIONS.length) {
          safeSend(ws, { type: 'question', text: QUESTIONS[nextIndex], index: nextIndex });
        } else {
          safeSend(ws, { type: 'complete', text: 'Communication round finished. Great job!' });
        }
      }
    }
  });

  ws.on('close', () => { console.log('[WS] Client disconnected'); });
  ws.on('error', (err) => { console.error('[WS] Error:', err); });
});

const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

wss.on('close', () => { clearInterval(interval); });

server.listen(PORT, () => {
  console.log(`HTTP + WS server running on http://localhost:${PORT}`);
});
