// scores.js
// Keeps track of how you're doing on each topic.
//
// Scores are saved in the browser with localStorage, so they stay on this
// device and in this browser. They look like this:
//   { "degrees-radians": { "easy": { "right": 3, "total": 4 } } }
//
// Scores are saved by difficulty, then added up to give each topic's total.

var SCORES_KEY = "precalc-practice-scores";

// True for { ... } style data. Used to spot damaged saved scores.
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// Reads saved scores. Starts fresh if there are none or they can't be read.
function loadScores() {
  try {
    var saved = JSON.parse(localStorage.getItem(SCORES_KEY));
    if (isObject(saved)) {
      return saved;
    }
  } catch (error) {
    console.warn("Could not read saved scores: " + error.message);
  }
  return {};
}

// Saves scores. Returns false if this browser won't allow it.
function saveScores(scores) {
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
    return true;
  } catch (error) {
    return false;
  }
}

// Adds one result to the scores. Anything damaged starts over at zero.
function recordResult(scores, topicId, level, gotIt) {
  if (!isObject(scores[topicId])) {
    scores[topicId] = {};
  }
  if (!isObject(scores[topicId][level])) {
    scores[topicId][level] = {};
  }

  var result = scores[topicId][level];
  result.right = (Number(result.right) || 0) + (gotIt ? 1 : 0);
  result.total = (Number(result.total) || 0) + 1;
}

// Adds up a topic's results across all difficulties.
function topicTotals(scores, topicId) {
  var totals = { right: 0, total: 0 };
  var levels = scores[topicId];

  if (!isObject(levels)) {
    return totals;
  }
  Object.keys(levels).forEach(function (level) {
    var result = levels[level] || {};
    totals.right = totals.right + (Number(result.right) || 0);
    totals.total = totals.total + (Number(result.total) || 0);
  });
  return totals;
}

// The percent right, or null if the topic hasn't been tried yet.
function percentRight(totals) {
  if (totals.total === 0) {
    return null;
  }
  return Math.round(100 * totals.right / totals.total);
}

// Sorts topics so the ones that need the most practice come first.
// Topics that haven't been tried yet go last.
function topicsToPractice(scores, topics) {
  function score(topic) {
    var percent = percentRight(topicTotals(scores, topic.id));
    return percent === null ? 101 : percent;
  }
  return topics.slice().sort(function (a, b) {
    return score(a) - score(b);
  });
}
