require('dotenv').config();

module.exports = {
  port: process.env.PORT || 4000,
  jwtSecret: process.env.JWT_SECRET || 'gamify-hackathon-secret',
  useJsonStorage: process.env.USE_JSON_STORAGE === 'true',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/gamify-learning',
};
