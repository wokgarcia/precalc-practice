// run-tests.js
// Generates many problems for every topic and checks each one.
//
// Two ways to run it:
//   In a browser: open tests/index.html
//   In Terminal:  bash tests/run-tests.sh
//
// Every topic needs a checker in tests/checks/<id>.js. The checker works out
// the right answer by itself, so a bug in a topic can't hide its own mistake.

var PROBLEMS_PER_LEVEL = 3000;
var LEVELS = ["easy", "medium", "hard"];
var MIN_DIFFERENT_PROBLEMS = 10;  // catches a generator that barely varies
var MAX_FAILURES_SHOWN = 3;       // per level, so the report stays readable
var KATEX_SAMPLE = 500;           // problems per level to draw with KaTeX

var CHECKS = {};

// ----- Tools for checkers -----

// Turns math code into a number, so answers can be recalculated.
// Example: texToNumber("\\frac{5\\pi}{6}") gives 2.617...
function texToNumber(tex) {
  var text = tex.replace(/^\s*(=|\\approx)\s*/, "");
  text = text.replace(/\^\\circ/g, "");
  text = text.replace(/\\cancel\{([^{}]*)\}/g, "$1");
  text = text.replace(/\\cdot/g, "*");

  var before;
  do {
    before = text;
    text = text.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  } while (text !== before);

  text = text.replace(/\\pi\^2/g, "(PI*PI)");
  text = text.replace(/\\pi/g, "PI");
  text = text.replace(/(\d)(\(PI|PI)/g, "$1*$2");

  if (!/^[0-9+\-*\/().\sPI]+$/.test(text)) {
    throw new Error("the test can't read this math: " + tex);
  }
  return new Function("var PI = Math.PI; return (" + text + ");")();
}

// True if two numbers are equal, ignoring tiny computer rounding differences.
function sameNumber(a, b) {
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
}

// True if "shown" is "actual" rounded to 3 decimal places.
function roundedCorrectly(shown, actual) {
  return Math.abs(shown - actual) <= 0.0005 + 1e-9;
}

// True if every fraction in the math is fully reduced.
function fractionsAreReduced(tex) {
  var pattern = /\\frac\{(\d*)[^{}]*\}\{(\d+)\}/g;
  var match = pattern.exec(tex);
  while (match !== null) {
    var top = match[1] === "" ? 1 : Number(match[1]);
    if (gcd(top, Number(match[2])) !== 1) {
      return false;
    }
    match = pattern.exec(tex);
  }
  return true;
}

// ----- Checks that apply to every topic -----

function bracesAreBalanced(tex) {
  var depth = 0;
  for (var i = 0; i < tex.length; i++) {
    if (tex[i] === "{") depth = depth + 1;
    if (tex[i] === "}") depth = depth - 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

// Returns a list of everything wrong with how a problem is written.
function findCleanlinessErrors(problem) {
  var errors = [];

  if (!problem.instruction) errors.push("no instruction");
  if (!problem.questionTex) errors.push("no question");
  if (!problem.answerTex) errors.push("no answer");
  if (!problem.steps || problem.steps.length === 0) {
    errors.push("no solution steps");
    return errors;
  }

  var allTex = [problem.questionTex, problem.answerTex];
  problem.steps.forEach(function (step) {
    if (!step.text) errors.push("a step has no words");
    if (!step.tex) errors.push("a step has no math");
    allTex.push(step.tex);
  });

  var everything = JSON.stringify(problem);
  if (/undefined|NaN|Infinity|null|\[object/.test(everything)) {
    errors.push("contains a broken value like undefined or NaN");
  }

  allTex.forEach(function (tex) {
    if (tex === undefined) return;
    if (!bracesAreBalanced(tex)) errors.push("unbalanced braces: " + tex);
    if (/--|\+\s*-|-\s*\+/.test(tex)) errors.push("messy signs: " + tex);
    if (/\d\.\d{6,}/.test(tex)) errors.push("too many decimals: " + tex);
    if (/-0(\.0+)?(?![\d.])/.test(tex)) errors.push("negative zero: " + tex);
  });

  // KaTeX is only available in the browser version of the tests.
  if (typeof katex !== "undefined" && problem.shouldDraw) {
    allTex.forEach(function (tex) {
      try {
        katex.renderToString(tex, { throwOnError: true });
      } catch (error) {
        errors.push("KaTeX can't draw: " + tex);
      }
    });
  }

  return errors;
}

// ----- Checks on the topic itself -----

function findTopicErrors(id) {
  var topic = TOPICS[id];
  var errors = [];

  if (topic === undefined) {
    return ["the file topics/" + id + ".js is missing or has an error"];
  }
  if (typeof topic.generate !== "function") {
    errors.push("no generate function");
  }
  if (["notes", "AP", "both"].indexOf(topic.source) === -1) {
    errors.push('source must be "notes", "AP" or "both"');
  }
  if (topic.source === "notes" || topic.source === "both") {
    if (!Array.isArray(topic.notes) || topic.notes.length === 0) {
      errors.push("no notes list saying which notes it came from");
    } else {
      topic.notes.forEach(function (note) {
        if (!note.file || !note.pages) {
          errors.push("each notes entry needs a file and pages");
        }
      });
    }
  }
  if (typeof CHECKS[id] !== "function") {
    errors.push("the checker tests/checks/" + id + ".js is missing or has an error");
  }
  return errors;
}

// ----- Checks on notes-log.json -----
// Terminal only, because browsers can't read a file opened by double-clicking.

// Makes sure the log's entries are filled in correctly.
function findLogEntryErrors(entry) {
  var errors = [];
  var name = entry.file || "(an entry with no file)";

  if (!entry.file) errors.push("a file entry has no file name");
  if (!(entry.pageCount > 0)) errors.push(name + ": pageCount must be above 0");
  if (!(entry.pagesRead >= 0 && entry.pagesRead <= entry.pageCount)) {
    errors.push(name + ": pagesRead must be between 0 and pageCount");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.lastRead)) errors.push(name + ": lastRead must look like 2026-11-04");
  if (!/^[0-9a-f]{64}$/.test(entry.sha256)) errors.push(name + ": sha256 is missing or the wrong length");
  if (!Array.isArray(entry.topics)) errors.push(name + ": topics must be a list");
  if (!Array.isArray(entry.uncertain)) errors.push(name + ": uncertain must be a list");

  (entry.topics || []).forEach(function (topic) {
    if (!topic.id || !topic.pages) errors.push(name + ": each topic needs an id and pages");
    if (["built", "planned", "skipped"].indexOf(topic.status) === -1) {
      errors.push(name + ": " + topic.id + " has an unknown status");
    }
    if (topic.status === "skipped" && !topic.reason) {
      errors.push(name + ": skipped topic " + topic.id + " needs a reason");
    }
  });
  return errors;
}

// Makes sure the log, config.js and the topic files all agree.
function findNotesLogErrors(log) {
  var errors = [];

  if (!Array.isArray(log.files)) return ["notes-log.json has no files list"];
  if (!Array.isArray(log.excludedFiles)) return ["notes-log.json has no excludedFiles list"];

  var excluded = log.excludedFiles.map(function (entry) {
    return entry.file;
  });
  var filesByName = {};
  var statusById = {};

  log.files.forEach(function (entry) {
    errors = errors.concat(findLogEntryErrors(entry));
    if (filesByName[entry.file]) errors.push(entry.file + " is listed twice");
    if (excluded.indexOf(entry.file) !== -1) errors.push(entry.file + " is excluded but also listed");
    filesByName[entry.file] = entry;

    (entry.topics || []).forEach(function (topic) {
      if (statusById[topic.id] && statusById[topic.id] !== topic.status) {
        errors.push(topic.id + " has different statuses in different files");
      }
      statusById[topic.id] = topic.status;
    });
  });

  var configIds = [];
  CONFIG.units.forEach(function (unit) {
    unit.topics.forEach(function (topic) {
      configIds.push(topic.id);
    });
  });

  // The log can't disagree with the app about what's built.
  Object.keys(statusById).forEach(function (id) {
    var isInApp = configIds.indexOf(id) !== -1;
    if (statusById[id] === "built" && !isInApp) errors.push(id + " is marked built but isn't in config.js");
    if (statusById[id] !== "built" && isInApp) errors.push(id + " is in config.js but isn't marked built");
  });

  // Every file a topic names must be in the log, and the reverse.
  configIds.forEach(function (id) {
    var topic = TOPICS[id];
    if (topic === undefined || topic.source === "AP") return;

    var named = (topic.notes || []).map(function (note) {
      return note.file;
    });
    named.forEach(function (file) {
      var entry = filesByName[file];
      if (excluded.indexOf(file) !== -1) {
        errors.push(id + " uses an excluded file: " + file);
      } else if (!entry) {
        errors.push(id + " names a file that isn't in the log: " + file);
      } else if (!entry.topics.some(function (t) { return t.id === id; })) {
        errors.push(file + " doesn't list " + id + " in the log");
      }
    });
    log.files.forEach(function (entry) {
      if (entry.topics.some(function (t) { return t.id === id && t.status === "built"; }) &&
          named.indexOf(entry.file) === -1) {
        errors.push(id + " should name " + entry.file + " in its notes list");
      }
    });
    if (statusById[id] === undefined) errors.push(id + " isn't in notes-log.json");
  });

  return errors;
}

// ----- Testing one difficulty level -----

function testLevel(id, level, report) {
  var different = {};
  var failures = 0;

  for (var i = 0; i < PROBLEMS_PER_LEVEL; i++) {
    var problem = null;
    var errors;

    try {
      problem = TOPICS[id].generate(level);
      problem.shouldDraw = i < KATEX_SAMPLE;
      errors = findCleanlinessErrors(problem);
      delete problem.shouldDraw;
      if (problem.steps && problem.steps.length > 0) {
        errors = errors.concat(CHECKS[id](problem));
      }
      different[problem.questionTex] = true;
    } catch (error) {
      errors = ["crashed: " + error.message];
    }

    if (errors.length > 0) {
      failures = failures + 1;
      if (failures <= MAX_FAILURES_SHOWN) {
        var shown = problem ? problem.questionTex + "  =>  " + problem.answerTex : "(no problem)";
        report("    FAILED: " + shown);
        errors.forEach(function (error) {
          report("      " + error);
        });
      }
    }
  }

  var differentCount = Object.keys(different).length;
  if (differentCount < MIN_DIFFERENT_PROBLEMS) {
    report("    FAILED: only " + differentCount + " different problems");
    failures = failures + 1;
  }

  report("  " + (failures === 0 ? "ok    " : "FAILED") + " " + level + ": " +
    PROBLEMS_PER_LEVEL + " problems, " + differentCount + " different, " +
    failures + " failed");
  return failures;
}

// ----- Testing everything -----

function testTheTools() {
  var errors = [];
  function expect(tex, value) {
    if (!sameNumber(texToNumber(tex), value)) {
      errors.push("texToNumber is wrong for " + tex);
    }
  }
  expect("\\frac{5\\pi}{6}", 5 * Math.PI / 6);
  expect("= \\frac{7\\pi^2}{1440}", 7 * Math.PI * Math.PI / 1440);
  expect("\\frac{\\pi}{12}", Math.PI / 12);
  expect("\\approx -1.552", -1.552);
  expect("\\frac{157.5^\\circ}{\\pi}", 157.5 / Math.PI);
  expect("\\frac{2\\cancel{\\pi}}{3} \\cdot \\frac{180^\\circ}{\\cancel{\\pi}}", 120);

  // Source labels, for all three kinds of source.
  function expectSource(topic, words) {
    if (sourceText(topic) !== words) {
      errors.push("sourceText gave: " + sourceText(topic));
    }
  }
  var notes = [{ file: "Goodnotes/My Notes.pdf", pages: "2" }, { file: "Worksheets/Page.pdf", pages: "1" }];
  expectSource({ source: "notes", notes: notes }, "Source: your notes (My Notes, p. 2; Page, p. 1)");
  expectSource({ source: "both", notes: notes }, "Source: your notes and the AP framework (My Notes, p. 2; Page, p. 1)");
  expectSource({ source: "AP" }, "Source: AP Precalculus framework");
  return errors;
}

// Uses made-up scores, so your real saved scores are never touched.
function testTheScores() {
  var errors = [];
  function expect(isTrue, message) {
    if (!isTrue) {
      errors.push("scores: " + message);
    }
  }

  var scores = {};
  recordResult(scores, "a", "easy", true);
  recordResult(scores, "a", "easy", true);
  recordResult(scores, "a", "hard", false);
  recordResult(scores, "b", "medium", true);
  recordResult(scores, "b", "medium", false);

  var totals = topicTotals(scores, "a");
  expect(totals.right === 2 && totals.total === 3, "totals should add up across difficulties");
  expect(scores.a.easy.right === 2 && scores.a.hard.right === 0, "results should stay in their own difficulty");
  expect(percentRight(totals) === 67, "2 of 3 should be 67%");
  expect(percentRight(topicTotals(scores, "untried")) === null, "an untried topic has no percent");

  var order = topicsToPractice(scores, [{ id: "c" }, { id: "a" }, { id: "b" }]).map(function (topic) {
    return topic.id;
  });
  expect(order.join(",") === "b,a,c", "lowest percent first and untried topics last, but got " + order);

  expect(topicTotals({ a: "nonsense" }, "a").total === 0, "damaged scores shouldn't break totals");
  expect(topicTotals({ a: null }, "a").total === 0, "empty scores shouldn't break totals");
  expect(topicTotals({ a: { easy: null } }, "a").total === 0, "damaged levels shouldn't break totals");

  // Saving a new result on top of damaged scores has to work too.
  [{ a: "nonsense" }, { a: null }, { a: [] }, { a: { easy: null } }, { a: { easy: { right: "x", total: "y" } } }].forEach(function (damaged) {
    recordResult(damaged, "a", "easy", true);
    var repaired = topicTotals(damaged, "a");
    expect(repaired.right === 1 && repaired.total === 1, "a new result should save over damaged scores");
  });
  return errors;
}

function runAllTests(report) {
  var totalFailures = 0;

  testTheTools().concat(testTheScores()).forEach(function (error) {
    report("FAILED: " + error);
    totalFailures = totalFailures + 1;
  });

  CONFIG.units.forEach(function (unit) {
    unit.topics.forEach(function (topic) {
      report(unit.title + " > " + topic.title);

      var topicErrors = findTopicErrors(topic.id);
      if (topicErrors.length > 0) {
        topicErrors.forEach(function (error) {
          report("  FAILED: " + error);
          totalFailures = totalFailures + 1;
        });
        return;
      }

      LEVELS.forEach(function (level) {
        totalFailures = totalFailures + testLevel(topic.id, level, report);
      });
    });
  });

  if (typeof readFile === "function") {
    report("notes-log.json");
    var logErrors;
    try {
      logErrors = findNotesLogErrors(JSON.parse(readFile("notes-log.json")));
    } catch (error) {
      logErrors = ["notes-log.json is missing or isn't valid JSON: " + error.message];
    }
    logErrors.forEach(function (error) {
      report("  FAILED: " + error);
      totalFailures = totalFailures + 1;
    });
    if (logErrors.length === 0) {
      report("  ok     matches config.js and the topic files");
    }
  } else {
    report("Note: notes-log.json wasn't tested here. Use tests/run-tests.sh for that.");
  }

  if (typeof katex === "undefined") {
    report("Note: KaTeX drawing wasn't tested here. Use tests/index.html for that.");
  }
  report(totalFailures === 0 ? "RESULT: ALL TESTS PASSED" : "RESULT: " + totalFailures + " FAILED");
  return totalFailures;
}

// ----- Terminal version -----
// The browser version starts from tests/index.html instead.

if (typeof document === "undefined") {
  load("js/helpers.js");
  load("js/config.js");
  load("js/scores.js");

  CONFIG.units.forEach(function (unit) {
    unit.topics.forEach(function (topic) {
      ["topics/", "tests/checks/"].forEach(function (folder) {
        try {
          load(folder + topic.id + ".js");
        } catch (error) {
          print("Could not load " + folder + topic.id + ".js: " + error);
        }
      });
    });
  });

  runAllTests(print);
}
