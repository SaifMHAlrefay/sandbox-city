// Teaching content for the help panel: language primers, runnable "try it" demos, a debugging method and an error dictionary.

export const PRIMERS = {
  py: {
    title: "Python in five minutes",
    body: "Python reads almost like English. There are no semicolons or curly braces: the <b>indentation</b> (4 spaces) shows which lines belong together. Variables are created the moment you assign them, and <code>print()</code> shows values. Functions start with <code>def</code>, and <code>if</code>, <code>for</code> and <code>def</code> lines all end with a colon.",
    code: 'name = "Sam"            # a string (text)\nage = 21                # an int (whole number)\nprint("Hi", name)\n\nif age >= 18:\n    print("adult")      # indented = inside the if\n\nfor n in [1, 2, 3]:\n    print(n * 10)\n\ndef greet(who):\n    return "Salaam, " + who\n\nprint(greet("Nova"))'
  },
  js: {
    title: "JavaScript in five minutes",
    body: "JavaScript runs every website. Blocks use <code>{ }</code>, statements end with <code>;</code>, and you print with <code>console.log()</code>. Declare variables with <code>let</code> (can change) or <code>const</code> (can't). Functions use <code>function</code> or the arrow form <code>(a, b) =&gt; a + b</code>. Compare with <code>===</code>, which also checks the type.",
    code: 'let score = 10;\nconst name = "Nova";\nconsole.log(name, "has", score);\n\nif (score > 5) {\n  console.log("high score");\n}\n\nfor (const n of [1, 2, 3]) {\n  console.log(n * 10);\n}\n\nconst add = (a, b) => a + b;\nconsole.log(add(2, 3));\nconsole.log(5 === "5");   // false: different types'
  },
  cpp: {
    title: "C++ in five minutes",
    body: "C++ is compiled: the whole program is checked before anything runs. Every program starts in <code>int main()</code>, every variable has a fixed type (<code>int</code>, <code>double</code>, <code>char</code>…), statements end with <code>;</code> and blocks use <code>{ }</code>. You print with <code>cout &lt;&lt;</code> and read input with <code>cin &gt;&gt;</code>.",
    code: '#include <iostream>\nusing namespace std;\n\nint square(int x) {\n    return x * x;\n}\n\nint main() {\n    int laps = 3;\n    double best = 80.4;\n    cout << "Laps: " << laps << endl;\n    for (int i = 1; i <= laps; i++) {\n        cout << i << " squared is " << square(i) << endl;\n    }\n    cout << "Best lap: " << best << endl;\n    return 0;\n}'
  }
};

