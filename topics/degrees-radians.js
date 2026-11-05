// degrees-radians.js
// Topic: converting between degrees and radians.
// Method from class notes (section 4.1):
//   degrees to radians: multiply by pi/180
//   radians to degrees: multiply by 180/pi
//   anything without a degree sign is a radian
//   give the exact answer, then the approximate answer to 3 decimal places
//
// Difficulty levels:
//   easy:   unit circle angles
//   medium: less familiar angles, like 25 degrees, 7pi/8 and 5pi/7
//   hard:   types from the notes and Basic Trig Test: decimals, negatives,
//           radians without pi, and degrees with pi
//
// The (function () { ... })() wrapper keeps these function names private,
// so two topic files can't accidentally overwrite each other's functions.

(function () {
  var UNIT_CIRCLE_DEGREES = [
    30, 45, 60, 90, 120, 135, 150, 180,
    210, 225, 240, 270, 300, 315, 330, 360
  ];

  var MEDIUM_BOTTOMS = [5, 7, 8, 9, 10, 12];

  // Bottom numbers where 180 times the fraction ends in .0 or .5.
  var CLEAN_BOTTOMS = [2, 3, 4, 5, 6, 8, 9, 10, 12];

  // A fraction top that is already reduced, between 1 and 2 * bottom - 1.
  function reducedTop(bottom) {
    var top = randomInt(1, 2 * bottom - 1);
    while (gcd(top, bottom) !== 1) {
      top = randomInt(1, 2 * bottom - 1);
    }
    return top;
  }

  // ----- Degrees to radians, with a fraction of pi as the answer -----

  function degreesToPiFraction(degrees) {
    var exact = piFractionTex(degrees, 180);
    var approximate = round3(degrees * Math.PI / 180);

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

  // ----- Radians with pi to degrees -----

  function piFractionToDegrees(top, bottom) {
    var cancelledTop = top === 1 ? "\\cancel{\\pi}" : top + "\\cancel{\\pi}";
    var product = top * 180;
    var isClean = (2 * product) % bottom === 0; // ends in .0 or .5

    var problem = {
      instruction: isClean
        ? "Convert to degrees."
        : "Convert to degrees. Give the exact and approximate answers.",
      questionTex: piFractionTex(top, bottom),
      steps: [
        {
          text: "Radians to degrees: multiply by 180/π.",
          tex: piFractionTex(top, bottom) + " \\cdot \\frac{180^\\circ}{\\pi}"
        },
        {
          text: "The π's cancel.",
          tex: "= \\frac{" + cancelledTop + "}{" + bottom + "} \\cdot \\frac{180^\\circ}{\\cancel{\\pi}}"
        }
      ]
    };

    var fraction = "\\frac{" + product + "^\\circ}{" + bottom + "}";

    if (isClean) {
      var degrees = product / bottom;
      problem.steps.push({ text: "Multiply across.", tex: "= " + fraction });
      problem.steps.push({ text: "Divide. This is the exact answer.", tex: "= " + degrees + "^\\circ" });
      problem.answerTex = degrees + "^\\circ";
    } else {
      var approximate = round3(product / bottom);
      problem.steps.push({ text: "Multiply across. This is the exact answer.", tex: "= " + fraction });
      problem.steps.push({ text: "Divide for the approximate answer.", tex: "\\approx " + approximate + "^\\circ" });
      problem.answerTex = fraction + " \\approx " + approximate + "^\\circ";
    }

    return problem;
  }

  // ----- Easy -----

  function easyProblem() {
    var degrees = pickRandom(UNIT_CIRCLE_DEGREES);
    if (Math.random() < 0.5 || degrees === 180 || degrees === 360) {
      return degreesToPiFraction(degrees);
    }
    var factor = gcd(degrees, 180);
    return piFractionToDegrees(degrees / factor, 180 / factor);
  }

  // ----- Medium -----

  function mediumProblem() {
    if (Math.random() < 0.5) {
      var degrees = 5 * randomInt(1, 71);
      while (UNIT_CIRCLE_DEGREES.indexOf(degrees) !== -1) {
        degrees = 5 * randomInt(1, 71);
      }
      return degreesToPiFraction(degrees);
    }
    var bottom = pickRandom(MEDIUM_BOTTOMS);
    return piFractionToDegrees(reducedTop(bottom), bottom);
  }

  // ----- Hard -----

  // Example from the Basic Trig Test: -88.9 degrees or 221.55 degrees.
  function decimalDegrees() {
    var twentieths = randomInt(200, 7000); // 10.05 up to 350, in steps of 0.05
    while (twentieths % 20 === 0) {
      twentieths = randomInt(200, 7000);
    }
    var degrees = twentieths / 20;
    if (Math.random() < 0.5) {
      degrees = -degrees;
    }
    var answer = round3(degrees * Math.PI / 180);

    return {
      instruction: "Convert to radians. Round to 3 decimal places.",
      questionTex: degrees + "^\\circ",
      steps: [
        {
          text: "Degrees to radians: multiply by π/180.",
          tex: degrees + "^\\circ \\cdot \\frac{\\pi}{180^\\circ}"
        },
        {
          text: "Use a calculator and round.",
          tex: "\\approx " + answer
        }
      ],
      answerTex: "\\approx " + answer
    };
  }

  // Examples from the notes and test: 7 radians or -3.3 radians.
  function decimalRadians() {
    var tenths = randomInt(5, 90); // 0.5 up to 9
    var radians = tenths / 10;
    if (Math.random() < 0.5) {
      radians = -radians;
    }
    var answer = round3(radians * 180 / Math.PI);

    return {
      instruction: "Convert to degrees. Round to 3 decimal places.",
      questionTex: "" + radians,
      steps: [
        {
          text: "There's no degree sign, so this is in radians. Multiply by 180/π.",
          tex: radians + " \\cdot \\frac{180^\\circ}{\\pi}"
        },
        {
          text: "Use a calculator and round.",
          tex: "\\approx " + answer + "^\\circ"
        }
      ],
      answerTex: "\\approx " + answer + "^\\circ"
    };
  }

  // Example from the notes: 7/8 radians is 157.5/pi degrees.
  function fractionRadians() {
    var bottom = pickRandom(CLEAN_BOTTOMS);
    var top = reducedTop(bottom);
    var exactTop = top * 180 / bottom;
    var exact = "\\frac{" + exactTop + "^\\circ}{\\pi}";
    var approximate = round3(exactTop / Math.PI);

    return {
      instruction: "Convert to degrees. Give the exact and approximate answers.",
      questionTex: "\\frac{" + top + "}{" + bottom + "}",
      steps: [
        {
          text: "There's no degree sign, so this is in radians. Multiply by 180/π.",
          tex: "\\frac{" + top + "}{" + bottom + "} \\cdot \\frac{180^\\circ}{\\pi}"
        },
        {
          text: "There's no π on top to cancel, so π stays on the bottom. This is the exact answer.",
          tex: "= " + exact
        },
        {
          text: "Use a calculator for the approximate answer.",
          tex: "\\approx " + approximate + "^\\circ"
        }
      ],
      answerTex: exact + " \\approx " + approximate + "^\\circ"
    };
  }

  // Example from the notes: 7 pi / 8 degrees becomes 7 pi^2 / 1440.
  function degreesWithPi() {
    var bottom = pickRandom([2, 3, 4, 5, 6, 8]);
    var top = reducedTop(bottom);
    var topTex = top === 1 ? "\\pi" : top + "\\pi";
    var squaredTex = top === 1 ? "\\pi^2" : top + "\\pi^2";
    var newBottom = bottom * 180;
    var exact = fractionTex(top, newBottom, "\\pi^2");
    var approximate = round3(top * Math.PI * Math.PI / newBottom);
    var canReduce = gcd(top, newBottom) !== 1;

    var steps = [
      {
        text: "This has a degree sign, so it's in degrees. Multiply by π/180.",
        tex: "\\frac{" + topTex + "^\\circ}{" + bottom + "} \\cdot \\frac{\\pi}{180^\\circ}"
      },
      {
        text: canReduce ? "Multiply across." : "Multiply across. This is the exact answer.",
        tex: "= \\frac{" + squaredTex + "}{" + newBottom + "}"
      }
    ];
    if (canReduce) {
      steps.push({ text: "Reduce the fraction. This is the exact answer.", tex: "= " + exact });
    }
    steps.push({ text: "Use a calculator for the approximate answer.", tex: "\\approx " + approximate });

    return {
      instruction: "Convert to radians. Give the exact and approximate answers.",
      questionTex: "\\frac{" + topTex + "^\\circ}{" + bottom + "}",
      steps: steps,
      answerTex: exact + " \\approx " + approximate
    };
  }

  // Example from the notes: 3 / pi degrees becomes 1/60.
  function degreesOverPi() {
    var top = randomInt(2, 30);
    var exact = fractionTex(top, 180);
    var approximate = round3(top / 180);
    var canReduce = gcd(top, 180) !== 1;

    var steps = [
      {
        text: "This has a degree sign, so it's in degrees. Multiply by π/180.",
        tex: "\\frac{" + top + "^\\circ}{\\pi} \\cdot \\frac{\\pi}{180^\\circ}"
      },
      {
        text: canReduce ? "The π's cancel." : "The π's cancel. This is the exact answer.",
        tex: "= \\frac{" + top + "}{180}"
      }
    ];
    if (canReduce) {
      steps.push({ text: "Reduce the fraction. This is the exact answer.", tex: "= " + exact });
    }
    steps.push({ text: "Divide for the approximate answer.", tex: "\\approx " + approximate });

    return {
      instruction: "Convert to radians. Give the exact and approximate answers.",
      questionTex: "\\frac{" + top + "^\\circ}{\\pi}",
      steps: steps,
      answerTex: exact + " \\approx " + approximate
    };
  }

  function hardProblem() {
    return pickRandom([
      decimalDegrees,
      decimalRadians,
      fractionRadians,
      degreesWithPi,
      degreesOverPi
    ])();
  }

  TOPICS["degrees-radians"] = {
    source: "notes",
    notes: [
      { file: "Goodnotes/AP Precalc Notes.pdf", pages: "2-3" },
      { file: "Worksheets/Trig Scratch Work - Non-graded.pdf", pages: "1" }
    ],
    generate: function (difficulty) {
      if (difficulty === "hard") {
        return hardProblem();
      }
      if (difficulty === "medium") {
        return mediumProblem();
      }
      return easyProblem();
    }
  };
})();
