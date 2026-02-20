const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function getPath(collection) {
  ensureDir(DATA_DIR);
  return path.join(DATA_DIR, `${collection}.json`);
}

function read(collection) {
  const filePath = getPath(collection);
  if (!fs.existsSync(filePath)) return [];
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function write(collection, data) {
  fs.writeFileSync(getPath(collection), JSON.stringify(data, null, 2), 'utf8');
}

function find(collection, predicate) {
  const arr = read(collection);
  return typeof predicate === 'function' ? arr.filter(predicate) : arr;
}

function findOne(collection, predicate) {
  const arr = read(collection);
  return arr.find(predicate) || null;
}

function insert(collection, doc) {
  const arr = read(collection);
  const id = String(Date.now() + Math.random().toString(36).slice(2, 9));
  const newDoc = { _id: id, ...doc, createdAt: new Date().toISOString() };
  arr.push(newDoc);
  write(collection, arr);
  return newDoc;
}

function update(collection, id, updates) {
  const arr = read(collection);
  const idx = arr.findIndex((d) => d._id === id);
  if (idx === -1) return null;
  arr[idx] = { ...arr[idx], ...updates, updatedAt: new Date().toISOString() };
  write(collection, arr);
  return arr[idx];
}

function remove(collection, id) {
  const arr = read(collection).filter((d) => d._id !== id);
  write(collection, arr);
  return true;
}

module.exports = { read, write, find, findOne, insert, update, remove, getPath, ensureDir, DATA_DIR };