// Runnable demos for each lesson, used by "Try it" buttons. Each one prints something you can change.
export const TRY = {
  print: ['py', 'print("Salaam!")\nprint("2 + 2 =", 2 + 2)\nprint("Brackets come in pairs: (like this)")'],
  types: ['py', 'age = 21\nprint("Age: " + str(age))\nprint(f"Next year: {age + 1}")\nprint("6" + "6", "vs", 6 + 6)'],
  compare: ['py', 'drink = "karak"          # = stores a value\nprint(drink == "karak")  # == asks a question\nprint(drink == "coffee")\nif drink == "karak":\n    print("Good choice")'],
  indent: ['py', 'for n in [1, 2, 3]:\n    print("inside the loop:", n)\nprint("after the loop")'],
  ret: ['py', 'def double(x):\n    return x * 2\n\ndef double_broken(x):\n    x * 2\n\nprint(double(4))\nprint(double_broken(4))'],
  range: ['py', 'print(list(range(1, 4)))      # stops before 4\nprint(list(range(1, 4 + 1)))  # includes 4\nprint(list(range(5)))         # starts at 0'],
  acc: ['py', 'total = 0\nfor price in [5, 10, 20]:\n    total += price\n    print("running total:", total)\nprint("final:", total)'],
  methods: ['py', 'name = "DELUXE"\nprint(name.lower())   # runs the method\nprint(name.lower)     # just the method itself'],
  letconst: ['js', 'let score = 10;\nscore = score + 5;\nconsole.log("score:", score);\n\nconst name = "Nova";\ntry {\n  name = "Max";\n} catch (e) {\n  console.log("Error:", e.message);\n}'],
  jstypes: ['js', 'console.log(42 === "42");\nconsole.log(String(42) === "42");\nconsole.log(["1", "2"].includes(2));\nconsole.log(["1", "2"].includes(String(2)));'],
  sort: ['js', 'console.log([100, 25, 9, 1000].sort());                 // as text\nconsole.log([100, 25, 9, 1000].sort((a, b) => a - b));  // smallest first\nconsole.log([100, 25, 9, 1000].sort((a, b) => b - a));  // biggest first'],
  async: ['js', 'async function getAge() {\n  return 30;\n}\nconsole.log(getAge() + 1);        // a Promise glued to 1\nconst age = await getAge();\nconsole.log(age + 1);              // 31'],
  cppbasics: ['cpp', '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from C++" << endl;\n    cout << "2 + 2 = " << 2 + 2 << endl;\n    return 0;\n}'],
  intdiv: ['cpp', '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 31, b = 4;\n    double chopped = a / b;\n    double kept = (double)a / b;\n    cout << chopped << " vs " << kept << endl;\n    return 0;\n}'],
  bounds: ['cpp', '#include <iostream>\nusing namespace std;\n\nint main() {\n    double laps[3] = {80.1, 79.8, 80.4};\n    for (int i = 0; i < 3; i++) {\n        cout << "lap " << i << ": " << laps[i] << endl;\n    }\n    // try changing < to <= and run again\n    return 0;\n}'],
  overflow: ['cpp', '#include <iostream>\nusing namespace std;\n\nint main() {\n    int biggest = 2147483647;\n    cout << "int max: " << biggest << endl;\n    long long bigger = (long long)biggest + 1;\n    cout << "long long: " << bigger << endl;\n    // try: int oops = biggest + 1;\n    return 0;\n}'],
  cppdebug: ['cpp', '#include <iostream>\nusing namespace std;\n\nint main() {\n    int gear = 2;\n    switch (gear) {\n        case 1: cout << "first" << endl; break;\n        case 2: cout << "second" << endl; break;\n        case 3: cout << "third" << endl; break;\n    }\n    // remove a break and see what falls through\n    return 0;\n}'],
  mutiter: ['py', 'nums = [1, 2, 2, 3]\nfor n in nums:\n    if n == 2:\n        nums.remove(n)\nprint("removing while looping:", nums)\n\nnums = [1, 2, 2, 3]\nprint("new list:", [n for n in nums if n != 2])'],
  mutdef: ['py', 'def add_bad(item, bag=[]):\n    bag.append(item)\n    return bag\n\nprint(add_bad("a"))\nprint(add_bad("b"))   # surprise!\n\ndef add_good(item, bag=None):\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag\n\nprint(add_good("a"))\nprint(add_good("b"))'],
  closure: ['py', 'late = [lambda x: x * k for k in (1, 2, 3)]\nprint([f(10) for f in late])\n\nfrozen = [lambda x, k=k: x * k for k in (1, 2, 3)]\nprint([f(10) for f in frozen])'],
  classattr: ['py', 'class Shared:\n    items = []\n\nclass Own:\n    def __init__(self):\n        self.items = []\n\na, b = Shared(), Shared()\na.items.append("tv")\nprint("Shared b:", b.items)\n\nc, d = Own(), Own()\nc.items.append("tv")\nprint("Own d:", d.items)'],
  specs: ['py', 'prices = [650, 650, 390]\nsubtotal = 0\nfor p in prices:\n    subtotal += p\n    print("subtotal so far:", subtotal)   # print to look inside\nservice = 0.07\nprint("with service:", subtotal * (1 + service))'],
  tracejs: ['js', 'const a = [5, 6];\nconsole.log(a[2]);                       // one past the end\nconsole.log(0 + [12, 8]);                // array turns into text\nconsole.log([12, 8].reduce((s, x) => s + x, 0));'],
  invariant: ['py', 'def find(ids, target):\n    lo, hi = 0, len(ids)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        print("window", ids[lo:hi])\n        if ids[mid] == target:\n            return mid\n        elif ids[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid\n    return -1\n\nprint(find([3, 8, 15, 21, 42], 21))']
};

