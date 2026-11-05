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

// Rounds to 3 decimal places, the way the class notes do.
function round3(number) {
  return number.toFixed(3);
}

// Writes the fraction (top / bottom) as KaTeX math, already reduced.
// "symbol" is optional math that goes after the top number.
// Example: fractionTex(15, 180, "\\pi") gives the code for pi/12.
function fractionTex(top, bottom, symbol) {
  symbol = symbol || "";
  var factor = gcd(top, bottom);
  top = top / factor;
  bottom = bottom / factor;

  var numerator = (top === 1 && symbol !== "") ? symbol : top + symbol;
  if (bottom === 1) {
    return numerator;
  }
  return "\\frac{" + numerator + "}{" + bottom + "}";
}

// Same as fractionTex, for a fraction of pi.
function piFractionTex(top, bottom) {
  return fractionTex(top, bottom, "\\pi");
}

// Writes where a topic came from, in words.
// Example: "Source: your notes (AP Precalc Notes, p. 2-3)"
function sourceText(topic) {
  if (topic.source === "AP") {
    return "Source: AP Precalculus framework";
  }

  var files = topic.notes.map(function (note) {
    var name = note.file.replace(/^.*\//, "").replace(/\.pdf$/i, "");
    return name + ", p. " + note.pages;
  });
  var start = topic.source === "both" ? "Source: your notes and the AP framework" : "Source: your notes";
  return start + " (" + files.join("; ") + ")";
}
