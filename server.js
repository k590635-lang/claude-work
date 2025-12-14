const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const MEMOS_FILE = path.join(__dirname, 'memos.json');

// JSONボディをパースするミドルウェア
app.use(express.json());

// メモファイルを読み込む関数
function readMemos() {
  try {
    const data = fs.readFileSync(MEMOS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // ファイルが存在しない、またはJSONが壊れている場合は空配列を返す
    return [];
  }
}

// メモファイルに書き込む関数
function writeMemos(memos) {
  fs.writeFileSync(MEMOS_FILE, JSON.stringify(memos, null, 2), 'utf-8');
}

// GET /memo - メモ一覧を取得
app.get('/memo', (req, res) => {
  const memos = readMemos();
  res.json(memos);
});

// POST /memo - 新しいメモを追加
app.post('/memo', (req, res) => {
  const { text } = req.body;

  // textが空の場合は400エラーを返す
  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'text is required' });
  }

  const memos = readMemos();

  // 新しいIDを生成（既存の最大ID + 1）
  const newId = memos.length > 0
    ? Math.max(...memos.map(m => m.id)) + 1
    : 1;

  // 新しいメモを作成
  const newMemo = {
    id: newId,
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  // メモを追加して保存
  memos.push(newMemo);
  writeMemos(memos);

  res.status(201).json(newMemo);
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`メモAPIサーバーがポート${PORT}で起動しました`);
  console.log(`http://localhost:${PORT}`);
});
