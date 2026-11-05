// app.js
// Connects the buttons on the page to the topic files.

var currentTopic = TOPICS["degrees-radians"];
var currentProblem = null;

var topicTitle = document.getElementById("topic-title");
var instruction = document.getElementById("instruction");
var question = document.getElementById("question");
var solution = document.getElementById("solution");
var stepList = document.getElementById("steps");
var answer = document.getElementById("answer");
var solutionButton = document.getElementById("solution-button");
var newProblemButton = document.getElementById("new-problem-button");
var mathWarning = document.getElementById("math-warning");

// Turns math code into nicely drawn math inside a page element.
function drawMath(element, tex) {
  if (typeof katex === "undefined") {
    // KaTeX comes from the internet, so it can't load while offline.
    mathWarning.hidden = false;
    element.textContent = tex;
    return;
  }
  katex.render(tex, element, { throwOnError: false });
}

function showNewProblem() {
  // Keep generating until the problem is different from the last one.
  var problem = currentTopic.generate();
  while (currentProblem && problem.questionTex === currentProblem.questionTex) {
    problem = currentTopic.generate();
  }
  currentProblem = problem;

  instruction.textContent = problem.instruction;
  drawMath(question, problem.questionTex);

  // Build the solution now, but keep it hidden until the button is pressed.
  stepList.textContent = "";
  problem.steps.forEach(function (step) {
    var item = document.createElement("li");
    var words = document.createElement("p");
    var math = document.createElement("div");
    words.textContent = step.text;
    math.className = "math";
    // \displaystyle draws fractions full size so they're easy to read.
    drawMath(math, "\\displaystyle " + step.tex);
    item.appendChild(words);
    item.appendChild(math);
    stepList.appendChild(item);
  });
  drawMath(answer, problem.answerTex);

  solution.hidden = true;
  solutionButton.textContent = "Show solution";
}

function toggleSolution() {
  solution.hidden = !solution.hidden;
  solutionButton.textContent = solution.hidden ? "Show solution" : "Hide solution";
}

solutionButton.addEventListener("click", toggleSolution);
newProblemButton.addEventListener("click", showNewProblem);

topicTitle.textContent = currentTopic.title;
showNewProblem();
