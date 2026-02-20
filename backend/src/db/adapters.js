const config = require('../config');
const jsonStorage = require('./jsonStorage');

const COLLECTIONS = ['users', 'gameSessions', 'gameDefinitions'];

function getAdapter(collection) {
  if (config.useJsonStorage) {
    return {
      find: (predicate) => jsonStorage.find(collection, predicate),
      findOne: (predicate) => jsonStorage.findOne(collection, predicate),
      insert: (doc) => jsonStorage.insert(collection, doc),
      update: (id, updates) => jsonStorage.update(collection, id, updates),
      remove: (id) => jsonStorage.remove(collection, id),
      read: () => jsonStorage.read(collection),
      write: (data) => jsonStorage.write(collection, data),
    };
  }
  return null;
}

module.exports = { getAdapter, COLLECTIONS };
