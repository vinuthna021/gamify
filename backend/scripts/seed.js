require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '../data');
const GAMES_DIR = path.join(DATA_DIR, 'games');

function readJson(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}
function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

async function seed() {
  const usersPath = path.join(DATA_DIR, 'users.json');
  const defsPath = path.join(DATA_DIR, 'gameDefinitions.json');
  let users = readJson(usersPath);
  let defs = readJson(defsPath);

  const existingEmails = new Set(users.map((u) => u.email));
  const adminPassword = await bcrypt.hash('admin123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);
  const newUsers = [
    { email: 'admin@demo.com', password: adminPassword, name: 'Admin Demo', role: 'admin', xp: 0, level: 1, streak: 0, skills: [], badges: [], _id: 'admin-1', createdAt: new Date().toISOString() },
    { email: 'student@demo.com', password: studentPassword, name: 'Student Demo', role: 'student', xp: 0, level: 1, streak: 0, skills: [], badges: [], _id: 'student-1', createdAt: new Date().toISOString() },
  ];
  newUsers.forEach((u) => {
    if (!existingEmails.has(u.email)) {
      users.push(u);
      existingEmails.add(u.email);
    }
  });
  writeJson(usersPath, users);

  const existingGameIds = new Set(defs.map((g) => g.gameId));
  if (fs.existsSync(GAMES_DIR)) {
    const files = fs.readdirSync(GAMES_DIR).filter((f) => f.endsWith('.json'));
    files.forEach((f) => {
      try {
        const g = JSON.parse(fs.readFileSync(path.join(GAMES_DIR, f), 'utf8'));
        if (g.gameId && !existingGameIds.has(g.gameId)) {
          defs.push({
            _id: g.gameId + '-' + Date.now(),
            gameId: g.gameId,
            title: g.title,
            description: g.description || '',
            gameType: g.gameType || 'quiz',
            difficulty: g.difficulty || 'medium',
            skillTags: g.skillTags || [],
            timeLimitSeconds: g.timeLimitSeconds || null,
            maxScore: g.maxScore ?? 100,
            content: g.content || g,
            active: g.active !== false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          existingGameIds.add(g.gameId);
        }
      } catch (_) {}
    });
  }
  writeJson(defsPath, defs);

  console.log('Seed done. Users:', users.length, 'Game definitions:', defs.length);
  console.log('Demo login: admin@demo.com / admin123, student@demo.com / student123');
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