export const DEBUG_STEPS = [
  ["Run it first", "Press Run &amp; pay before changing anything. The error or the wrong output is your first clue."],
  ["Read the error from the end", "The last line names the problem (TypeError, SyntaxError…) and usually a line number. The red line in the editor marks it."],
  ["Look at that line, then the one above", "Missing brackets, colons and semicolons are often reported one line late."],
  ["Predict before you change", "Say what you think the line does. If what printed surprises you, that's exactly where the bug lives."],
  ["Change one thing, run again", "Small steps tell you which change fixed it. Big rewrites hide the lesson."],
  ["No error but wrong answer?", "Compare Printed with Expected, and add a temporary print to see values inside loops."]
];

export const ERRORS = [
  { lang: "py", re: /was never closed|unterminated string|EOF while scanning/i, title: "Something was opened but never closed", what: "A bracket <code>(</code>, <code>[</code>, <code>{</code> or a quote was started and Python reached the end of the line or file without its partner.", fix: "Count the brackets and quotes on the line it points to, and add the missing closing one." },
  { lang: "py", re: /Maybe you meant '==' or ':='|cannot assign to/i, title: "= used where a comparison was needed", what: "A single <code>=</code> stores a value. Inside an <code>if</code> or <code>while</code> you're asking a question, which needs <code>==</code>.", fix: "Change <code>=</code> to <code>==</code> in the condition." },
  { lang: "py", re: /IndentationError|expected an indented block|unindent does not match/i, title: "Indentation is off", what: "Python uses spaces at the start of a line to know what's inside a loop, if or function. A line that should be inside isn't indented, or the spacing doesn't match.", fix: "Indent the lines under the <code>:</code> line with 4 spaces, and keep them consistent." },
  { lang: "py", re: /SyntaxError/i, title: "Python can't read this line", what: "The code breaks Python's grammar, so nothing runs at all. Common causes: a missing <code>:</code> after if/for/def, a missing bracket, or a typo in a keyword.", fix: "Look at the line it names and the one before it." },
  { lang: "py", re: /can only concatenate str|unsupported operand type|must be str, not|can't multiply sequence/i, title: "Mixing text and numbers", what: "You tried to combine a string and a number with an operator like <code>+</code>. Python won't guess which one you meant.", fix: "Convert with <code>str()</code> or <code>int()</code>, or use an f-string: <code>f\"Total: {total}\"</code>." },
  { lang: "py", re: /NoneType/i, title: "Something is None", what: "<code>None</code> means \"nothing\". Usually a function was meant to give back a value but has no <code>return</code>.", fix: "Check the function the value came from, and make sure it returns it." },
  { lang: "py", re: /object is not callable/i, title: "Called something that isn't a function", what: "You put <code>()</code> after a value that can't be run, such as a number or a string.", fix: "Check the name: did a variable overwrite a function with the same name?" },
  { lang: "py", re: /NameError/i, title: "Python doesn't know that name", what: "A variable or function is used before it exists, or its spelling doesn't match where it was made (capitals count).", fix: "Check the spelling, and make sure it's defined above where you use it." },
  { lang: "py", re: /KeyError/i, title: "That key isn't in the dictionary", what: "You looked up a key the dictionary doesn't have. The error shows the key it tried.", fix: "Compare the key you used with the keys that exist: spelling, capitals, and whether you used a method without <code>()</code>." },
  { lang: "py", re: /IndexError/i, title: "Index out of range", what: "You asked for a position the list doesn't have. A list of 5 items has positions 0 to 4.", fix: "Check loop limits and <code>range()</code> ends, usually off by one." },
  { lang: "py", re: /AttributeError/i, title: "That value has no such attribute", what: "You used <code>.something</code> on a value that doesn't have it, often because the value isn't the type you think (like None).", fix: "Print the value and its type: <code>print(type(x), x)</code>." },
  { lang: "py", re: /ZeroDivisionError/i, title: "Division by zero", what: "Something was divided by 0, often an empty list's length.", fix: "Check the empty case before dividing." },
  { lang: "py", re: /ValueError/i, title: "Right type, wrong value", what: "The value has the right type but can't be used, for example <code>int(\"abc\")</code>.", fix: "Print the value just before the line that fails." },
  { lang: "js", re: /Assignment to constant/i, title: "Changing a const", what: "<code>const</code> variables can never be reassigned.", fix: "Declare it with <code>let</code> if its value needs to change." },
  { lang: "js", re: /Cannot read propert(y|ies) of undefined|undefined is not an object|of null/i, title: "Reaching into undefined", what: "You used <code>.something</code> or <code>[i]</code> on a value that doesn't exist, often one step past the end of an array (indexes run 0 to length − 1).", fix: "Check loop limits (<code>&lt;</code> vs <code>&lt;=</code>) and log the value before the line." },
  { lang: "js", re: /is not a function/i, title: "Called something that isn't a function", what: "The name before <code>()</code> isn't a function, often a typo or a method that doesn't exist on that type.", fix: "Check the spelling and log the value's type with <code>typeof</code>." },
  { lang: "js", re: /ReferenceError|is not defined/i, title: "That name doesn't exist", what: "A variable or function is used but was never declared, or it's spelled differently.", fix: "Declare it with <code>let</code>/<code>const</code>, and check the spelling and capitals." },
  { lang: "js", re: /SyntaxError/i, title: "JavaScript can't read the code", what: "A bracket, brace, quote or comma is missing or extra, so the program can't start.", fix: "Check that every <code>(</code> and <code>{</code> has a partner." },
  { lang: "cpp", re: /Compile error/i, title: "The compiler is confused", what: "C++ checks the whole program before running it. The line it names is where it got lost; the real mistake is often a missing <code>;</code> or brace at the end of the line before.", fix: "Look at the end of the previous line first." },
  { lang: "cpp", re: /outside the array/i, title: "Array index out of bounds", what: "An array of N items has indexes 0 to N − 1. Real C++ wouldn't stop you; it would read junk memory. This till catches it.", fix: "Check the loop condition: usually <code>i &lt; N</code>, not <code>i &lt;= N</code>." },
  { lang: "cpp", re: /Overflow/i, title: "The number is too big for its type", what: "An <code>int</code> holds up to about 2.1 billion. Real C++ would silently wrap to a negative number.", fix: "Use <code>long long</code>, and convert before multiplying: <code>(long long)a * b</code>." },
  { lang: "cpp", re: /before it was given a value/i, title: "Variable used before it has a value", what: "A variable was declared without a starting value, then used. In real C++ it would contain random junk.", fix: "Give it a value when you declare it, like <code>int total = 0;</code>." },
  { lang: "any", re: /TimeoutError|ran for too long|Time limit/i, title: "Infinite loop", what: "The code ran too long, which almost always means a loop whose condition never becomes false.", fix: "Check that the loop variable changes every time round, and moves toward the exit condition." }
];

