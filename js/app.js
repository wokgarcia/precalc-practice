// app.js
// Connects the menus and buttons on the page to the topic files.

var currentProblem = null;

var unitSelect = document.getElementById("unit-select");
var topicSelect = document.getElementById("topic-select");
var difficultySelect = document.getElementById("difficulty-select");
var instruction = document.getElementById("instruction");
var question = document.getElementById("question");
var solution = document.getElementById("solution");
var stepList = document.getElementById("steps");
var answer = document.getElementById("answer");
var solutionButton = document.getElementById("solution-button");
var newProblemButton = document.getElementById("new-problem-button");
var mathWarning = document.getElementById("math-warning");

// Loads every topic file listed in config.js, then runs "done".
// If one file is missing, the others still work.
function loadTopicFiles(done) {
  var ids = [];
  CONFIG.units.forEach(function (unit) {
    unit.topics.forEach(function (topic) {
      ids.push(topic.id);
    });
  });

  var remaining = ids.length;
  function finishedOne() {
    remaining = remaining - 1;
    if (remaining === 0) {
      done();
    }
  }

  ids.forEach(function (id) {
    var script = document.createElement("script");
    script.src = "topics/" + id + ".js";
    script.onload = finishedOne;
    script.onerror = function () {
      console.error("Could not load topic file: " + script.src);
      finishedOne();
    };
    document.body.appendChild(script);
  });
}

// The topics in a unit whose files loaded correctly.
function readyTopics(unit) {
  return unit.topics.filter(function (topic) {
    return TOPICS[topic.id] !== undefined;
  });
}

// Adds one choice to a dropdown menu.
function addOption(menu, value, label) {
  var option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  menu.appendChild(option);
}

function fillUnitMenu() {
  CONFIG.units.forEach(function (unit, index) {
    if (readyTopics(unit).length > 0) {
      addOption(unitSelect, index, unit.title);
    }
  });
}

function fillTopicMenu() {
  topicSelect.textContent = "";
  var unit = CONFIG.units[unitSelect.value];
  readyTopics(unit).forEach(function (topic) {
    addOption(topicSelect, topic.id, topic.title);
  });
}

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
  var topic = TOPICS[topicSelect.value];
  var difficulty = difficultySelect.value;

  // Try a few times to get a problem different from the last one.
  var problem = topic.generate(difficulty);
  var tries = 0;
  while (currentProblem && problem.questionTex === currentProblem.questionTex && tries < 20) {
    problem = topic.generate(difficulty);
    tries = tries + 1;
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

unitSelect.addEventListener("change", function () {
  fillTopicMenu();
  showNewProblem();
});
topicSelect.addEventListener("change", showNewProblem);
difficultySelect.addEventListener("change", showNewProblem);
solutionButton.addEventListener("click", toggleSolution);
newProblemButton.addEventListener("click", showNewProblem);

loadTopicFiles(function () {
  fillUnitMenu();
  fillTopicMenu();
  showNewProblem();
});
