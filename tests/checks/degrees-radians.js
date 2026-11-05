// Checker for topics/degrees-radians.js
// Works out the right answer from the question by itself, then compares.
// Returns a list of errors. An empty list means the problem is correct.

CHECKS["degrees-radians"] = function (problem) {
  var errors = [];
  var toRadians = problem.instruction.indexOf("to radians") !== -1;
  var hasDegreeSign = problem.questionTex.indexOf("^\\circ") !== -1;

  // Anything without a degree sign is a radian.
  if (toRadians !== hasDegreeSign) {
    errors.push("the question and the instruction don't match");
  }

  var given = texToNumber(problem.questionTex);
  var correct = toRadians ? given * Math.PI / 180 : given * 180 / Math.PI;

  // The answer looks like "exact \approx rounded", or just one of those.
  var parts = problem.answerTex.split("\\approx");
  var exactTex = parts[0].trim();
  var roundedTex = parts.length > 1 ? parts[1].trim() : "";

  if (exactTex !== "") {
    if (!sameNumber(texToNumber(exactTex), correct)) {
      errors.push("the exact answer should be about " + correct);
    }
    if (!fractionsAreReduced(exactTex)) {
      errors.push("the exact answer isn't reduced");
    }
  }

  if (roundedTex !== "") {
    if (!/^-?\d+\.\d{3}(\^\\circ)?$/.test(roundedTex)) {
      errors.push("the rounded answer needs exactly 3 decimal places");
    } else if (!roundedCorrectly(texToNumber(roundedTex), correct)) {
      errors.push("the rounded answer should be about " + correct);
    }
  }

  // Degree answers need a degree sign, and radian answers can't have one.
  var answerHasDegreeSign = problem.answerTex.indexOf("^\\circ") !== -1;
  if (answerHasDegreeSign === toRadians) {
    errors.push("the answer has the wrong units");
  }

  // The instruction has to match what the answer gives.
  var asksForBoth = problem.instruction.indexOf("exact and approximate") !== -1;
  var asksToRound = problem.instruction.indexOf("Round to 3") !== -1;
  if (asksForBoth && (exactTex === "" || roundedTex === "")) {
    errors.push("the instruction asks for two answers but there aren't two");
  }
  if (asksToRound && (exactTex !== "" || roundedTex === "")) {
    errors.push("the instruction asks for a rounded answer only");
  }
  if (!asksForBoth && !asksToRound && (exactTex === "" || roundedTex !== "")) {
    errors.push("the instruction asks for one exact answer only");
  }

  // Every line of the solution must equal the right answer.
  var exactLabels = 0;
  problem.steps.forEach(function (step) {
    var value = texToNumber(step.tex);
    var isRounded = step.tex.indexOf("\\approx") !== -1;
    var isRight = isRounded ? roundedCorrectly(value, correct) : sameNumber(value, correct);
    if (!isRight) {
      errors.push("this step is wrong: " + step.tex);
    }
    if (step.text.indexOf("exact answer") !== -1) {
      exactLabels = exactLabels + 1;
      if (step.tex.replace(/^=\s*/, "") !== exactTex) {
        errors.push("the step labeled exact doesn't match the answer: " + step.tex);
      }
    }
  });

  if (exactLabels !== (exactTex === "" ? 0 : 1)) {
    errors.push("the solution should label the exact answer once");
  }

  return errors;
};
