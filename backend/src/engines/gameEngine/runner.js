const { loadFromDb } = require('./loader');

function validateAnswer(question, userAnswer) {
  const correct = question.correctAnswer ?? question.correct;
  if (Array.isArray(correct)) {
    const normalized = (a) => (Array.isArray(a) ? a.sort().join(',') : String(a));
    return normalized(userAnswer) === normalized(correct);
  }
  return String(userAnswer).trim().toLowerCase() === String(correct).trim().toLowerCase();
}

function scoreQuiz(content, answers, timeSpentSeconds, timeLimitSeconds) {
  let correct = 0;
  const questions = content.questions || [];
  questions.forEach((q, i) => {
    const userAns = answers[i];
    if (validateAnswer(q, userAns)) correct++;
  });
  const total = questions.length;
  const accuracy = total ? (correct / total) * 100 : 0;
  const maxScore = content.maxScore ?? 100;
  const rawScore = total ? (correct / total) * maxScore : 0;
  const timeBonus = timeLimitSeconds && timeSpentSeconds <= timeLimitSeconds ? 5 : 0;
  const score = Math.min(maxScore, Math.round(rawScore + timeBonus));
  return { score, maxScore, accuracy, correct, total };
}

function scoreCoding(content, result) {
  const passed = result?.passed ?? result?.correct ?? false;
  const maxScore = content.maxScore ?? 100;
  const score = passed ? maxScore : Math.min(maxScore, (result?.partialScore ?? 0));
  const accuracy = passed ? 100 : (result?.partialScore ?? 0);
  return { score, maxScore: content.maxScore ?? 100, accuracy };
}

function scoreSimulation(content, answers, timeSpentSeconds) {
  const steps = content.steps || [];
  let correct = 0;
  steps.forEach((step, i) => {
    const userChoice = answers[i];
    const right = step.correctChoice === userChoice || step.correctAnswer === userChoice;
    if (right) correct++;
  });
  const total = steps.length;
  const accuracy = total ? (correct / total) * 100 : 0;
  const maxScore = content.maxScore ?? 100;
  const score = total ? Math.round((correct / total) * maxScore) : 0;
  return { score, maxScore, accuracy, correct, total };
}

async function runGame(gameId, gameType, payload, timeSpentSeconds) {
  const game = await loadFromDb(gameId);
  if (!game) return { error: 'Game not found' };

  const content = game.content || game;
  const timeLimit = game.timeLimitSeconds ?? content.timeLimitSeconds;

  let result;
  if (gameType === 'quiz') {
    result = scoreQuiz(content, payload.answers || [], timeSpentSeconds, timeLimit);
  } else if (gameType === 'coding') {
    result = scoreCoding(content, payload);
  } else if (gameType === 'simulation') {
    result = scoreSimulation(content, payload.answers || [], timeSpentSeconds);
  } else {
    return { error: 'Unknown game type' };
  }

  return {
    gameId,
    gameType,
    ...result,
    timeSpentSeconds: timeSpentSeconds || 0,
    timeLimitSeconds: timeLimit,
  };
}

module.exports = { runGame, scoreQuiz, scoreCoding, scoreSimulation, validateAnswer };
