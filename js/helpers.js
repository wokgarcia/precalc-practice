// helpers.js
// Small math tools that every topic file can use.
// This file has to load first, because topic files add themselves to TOPICS.

var TOPICS = {};

// A random whole number from min to max, including both ends.
function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

// A random item from a list.
function pickRandom(list) {
  return list[randomInt(0, list.length - 1)];
}

// Greatest common factor, used to reduce fractions.
function gcd(a, b) {
  while (b !== 0) {
    var remainder = a % b;
    a = b;
    b = remainder;
  }
  return Math.abs(a);
}

// Writes (top / bottom) times pi as KaTeX math, already reduced.
// Example: piFractionTex(15, 180) gives the code for pi/12.
function piFractionTex(top, bottom) {
  var factor = gcd(top, bottom);
  top = top / factor;
  bottom = bottom / factor;

  var numerator = top === 1 ? "\\pi" : top + "\\pi";
  if (bottom === 1) {
    return numerator;
  }
  return "\\frac{" + numerator + "}{" + bottom + "}";
}