export const SITUATIONS = {
  wrongOutput: { title: "It runs, but prints the wrong thing", what: "No crash, so the grammar is fine; the logic isn't. Compare <b>Printed</b> with <b>Expected</b> character by character.", fix: "Work out by hand what each line should produce, or add a temporary print inside the loop to watch values change." },
  checkFailed: { title: "A check failed", what: "Your code ran, but one of the till's tests got a different answer from the one it expected. The message under the check shows what it got.", fix: "Try that check's input in your head (or in the Playground) and follow it line by line." },
  passed: { title: "Paid in full", what: "Everything passed. Read the receipt's explanation once more: knowing <i>why</i> it broke is the part you keep.", fix: "Try the same idea in the Playground with your own example." }
};

export function explainResult(lang, r, ok, stdoutWanted) {
  if (!r) return null;
  if (ok) return SITUATIONS.passed;
  if (r.error) {
    const e = ERRORS.find(x => (x.lang === lang || x.lang === "any") && x.re.test(r.error));
    return e || { title: "An error stopped the program", what: "The message names what went wrong and, usually, the line.", fix: "Read the message from the end and look at the highlighted line." };
  }
  const failed = (r.tests || []).find(t => !t.pass);
  if (stdoutWanted && failed == null) return SITUATIONS.wrongOutput;
  if (failed) return SITUATIONS.checkFailed;
  return SITUATIONS.wrongOutput;
}
