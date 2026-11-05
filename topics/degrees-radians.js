// degrees-radians.js
// Topic: converting between degrees and radians.
// Method from class notes (section 4.1):
//   degrees to radians: multiply by pi/180
//   radians to degrees: multiply by 180/pi
//   give the exact answer, then the approximate answer to 3 decimal places
//
// The (function () { ... })() wrapper keeps these function names private,
// so two topic files can't accidentally overwrite each other's functions.

(function () {
  // Bottom numbers that always give a clean degree answer.
  var RADIAN_DENOMINATORS = [2, 3, 4, 5, 6, 8, 9, 10, 12];

  function degreesToRadians() {
    var degrees = 15 * randomInt(1, 23); // 15, 30, 45 ... 345
    var exact = piFractionTex(degrees, 180);
    var approximate = (degrees * Math.PI / 180).toFixed(3);

    return {
      instruction: "Convert to radians. Give the exact and approximate answers.",
      questionTex: degrees + "^\\circ",
      steps: [
        {
          text: "Degrees to radians: multiply by π/180.",
          tex: degrees + "^\\circ \\cdot \\frac{\\pi}{180^\\circ}"
        },
        {
          text: "Multiply across.",
          tex: "= \\frac{" + degrees + "\\pi}{180}"
        },
        {
          text: "Reduce the fraction. This is the exact answer.",
          tex: "= " + exact
        },
        {
          text: "Use a calculator for the approximate answer.",
          tex: "\\approx " + approximate
        }
      ],
      answerTex: exact + " \\approx " + approximate
    };
  }

  function radiansToDegrees() {
    var bottom = pickRandom(RADIAN_DENOMINATORS);

    // Pick a top number that makes a reduced fraction between 0 and 2 pi.
    var top = randomInt(1, 2 * bottom - 1);
    while (gcd(top, bottom) !== 1) {
      top = randomInt(1, 2 * bottom - 1);
    }

    var degrees = top * 180 / bottom; // always ends in .0 or .5
    var cancelledTop = top === 1 ? "\\cancel{\\pi}" : top + "\\cancel{\\pi}";

    return {
      instruction: "Convert to degrees.",
      questionTex: piFractionTex(top, bottom),
      steps: [
        {
          text: "Radians to degrees: multiply by 180/π.",
          tex: piFractionTex(top, bottom) + " \\cdot \\frac{180^\\circ}{\\pi}"
        },
        {
          text: "The π's cancel.",
          tex: "= \\frac{" + cancelledTop + "}{" + bottom + "} \\cdot \\frac{180^\\circ}{\\cancel{\\pi}}"
        },
        {
          text: "Multiply across.",
          tex: "= \\frac{" + (top * 180) + "^\\circ}{" + bottom + "}"
        },
        {
          text: "Divide. This is the exact answer.",
          tex: "= " + degrees + "^\\circ"
        }
      ],
      answerTex: degrees + "^\\circ"
    };
  }

  TOPICS["degrees-radians"] = {
    title: "Degrees ↔ Radians",
    source: "notes",
    notesFile: "AP Precalc Notes.pdf",
    notesPages: "2",
    generate: function () {
      if (Math.random() < 0.5) {
        return degreesToRadians();
      }
      return radiansToDegrees();
    }
  };
})();
