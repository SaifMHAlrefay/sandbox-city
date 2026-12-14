const DISTRICTS = [
  { id: "souk", tier: 1, name: "The Souk", lang: "Python", topic: "First words: print, types, if, loops", color: "#d9603b" },
  { id: "marina", tier: 2, name: "The Marina", lang: "Python", topic: "Functions, ranges, lists and dictionaries", color: "#2f7fc1" },
  { id: "downtown", tier: 3, name: "Downtown", lang: "JavaScript", topic: "A new language: let, types, sorting, async", color: "#e0a422" },
  { id: "factory", tier: 4, name: "The Factory", lang: "C++", topic: "Close to the metal: compiling, number types, arrays, overflow", color: "#86913a" },
  { id: "island", tier: 5, name: "The Island", lang: "Python", topic: "The traps seniors still fall into", color: "#13897f" },
  { id: "skyline", tier: 6, name: "The Skyline", lang: "Python, JS + C++", topic: "Real debugging: several bugs, one spec", color: "#1d1b26" }
];

const REWARD = { 1: 10, 2: 20, 3: 35, 4: 50, 5: 70, 6: 120 };

const RANKS = [
  [0, "Tourist"], [30, "Intern"], [90, "Junior Dev"], [220, "Mid-level Dev"],
  [450, "Senior Dev"], [800, "Staff Engineer"], [1100, "Principal Engineer"]
];

const LESSONS = {
  pay: { title: "How paying works here", body: "Every till in Sandbox City runs on code, and every till is broken. You pay by fixing it. Read the error, find the line it points to, change as little as you can, then press <b>Run &amp; pay</b>. If the checks go green, you're paid up.", ex: "" },
  print: { title: "print() and strings", body: "<code>print()</code> shows whatever is inside its brackets. Text goes in quotes, which makes it a <i>string</i>. Brackets and quotes always come in pairs: every <code>(</code> needs a <code>)</code>.", ex: 'print("Salaam!")\nprint("2 + 2 =", 2 + 2)' },
  types: { title: "Types: text vs numbers", body: "<code>\"6\"</code> is text (a <code>str</code>), <code>6</code> is a number (an <code>int</code>). <code>+</code> adds numbers and joins text, but Python refuses to mix them. Convert with <code>str()</code>, or use an f-string, which drops values straight into text.", ex: 'age = 21\nprint("Age: " + str(age))\nprint(f"Age: {age}")' },
  compare: { title: "= stores, == compares", body: "One equals sign puts a value <i>into</i> a variable. Two equals signs <i>ask</i> whether two things are the same and answer True or False. An <code>if</code> needs a question, so it needs <code>==</code>.", ex: 'drink = "karak"      # store\nif drink == "karak":  # compare\n    print("Good choice")' },
  indent: { title: "Loops and indentation", body: "A <code>for</code> loop repeats the lines <i>indented underneath it</i>. Python uses those spaces (usually 4) to know what's inside the loop, so they aren't decoration: they're grammar.", ex: 'for n in [1, 2, 3]:\n    print(n)   # inside the loop\nprint("done")  # after the loop' },
  ret: { title: "return hands a value back", body: "A function does its work in private. Unless it says <code>return</code>, the caller gets <code>None</code>, Python's word for nothing. Calculating a value isn't the same as giving it back.", ex: 'def double(x):\n    return x * 2\n\nprint(double(4))  # 8' },
  range: { title: "range() stops early", body: "<code>range(a, b)</code> counts from <code>a</code> up to <i>but not including</i> <code>b</code>. This off-by-one is the most common bug in all of programming. To include <code>n</code>, go to <code>n + 1</code>.", ex: 'list(range(1, 4))  # [1, 2, 3]\nlist(range(1, 5))  # [1, 2, 3, 4]' },
  acc: { title: "Accumulators", body: "To total things up in a loop, start a variable at 0 and <i>add to it</i> each time round. <code>total = x</code> throws away what you had; <code>total += x</code> keeps it and adds.", ex: 'total = 0\nfor price in [5, 10, 20]:\n    total += price\nprint(total)  # 35' },
  methods: { title: "Methods need ()", body: "<code>name.lower</code> is the method itself, like a recipe. <code>name.lower()</code> actually <i>runs</i> it and gives you the result. Forgetting the brackets is a classic silent bug.", ex: 'name = "DELUXE"\nprint(name.lower())  # deluxe' },
  letconst: { title: "JavaScript: let vs const", body: "Welcome to JavaScript. Statements end with <code>;</code>, blocks use <code>{ }</code>, and you print with <code>console.log()</code>. Variables are declared: <code>const</code> can never be reassigned, <code>let</code> can.", ex: 'let score = 10;\nscore = score + 5;  // fine\nconst name = "Nova";\n// name = "Max";  // TypeError' },
  jstypes: { title: "JavaScript types and ===", body: "<code>42</code> and <code>\"42\"</code> are different types. <code>===</code> and <code>.includes()</code> compare strictly, so a number never matches a string. Convert one side first with <code>String()</code> or <code>Number()</code>.", ex: '42 === "42"          // false\nString(42) === "42"  // true\n["1","2"].includes(2) // false' },
  sort: { title: "sort() sorts as text", body: "Without instructions, JavaScript's <code>sort()</code> turns everything into text and sorts alphabetically, so <code>\"1000\"</code> comes before <code>\"25\"</code>. Give it a compare function for numbers.", ex: '[100, 25, 9].sort()                // [100, 25, 9]\n[100, 25, 9].sort((a, b) => a - b) // [9, 25, 100]' },
  async: { title: "async and await", body: "An <code>async</code> function returns a <i>Promise</i>: an IOU for a value that arrives later. To get the value itself, <code>await</code> it. Adding a Promise to a number gives you garbage text, not a sum.", ex: 'async function getAge() { return 30; }\nconst age = await getAge(); // 30\n// getAge() + 1 -> "[object Promise]1"' },
  cppbasics: { title: "C++: a compiled language", body: "C++ is <i>compiled</i>: the whole program is checked and translated to machine code before anything runs. Every program starts in <code>main()</code>, every statement ends with <code>;</code>, and you print with <code>cout &lt;&lt;</code>. When a <code>;</code> is missing, the compiler usually complains about the <i>next</i> line.", ex: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hi" << endl;\n    return 0;\n}' },
  intdiv: { title: "int / int throws away the fraction", body: "In C++ every variable has a fixed type. Dividing two <code>int</code>s gives an <code>int</code>, so <code>31 / 4</code> is <code>7</code>, and storing it in a <code>double</code> afterwards can't bring the .75 back. Make one side a <code>double</code> <i>before</i> dividing.", ex: 'int a = 31, b = 4;\ndouble x = a / b;          // 7\ndouble y = (double)a / b;  // 7.75\ndouble z = a / 4.0;        // 7.75' },
  bounds: { title: "Arrays have no guard rails", body: "An array of 5 items has indexes 0 to 4. Real C++ will happily read <code>laps[5]</code> anyway, getting whatever junk is in memory next door. That's called <i>undefined behaviour</i>, and it causes some of the worst bugs in the world. This till catches it for you; a real compiler won't.", ex: 'double laps[5];   // laps[0] ... laps[4]\nfor (int i = 0; i < 5; i++) { ... }' },
  overflow: { title: "Integers have a maximum", body: "An <code>int</code> holds up to 2,147,483,647. Go past it and real C++ wraps round to a huge negative number without a word. Use <code>long long</code> (up to about 9.2 quintillion) for big totals, and convert <i>before</i> multiplying, because <code>int * int</code> is still calculated as an int.", ex: 'int a = 50000, b = 50000;\nlong long bad  = a * b;            // overflows first\nlong long good = (long long)a * b; // 2500000000' },
  cppdebug: { title: "Debugging C++ under pressure", body: "Three rules catch most C++ bugs. Arrays start at 0. Every <code>case</code> in a <code>switch</code> needs a <code>break</code>, or it <i>falls through</i> into the next one. And check your comparisons against the spec: \"under 300\" is <code>&lt; 300</code>, not <code>&lt;= 300</code>.", ex: 'switch (gear) {\n    case 1: cout << "one"; break;\n    case 2: cout << "two"; break;\n}' },
  mutiter: { title: "Never edit a list while looping over it", body: "Removing items from a list you're looping over makes the loop skip the item that slides into the gap. Build a new list instead, or loop over a copy.", ex: 'nums = [1, 2, 3, 4]\nodds = [n for n in nums if n % 2]\n# or: for n in nums[:]: ...' },
  mutdef: { title: "Mutable default arguments", body: "A default value like <code>bag=[]</code> is created <i>once</i>, when the function is defined, and then shared by every call. Use <code>None</code> as the default and create the list inside.", ex: 'def add(item, bag=None):\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag' },
  closure: { title: "Closures look up variables late", body: "A lambda defined inside a loop doesn't remember the loop variable's value; it remembers the <i>variable</i>, and reads it when called, long after the loop finished. Freeze the value with a default argument.", ex: 'fs = [lambda x, k=k: x * k for k in (1, 2, 3)]\nprint(fs[0](10))  # 10, not 30' },
  classattr: { title: "Class vs instance attributes", body: "Anything written directly in the class body is shared by <i>every</i> object of that class. Anything set on <code>self</code> in <code>__init__</code> belongs to one object. Lists you plan to change belong on <code>self</code>.", ex: 'class Room:\n    def __init__(self):\n        self.items = []  # one list per room' },
  specs: { title: "Debugging against a spec", body: "Up here, there's more than one bug. Read the rules in the comments, then test one rule at a time. Read each failing check's message: it tells you what you got versus what was expected. Fix one thing, rerun, repeat.", ex: '# add a print to see inside:\nprint("subtotal so far:", subtotal)' },
  tracejs: { title: "Tracing undefined", body: "<code>Cannot read properties of undefined</code> means you reached for something that isn't there, often one step past the end of an array. Arrays run from index 0 to <code>length - 1</code>. Also check that you're adding numbers, not arrays.", ex: 'const a = [5, 6];\na[2]           // undefined\n[1, 2].reduce((s, x) => s + x, 0) // 3' },
  invariant: { title: "Loops must make progress", body: "If a loop's variables can stop changing, it runs forever. In a binary search, every step must shrink the window between <code>lo</code> and <code>hi</code>. Decide whether <code>hi</code> is included or excluded, then stay consistent.", ex: '# hi excluded: search ids[lo:hi]\nlo = mid + 1   # mid already checked\nhi = mid       # excluded, so not mid - 1' }
};

const PLACES = [
  // ---------- Tier 1: The Souk ----------
  {
    id: "barber", d: "souk", name: "Fade Factory", kind: "Barbershop", lang: "py", lesson: "print",
    npc: "Hamza, the barber", line: "Fresh fade? Sure. But the card machine won't even boot. Fix its welcome message and we're square.",
    code: '# Card machine start-up message\nprint("Hello, World!"\n',
    stdout: "Hello, World!",
    tests: [],
    hints: ["Python says something about the line never closing. Look at the end of line 2.", "Every ( needs a matching ).", 'Line 2 should be: print("Hello, World!")'],
    solution: '# Card machine start-up message\nprint("Hello, World!")\n',
    explain: "The opening bracket was never closed, so Python couldn't tell where the instruction ended. That's a <b>SyntaxError</b>: the code isn't grammatically valid, so nothing runs at all.",
    must: ["print\\(\\s*[\"']Hello, World!\\s*[\"']\\s*\\)"]
  },
  {
    id: "karak", d: "souk", name: "Chai Corner", kind: "Karak stall", lang: "py", lesson: "types",
    npc: "Auntie Mariam", line: "Two karaks, habibi. My receipt printer just shouts TypeError at me. Make it print the total.",
    code: 'cups = 2\nprice_per_cup = 3\ntotal = cups * price_per_cup\nprint("Your total is " + total + " coins")\n',
    stdout: "Your total is 6 coins",
    tests: [],
    hints: ["The error is a TypeError on line 4: two different types met.", "\"Your total is \" is text, total is a number. + can't join them.", 'Use str(total), or an f-string: print(f"Your total is {total} coins")'],
    solution: 'cups = 2\nprice_per_cup = 3\ntotal = cups * price_per_cup\nprint(f"Your total is {total} coins")\n',
    explain: "You can't glue a string and an int together with <b>+</b>. Converting with <code>str()</code> or using an <b>f-string</b> turns the number into text first.",
    must: ["str\\(\\s*total\\s*\\)|f[\"'][^\"']*\\{\\s*total\\s*\\}|,\\s*total\\s*,"]
  },
  {
    id: "shawarma", d: "souk", name: "Shawarma Station", kind: "Street food", lang: "py", lesson: "compare",
    npc: "Chef Rami", line: "My order screen crashes before it even asks. One shawarma, extra garlic, if you can fix it.",
    code: 'order = "shawarma"\n\nif order = "shawarma":\n    print("One shawarma coming up!")\nelse:\n    print("We only sell shawarma.")\n',
    stdout: "One shawarma coming up!",
    tests: [],
    hints: ["Look at the if on line 3. Is it asking a question or giving an order?", "= stores a value. Comparing needs something else.", 'Line 3 should be: if order == "shawarma":'],
    solution: 'order = "shawarma"\n\nif order == "shawarma":\n    print("One shawarma coming up!")\nelse:\n    print("We only sell shawarma.")\n',
    explain: "<code>=</code> assigns, <code>==</code> compares. An <code>if</code> needs a True/False question, so Python rejected the assignment as a SyntaxError.",
    must: ["if\\s+order\\s*==\\s*[\"']shawarma[\"']"]
  },
  {
    id: "laundry", d: "souk", name: "Spin Cycle", kind: "Laundromat", lang: "py", lesson: "indent",
    npc: "Mr. Okafor", line: "The machines are supposed to run every load in the list. Instead: IndentationError. Fix it, wash free.",
    code: 'loads = ["whites", "darks", "towels"]\n\nfor load in loads:\nprint("Washing", load)\n',
    stdout: "Washing whites\nWashing darks\nWashing towels",
    tests: [],
    hints: ["Python expected an indented block after the for line.", "The line that should repeat must be pushed in under the loop.", "Put 4 spaces before print on line 4."],
    solution: 'loads = ["whites", "darks", "towels"]\n\nfor load in loads:\n    print("Washing", load)\n',
    explain: "In Python, indentation <i>is</i> the structure. The print had to sit inside the loop to run once per load.",
    must: ["\\n[ \\t]+print\\("]
  },
  // ---------- Tier 2: The Marina ----------
  {
    id: "gym", d: "marina", name: "Iron Temple", kind: "Gym", lang: "py", lesson: "ret",
    npc: "Coach Dana", line: "Day pass? My tracker says everyone burned None calories. That's not motivating anyone.",
    code: 'def calories_burned(minutes, rate):\n    minutes * rate\n\nburn = calories_burned(30, 10)\nprint("You burned", burn, "calories")\n',
    stdout: "You burned 300 calories",
    tests: [{ name: "45 min at rate 8 gives 360", code: "r = calories_burned(45, 8)\nassert r == 360, f'got {r!r}'" }],
    hints: ["The function calculates something... and then what happens to it?", "Without return, a function hands back None.", "Line 2 should be: return minutes * rate"],
    solution: 'def calories_burned(minutes, rate):\n    return minutes * rate\n\nburn = calories_burned(30, 10)\nprint("You burned", burn, "calories")\n',
    explain: "The multiplication happened, but the result was thrown away. <code>return</code> is how a function hands its answer back to whoever called it.",
    must: ["return\\s+(minutes\\s*\\*\\s*rate|rate\\s*\\*\\s*minutes)"]
  },
  {
    id: "cinema", d: "marina", name: "Starlight Cinema", kind: "Cinema", lang: "py", lesson: "range",
    npc: "Leila at the box office", line: "Seat 5 is booked, but the screen says it doesn't exist. Every last seat is missing.",
    code: 'def seat_numbers(n):\n    """Return the seat numbers 1, 2, ... n for the booking screen."""\n    return list(range(1, n))\n\nprint(seat_numbers(5))\n',
    stdout: "[1, 2, 3, 4, 5]",
    tests: [
      { name: "a 1-seat row has seat 1", code: "r = seat_numbers(1)\nassert r == [1], f'got {r}'" },
      { name: "100 seats ends at 100", code: "r = seat_numbers(100)\nassert len(r) == 100 and r[-1] == 100, f'got {len(r)} seats, last is {r[-1] if r else None}'" }
    ],
    hints: ["Compare what's printed with what should be printed. What's missing?", "range(a, b) stops just before b.", "Use range(1, n + 1)."],
    solution: 'def seat_numbers(n):\n    """Return the seat numbers 1, 2, ... n for the booking screen."""\n    return list(range(1, n + 1))\n\nprint(seat_numbers(5))\n',
    explain: "<code>range(1, n)</code> stops at n − 1. This <b>off-by-one</b> error has a name because everyone makes it. The end of a range is excluded.",
    must: ["range\\(\\s*1\\s*,\\s*n\\s*\\+\\s*1\\s*\\)"]
  },
  {
    id: "books", d: "marina", name: "Dog-Ear Books", kind: "Bookshop", lang: "py", lesson: "acc",
    npc: "Mr. Haddad", line: "Loyal customers earn a point for every 10 coins. Lately everyone has the points of only their last purchase.",
    code: 'def loyalty_points(purchases):\n    """1 point for every full 10 coins, counted per purchase."""\n    total = 0\n    for amount in purchases:\n        total = amount // 10\n    return total\n\nprint(loyalty_points([25, 40, 99]))\n',
    stdout: "15",
    tests: [
      { name: "no purchases, no points", code: "r = loyalty_points([])\nassert r == 0, f'got {r}'" },
      { name: "three 10s make 3 points", code: "r = loyalty_points([10, 10, 10])\nassert r == 3, f'got {r}'" }
    ],
    hints: ["Expected 2 + 4 + 9 = 15. Which number does it actually give, and where is that from?", "Each loop overwrites total instead of adding to it.", "Line 5 should be: total += amount // 10"],
    solution: 'def loyalty_points(purchases):\n    """1 point for every full 10 coins, counted per purchase."""\n    total = 0\n    for amount in purchases:\n        total += amount // 10\n    return total\n\nprint(loyalty_points([25, 40, 99]))\n',
    explain: "<code>total = ...</code> replaced the running total every time, so only the last purchase counted. <code>+=</code> adds to it. (And <code>//</code> is whole-number division: 25 // 10 is 2.)",
    must: ["total\\s*\\+=\\s*amount\\s*//\\s*10|total\\s*=\\s*total\\s*\\+"]
  },
  {
    id: "carwash", d: "marina", name: "Bubble Bay", kind: "Car wash", lang: "py", lesson: "methods",
    npc: "Tariq", line: "Customers type 'Deluxe', 'DELUXE', whatever. The price lookup was meant to handle that. It doesn't.",
    code: 'PRICES = {"basic": 20, "deluxe": 45, "ceramic": 120}\n\ndef wash_price(package):\n    """Accept any capitalisation: \'Deluxe\', \'BASIC\', ..."""\n    return PRICES[package.lower]\n\nprint(wash_price("Deluxe"))\n',
    stdout: "45",
    tests: [
      { name: "CERAMIC costs 120", code: "r = wash_price('CERAMIC')\nassert r == 120, f'got {r}'" },
      { name: "basic costs 20", code: "r = wash_price('basic')\nassert r == 20, f'got {r}'" }
    ],
    hints: ["The KeyError shows the key it tried. Does that look like a word?", "package.lower is the method itself, not its result.", "Call it: package.lower()"],
    solution: 'PRICES = {"basic": 20, "deluxe": 45, "ceramic": 120}\n\ndef wash_price(package):\n    """Accept any capitalisation: \'Deluxe\', \'BASIC\', ..."""\n    return PRICES[package.lower()]\n\nprint(wash_price("Deluxe"))\n',
    explain: "Without <code>()</code> the dictionary was asked for the <i>method object</i> as a key, which obviously isn't there. Brackets run the method and give you the lowercase text.",
    must: ["\\.lower\\(\\)"]
  },
  // ---------- Tier 3: Downtown (JavaScript) ----------
  {
    id: "burger", d: "downtown", name: "Stack Burger", kind: "Burger joint", lang: "js", lesson: "letconst",
    npc: "Jess on the till", line: "New system, new language. It's meant to add the delivery fee and it just throws TypeError.",
    code: 'const total = 25;\ntotal = total + 5; // add delivery fee\nconsole.log("Total: " + total);\n',
    stdout: "Total: 30",
    tests: [],
    hints: ["The error says you assigned to a constant variable.", "const means it can never be reassigned.", "Declare it with let on line 1."],
    solution: 'let total = 25;\ntotal = total + 5; // add delivery fee\nconsole.log("Total: " + total);\n',
    explain: "<code>const</code> locks a variable to its first value. A value that changes, like a running total, needs <code>let</code>.",
    must: ["let\\s+total\\s*=\\s*25|const\\s+total\\s*=\\s*(25\\s*\\+\\s*5|30)"]
  },
  {
    id: "sneakers", d: "downtown", name: "Sole Society", kind: "Sneaker store", lang: "js", lesson: "jstypes",
    npc: "Kai", line: "Size 42 is on the shelf. I can see it. The stock checker swears it isn't.",
    code: '// The warehouse sends sizes as text; the app sends the size as a number.\nfunction inStock(size, sizes) {\n  return sizes.includes(size);\n}\n\nconsole.log(inStock(42, ["40", "42", "44"]));\n',
    stdout: "true",
    tests: [
      { name: "41 is not in stock", code: 'assert(inStock(41, ["40", "42"]) === false, "41 should be false");' },
      { name: "44 is in stock", code: 'assert(inStock(44, ["44"]) === true, "44 should be true");' }
    ],
    hints: ["Read the comment on line 1. What types are size and sizes?", "includes() compares strictly: 42 is not \"42\".", "Compare like with like: sizes.includes(String(size))"],
    solution: '// The warehouse sends sizes as text; the app sends the size as a number.\nfunction inStock(size, sizes) {\n  return sizes.includes(String(size));\n}\n\nconsole.log(inStock(42, ["40", "42", "44"]));\n',
    explain: "The number <code>42</code> and the string <code>\"42\"</code> are different values to a strict comparison. Data from different systems often disagrees on types, so convert at the boundary.",
    must: ["includes\\(\\s*(String\\(\\s*size\\s*\\)|size\\.toString\\(\\)|size\\s*\\+\\s*[\"']{2}|`\\$\\{size\\}`)\\s*\\)|map\\(\\s*Number\\s*\\)|==\\s*size|size\\s*=="]
  },
  {
    id: "arcade", d: "downtown", name: "Pixel Palace", kind: "Arcade", lang: "js", lesson: "sort",
    npc: "Tokens the arcade bot", line: "HIGH SCORE BOARD CORRUPTED. A SCORE OF 9 IS BEATING 1000. PLEASE ASSIST.",
    code: '// Show the 3 highest scores, biggest first.\nfunction topScores(scores) {\n  return scores.sort().reverse().slice(0, 3);\n}\n\nconsole.log(topScores([100, 25, 9, 1000, 300]));\n',
    stdout: null,
    tests: [
      { name: "top 3 of the board", code: 'const r = topScores([100, 25, 9, 1000, 300]);\nassert(JSON.stringify(r) === "[1000,300,100]", "got " + JSON.stringify(r));' },
      { name: "7, 80, 600", code: 'const r = topScores([7, 80, 600]);\nassert(JSON.stringify(r) === "[600,80,7]", "got " + JSON.stringify(r));' }
    ],
    hints: ["The scores come out in an order that would make sense... for words.", "sort() without arguments compares as text.", "Use scores.sort((a, b) => b - a).slice(0, 3)"],
    solution: '// Show the 3 highest scores, biggest first.\nfunction topScores(scores) {\n  return scores.sort((a, b) => b - a).slice(0, 3);\n}\n\nconsole.log(topScores([100, 25, 9, 1000, 300]));\n',
    explain: "JavaScript's default <code>sort()</code> converts to strings, so \"9\" beats \"1000\" because 9 > 1. A compare function <code>(a, b) => b - a</code> sorts numbers, biggest first.",
    must: ["sort\\(\\s*(\\(?\\s*\\w+\\s*,\\s*\\w+\\s*\\)?\\s*=>|function)"]
  },
  {
    id: "volt", d: "downtown", name: "Volt Electronics", kind: "Tech store", lang: "js", lesson: "async",
    npc: "Priya", line: "A charger and a laptop, and the checkout total reads '0[object Promise][object Promise]'. Not a price.",
    code: '// Prices come from the server, so getPrice is async.\nasync function getPrice(item) {\n  const catalog = { charger: 79, headphones: 449, laptop: 4200 };\n  return catalog[item];\n}\n\nasync function checkout(items) {\n  let total = 0;\n  for (const item of items) {\n    total += getPrice(item);\n  }\n  return total;\n}\n',
    stdout: null,
    tests: [
      { name: "charger + laptop = 4279", code: 'const r = await checkout(["charger", "laptop"]);\nassert(r === 4279, "got " + JSON.stringify(r));' },
      { name: "headphones alone = 449", code: 'const r = await checkout(["headphones"]);\nassert(r === 449, "got " + JSON.stringify(r));' }
    ],
    hints: ["What does an async function give back immediately?", "getPrice(item) is a Promise, not a number.", "Line 10: total += await getPrice(item);"],
    solution: '// Prices come from the server, so getPrice is async.\nasync function getPrice(item) {\n  const catalog = { charger: 79, headphones: 449, laptop: 4200 };\n  return catalog[item];\n}\n\nasync function checkout(items) {\n  let total = 0;\n  for (const item of items) {\n    total += await getPrice(item);\n  }\n  return total;\n}\n',
    explain: "Calling an async function gives you a Promise straight away. Adding it to a number turned everything into text. <code>await</code> waits for the real value.",
    must: ["await\\s+getPrice"]
  },
  // ---------- Tier 4: The Factory (C++) ----------
  {
    id: "torque", d: "factory", name: "Torque Works", kind: "Engine plant", lang: "cpp", lesson: "cppbasics",
    npc: "Foreman Petrova", line: "Engine 7 is built, but the line's computer won't even compile its start-up program. Nothing leaves this plant until it prints that it's ready.",
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Engine 7 ready" << endl\n    return 0;\n}\n',
    stdin: "", stdout: "Engine 7 ready",
    tests: [],
    hints: ["The compiler points at line 6, but line 6 looks fine. Look at the line before it.", "In C++ every statement ends with a semicolon.", "Line 5 should end with endl;"],
    solution: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Engine 7 ready" << endl;\n    return 0;\n}\n',
    explain: "Line 5 was missing its <code>;</code>, so the compiler read lines 5 and 6 as one statement and only got confused on line 6. In C++, always check the line <i>before</i> the one the error points at.",
    must: ["endl\\s*;"]
  },
  {
    id: "servo", d: "factory", name: "Servo Systems", kind: "Robotics lab", lang: "cpp", lesson: "intdiv",
    npc: "Dr. Mensah", line: "Our robot arm averages its joint angles to stay steady. It keeps rounding down, so the arm slowly droops. Very undignified for a robot.",
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int sum = 0;\n    for (int i = 0; i < n; i++) {\n        int angle;\n        cin >> angle;\n        sum += angle;\n    }\n    double average = sum / n;\n    cout << "Average angle: " << average << endl;\n    return 0;\n}\n',
    stdin: "4 7 8 8 8", stdout: "Average angle: 7.75",
    tests: [
      { name: "angles 1 and 2 average 1.5", stdin: "2 1 2", expect: "Average angle: 1.5" },
      { name: "1, 1, 1, 1, 2 average 1.2", stdin: "5 1 1 1 1 2", expect: "Average angle: 1.2" }
    ],
    hints: ["31 / 4 should be 7.75. What type are sum and n?", "int divided by int is an int, before it ever reaches the double.", "Line 13: double average = (double)sum / n;"],
    solution: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int sum = 0;\n    for (int i = 0; i < n; i++) {\n        int angle;\n        cin >> angle;\n        sum += angle;\n    }\n    double average = (double)sum / n;\n    cout << "Average angle: " << average << endl;\n    return 0;\n}\n',
    explain: "<code>sum / n</code> was calculated with two ints, so the fraction was chopped off <i>before</i> the result was stored in a double. Casting one side to <code>double</code> first keeps the decimals.",
    must: ["\\(\\s*double\\s*\\)\\s*sum|\\(\\s*double\\s*\\)\\s*n|static_cast\\s*<\\s*double\\s*>|double\\s+sum"]
  },
  {
    id: "apex", d: "factory", name: "Apex Racing", kind: "F1 garage", lang: "cpp", lesson: "bounds",
    npc: "Race engineer Sofia", line: "The timing screen should show our fastest lap. Instead it reads off the end of the data. In a real car this kind of bug doesn't crash, it lies.",
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    double laps[5] = {81.2, 80.9, 80.4, 80.7, 81.0};\n    double best = laps[0];\n    for (int i = 1; i <= 5; i++) {\n        if (laps[i] < best) {\n            best = laps[i];\n        }\n    }\n    cout << "Fastest lap: " << best << endl;\n    return 0;\n}\n',
    stdin: "", stdout: "Fastest lap: 80.4",
    tests: [],
    hints: ["The array has 5 laps. Which indexes do they live at?", "laps[5] would be the sixth lap. There isn't one.", "Line 7: for (int i = 1; i < 5; i++)"],
    solution: '#include <iostream>\nusing namespace std;\n\nint main() {\n    double laps[5] = {81.2, 80.9, 80.4, 80.7, 81.0};\n    double best = laps[0];\n    for (int i = 1; i < 5; i++) {\n        if (laps[i] < best) {\n            best = laps[i];\n        }\n    }\n    cout << "Fastest lap: " << best << endl;\n    return 0;\n}\n',
    explain: "Indexes run 0 to 4, so <code>i &lt;= 5</code> reached <code>laps[5]</code>. Real C++ wouldn't have stopped you: it would quietly read whatever bytes sit after the array, and the screen might have shown a 3-second lap. That's <b>undefined behaviour</b>.",
    must: ["i\\s*<\\s*5"]
  },
  {
    id: "gale", d: "factory", name: "Gale Turbines", kind: "Wind farm control room", lang: "cpp", lesson: "overflow",
    npc: "Operator Chen", line: "900 turbines, a good windy day, and the daily report says we made a negative amount of power. Head office has questions.",
    code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Each turbine makes 2,500,000 watt-hours a day.\n    int turbines = 900;\n    int whPerTurbine = 2500000;\n    int total = turbines * whPerTurbine;\n    cout << "Farm output: " << total << " Wh" << endl;\n    return 0;\n}\n',
    stdin: "", stdout: "Farm output: 2250000000 Wh",
    tests: [],
    hints: ["900 x 2,500,000 is 2.25 billion. What's the biggest number an int can hold?", "total needs a bigger type, and so does the multiplication itself.", "Line 8: long long total = (long long)turbines * whPerTurbine;"],
    solution: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Each turbine makes 2,500,000 watt-hours a day.\n    int turbines = 900;\n    int whPerTurbine = 2500000;\n    long long total = (long long)turbines * whPerTurbine;\n    cout << "Farm output: " << total << " Wh" << endl;\n    return 0;\n}\n',
    explain: "2.25 billion doesn't fit in an <code>int</code> (max about 2.15 billion). Real C++ would have wrapped round to <b>−2,044,967,296</b> without warning. You need <code>long long</code> <i>and</i> to convert before multiplying, since <code>int * int</code> overflows before the result is stored.",
    must: ["long\\s+long\\s+total", "\\(\\s*long\\s+long\\s*\\)|static_cast\\s*<\\s*long\\s+long\\s*>|long\\s+long\\s+(turbines|whPerTurbine)"]
  },
  // ---------- Tier 5: The Island ----------
  {
    id: "spa", d: "island", name: "Tide Spa", kind: "Spa", lang: "py", lesson: "mutiter",
    npc: "Noor at reception", line: "I clear cancelled bookings every night. Somehow a cancelled one is always left behind.",
    code: 'def remove_cancelled(bookings):\n    """Remove every booking whose status is \'cancelled\'. Return the list."""\n    for b in bookings:\n        if b["status"] == "cancelled":\n            bookings.remove(b)\n    return bookings\n',
    stdout: null,
    tests: [
      { name: "two cancelled in a row", code: "r = remove_cancelled([{'id': 1, 'status': 'cancelled'}, {'id': 2, 'status': 'cancelled'}, {'id': 3, 'status': 'ok'}])\nids = [b['id'] for b in r]\nassert ids == [3], f'left: {ids}'" },
      { name: "nothing cancelled", code: "r = remove_cancelled([{'id': 7, 'status': 'ok'}, {'id': 8, 'status': 'ok'}])\nids = [b['id'] for b in r]\nassert ids == [7, 8], f'left: {ids}'" }
    ],
    hints: ["It only fails when two cancelled bookings sit next to each other. Why would neighbours matter?", "Removing an item shifts the rest left, and the loop's position moves on past the one that slid in.", "Return a new list: return [b for b in bookings if b[\"status\"] != \"cancelled\"]"],
    solution: 'def remove_cancelled(bookings):\n    """Remove every booking whose status is \'cancelled\'. Return the list."""\n    return [b for b in bookings if b["status"] != "cancelled"]\n',
    explain: "The loop walks by position. Removing item 0 slides item 1 into position 0, and the loop moves on to position 1, skipping it. Filtering into a new list avoids the whole problem.",
    must: ["for\\s+\\w+\\s+in\\s+(list\\(bookings\\)|bookings\\[:\\]|bookings\\.copy\\(\\))|\\[\\s*\\w+\\s+for\\s+\\w+\\s+in\\s+bookings\\s+if"]
  },
  {
    id: "boutique", d: "island", name: "Maison Kai", kind: "Boutique", lang: "py", lesson: "mutdef",
    npc: "Madame Kai", line: "A client opened a new bag and found someone else's scarf in it. At these prices. Unacceptable.",
    code: 'def add_to_bag(item, bag=[]):\n    """Start a fresh bag unless an existing one is passed in."""\n    bag.append(item)\n    return bag\n',
    stdout: null,
    tests: [
      { name: "first client gets a fresh bag", code: "r = add_to_bag('scarf')\nassert r == ['scarf'], f'got {r}'" },
      { name: "second client gets a fresh bag", code: "r = add_to_bag('watch')\nassert r == ['watch'], f'got {r}'" },
      { name: "existing bag is kept", code: "r = add_to_bag('ring', ['belt'])\nassert r == ['belt', 'ring'], f'got {r}'" }
    ],
    hints: ["The first call works. The second call remembers the first. Where could that memory live?", "The default [] is built once, when def runs, and shared by every call.", "Use bag=None, then inside: if bag is None: bag = []"],
    solution: 'def add_to_bag(item, bag=None):\n    """Start a fresh bag unless an existing one is passed in."""\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag\n',
    explain: "Default values are evaluated once. That single list was shared by every caller who didn't pass their own. <code>None</code> as a sentinel gives each call a new list.",
    must: ["bag\\s*=\\s*None"]
  },
  {
    id: "yacht", d: "island", name: "Azure Yacht Club", kind: "Yacht club", lang: "py", lesson: "closure",
    npc: "Commodore Vance", line: "Silver, gold and platinum members all get the platinum discount. The accountants are furious.",
    code: 'def make_discounts():\n    """Silver 10% off, gold 20% off, platinum 30% off."""\n    rules = []\n    for pct in [10, 20, 30]:\n        rules.append(lambda price: price * (100 - pct) / 100)\n    return rules\n\nsilver, gold, platinum = make_discounts()\n',
    stdout: null,
    tests: [
      { name: "silver pays 900 of 1000", code: "r = silver(1000)\nassert r == 900, f'got {r}'" },
      { name: "gold pays 800 of 1000", code: "r = gold(1000)\nassert r == 800, f'got {r}'" },
      { name: "platinum pays 700 of 1000", code: "r = platinum(1000)\nassert r == 700, f'got {r}'" }
    ],
    hints: ["When is pct actually read: when the lambda is created, or when it's called?", "By the time anyone calls a rule, the loop is over and pct is 30.", "Freeze it: lambda price, pct=pct: price * (100 - pct) / 100"],
    solution: 'def make_discounts():\n    """Silver 10% off, gold 20% off, platinum 30% off."""\n    rules = []\n    for pct in [10, 20, 30]:\n        rules.append(lambda price, pct=pct: price * (100 - pct) / 100)\n    return rules\n\nsilver, gold, platinum = make_discounts()\n',
    explain: "All three lambdas pointed at the same <code>pct</code> variable, which ended at 30. A default argument copies the value at creation time. This is called <b>late binding</b>.",
    must: ["pct\\s*=\\s*pct|partial"]
  },
  {
    id: "hotel", d: "island", name: "The Meridian Grand", kind: "Five-star hotel", lang: "py", lesson: "classattr",
    npc: "Mr. Laurent, concierge", line: "I add a jacuzzi to suite 101 and suddenly every suite in the building has one. Our system is very generous.",
    code: 'class Suite:\n    amenities = []\n\n    def __init__(self, number):\n        self.number = number\n\n    def add_amenity(self, item):\n        self.amenities.append(item)\n',
    stdout: null,
    tests: [
      { name: "suite 102 stays empty", code: "a = Suite(101)\nb = Suite(102)\na.add_amenity('jacuzzi')\nassert b.amenities == [], f'suite 102 has {b.amenities}'" },
      { name: "suite 101 keeps its jacuzzi", code: "a = Suite(101)\na.add_amenity('jacuzzi')\nassert a.amenities == ['jacuzzi'], f'suite 101 has {a.amenities}'" }
    ],
    hints: ["Where does the amenities list live: on each suite, or on the class?", "A list in the class body is one list shared by every Suite.", "Delete line 2 and add self.amenities = [] inside __init__."],
    solution: 'class Suite:\n    def __init__(self, number):\n        self.number = number\n        self.amenities = []\n\n    def add_amenity(self, item):\n        self.amenities.append(item)\n',
    explain: "<code>amenities = []</code> in the class body is a <b>class attribute</b>: one list shared by all suites. Setting it on <code>self</code> in <code>__init__</code> gives each suite its own.",
    must: ["self\\.amenities\\s*=\\s*\\[\\]"]
  },
  // ---------- Tier 6: The Skyline ----------
  {
    id: "lumiere", d: "skyline", name: "Lumière", kind: "Three-Michelin-star restaurant", lang: "py", lesson: "specs",
    npc: "Maître d' Céline", line: "Monsieur, our billing system has three faults. Tonight's guests will not be overcharged, nor undercharged. Read the house rules and fix every one.",
    code: '# Lumiere billing. House rules:\n#  - every guest has the tasting menu (650)\n#  - wine pairing is optional (+390 per guest)\n#  - tables of 6 or more pay 10% service, smaller tables 7%\n#  - 5% VAT is applied AFTER service\n\nMENU = 650\nPAIRING = 390\n\ndef bill(guests):\n    """guests: list like [{"name": "Sara", "pairing": True}, ...]"""\n    subtotal = 0\n    for g in guests:\n        subtotal += MENU\n        if g["pairing"]:\n            subtotal =+ PAIRING\n    service = 0.10 if len(guests) > 6 else 0.07\n    total = subtotal * service\n    total = total * 1.05\n    return round(total, 2)\n\nprint(bill([{"name": "Sara", "pairing": True}, {"name": "Omar", "pairing": False}]))\n',
    stdout: null,
    tests: [
      { name: "rule 1: one guest, no wine", code: "r = bill([{'name': 'A', 'pairing': False}])\nassert abs(r - 730.275) < 0.01, f'expected 730.28, got {r}'" },
      { name: "rule 2: wine pairing adds 390", code: "r = bill([{'name': 'A', 'pairing': True}, {'name': 'B', 'pairing': False}])\nassert abs(r - 1898.715) < 0.01, f'expected 1898.72, got {r}'" },
      { name: "rule 3: table of 6 pays 10%", code: "r = bill([{'name': str(i), 'pairing': False} for i in range(6)])\nassert abs(r - 4504.5) < 0.01, f'expected 4504.5, got {r}'" },
      { name: "rule 3: table of 5 pays 7%", code: "r = bill([{'name': str(i), 'pairing': False} for i in range(5)])\nassert abs(r - 3651.375) < 0.01, f'expected 3651.38, got {r}'" }
    ],
    hints: ["There are three bugs. Start with rule 1: one guest, no wine. Is the service charge added to the bill, or does it replace it?", "Look very closely at line 16, character by character. And what does 'six or more' mean in code?", "Fixes: subtotal += PAIRING · len(guests) >= 6 · total = subtotal * (1 + service)"],
    solution: '# Lumiere billing. House rules:\n#  - every guest has the tasting menu (650)\n#  - wine pairing is optional (+390 per guest)\n#  - tables of 6 or more pay 10% service, smaller tables 7%\n#  - 5% VAT is applied AFTER service\n\nMENU = 650\nPAIRING = 390\n\ndef bill(guests):\n    """guests: list like [{"name": "Sara", "pairing": True}, ...]"""\n    subtotal = 0\n    for g in guests:\n        subtotal += MENU\n        if g["pairing"]:\n            subtotal += PAIRING\n    service = 0.10 if len(guests) >= 6 else 0.07\n    total = subtotal * (1 + service)\n    total = total * 1.05\n    return round(total, 2)\n\nprint(bill([{"name": "Sara", "pairing": True}, {"name": "Omar", "pairing": False}]))\n',
    explain: "Three classic bugs in one bill: <code>=+</code> is \"equals positive 390\", not \"plus equals\" (a typo Python happily runs); <code>&gt; 6</code> excluded tables of exactly six; and multiplying by 0.07 charged <i>only</i> the service instead of adding it. Real debugging is rarely one bug.",
    must: ["subtotal\\s*\\+=\\s*PAIRING", ">=\\s*6", "1\\s*\\+\\s*service"]
  },
  {
    id: "jet", d: "skyline", name: "SkyPort Private Terminal", kind: "Private jet terminal", lang: "js", lesson: "tracejs",
    npc: "Captain Idris", line: "The departure check crashes, and when it doesn't crash it clears overweight jets and lets expired passes board. I'd like all three fixed before wheels-up.",
    code: '// A flight may depart only if:\n//  - EVERY passenger has status "valid"\n//  - total baggage weight (kg) is at most maxBaggage\n// Each passenger: { name, status, bags: [kg, kg, ...] }\nfunction canDepart(passengers, maxBaggage) {\n  let weight = 0;\n  for (let i = 0; i <= passengers.length; i++) {\n    weight += passengers[i].bags;\n  }\n  const allValid = passengers.some(p => p.status === "valid");\n  if (!allValid) return { ok: false, reason: "invalid pass" };\n  if (weight > maxBaggage) return { ok: false, reason: "too heavy" };\n  return { ok: true, reason: "cleared" };\n}\n',
    stdout: null,
    tests: [
      { name: "normal flight clears", code: 'const r = canDepart([{ name: "Lina", status: "valid", bags: [12, 8] }, { name: "Yousef", status: "valid", bags: [20] }], 50);\nassert(r.ok === true, "got " + JSON.stringify(r));' },
      { name: "40 kg on a 30 kg limit", code: 'const r = canDepart([{ name: "Lina", status: "valid", bags: [12, 8] }, { name: "Yousef", status: "valid", bags: [20] }], 30);\nassert(r.reason === "too heavy", "got " + JSON.stringify(r));' },
      { name: "one expired pass", code: 'const r = canDepart([{ name: "Lina", status: "valid", bags: [5] }, { name: "Max", status: "expired", bags: [5] }], 50);\nassert(r.reason === "invalid pass", "got " + JSON.stringify(r));' },
      { name: "empty flight clears", code: 'const r = canDepart([], 10);\nassert(r.ok === true, "got " + JSON.stringify(r));' }
    ],
    hints: ["Crash first: on the last loop round, which passenger is passengers[i]?", "Once it runs, log weight. bags is an array; what is 0 + [12, 8] in JavaScript? And 'some' vs 'every'...", "Fixes: i < passengers.length · weight += passengers[i].bags.reduce((s, kg) => s + kg, 0) · passengers.every(...)"],
    solution: '// A flight may depart only if:\n//  - EVERY passenger has status "valid"\n//  - total baggage weight (kg) is at most maxBaggage\n// Each passenger: { name, status, bags: [kg, kg, ...] }\nfunction canDepart(passengers, maxBaggage) {\n  let weight = 0;\n  for (let i = 0; i < passengers.length; i++) {\n    weight += passengers[i].bags.reduce((s, kg) => s + kg, 0);\n  }\n  const allValid = passengers.every(p => p.status === "valid");\n  if (!allValid) return { ok: false, reason: "invalid pass" };\n  if (weight > maxBaggage) return { ok: false, reason: "too heavy" };\n  return { ok: true, reason: "cleared" };\n}\n',
    explain: "<code>&lt;=</code> ran one step past the end, into <code>undefined</code>. Adding an array to a number made the string <code>\"012,820\"</code>, and comparing that to a number gives <code>NaN</code>, so the weight check silently never fired. And <code>some</code> asks whether <i>anyone</i> is valid, when the rule says <i>everyone</i>.",
    must: ["i\\s*<\\s*passengers\\.length|for\\s*\\(\\s*const\\s+\\w+\\s+of\\s+passengers", "reduce\\(|of\\s+[\\w.\\[\\]]*bags", "\\.every\\("]
  },
  {
    id: "vault", d: "skyline", name: "Central Vault", kind: "Private bank", lang: "py", lesson: "invariant",
    npc: "Ms. Albrecht, head of security", line: "Our transaction finder either can't find transactions that exist, or locks the vault forever searching. Two bugs. The vault opens when both are gone.",
    code: 'def find_txn(ids, target):\n    """ids is sorted. Return the index of target, or -1 if absent."""\n    lo, hi = 0, len(ids)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if ids[mid] == target:\n            return mid\n        elif ids[mid] < target:\n            lo = mid\n        else:\n            hi = mid - 1\n    return -1\n',
    stdout: null,
    tests: [
      { name: "finds every transaction", code: "ids = [3, 8, 15, 21, 42, 57, 64, 90]\nfor i, v in enumerate(ids):\n    r = find_txn(ids, v)\n    assert r == i, f'looking for {v}: got index {r}, expected {i}'" },
      { name: "missing in the middle returns -1", code: "r = find_txn([3, 8, 15, 21, 42], 20)\nassert r == -1, f'got {r}'" },
      { name: "bigger than everything returns -1", code: "r = find_txn([3, 8, 15, 21, 42], 100)\nassert r == -1, f'got {r}'" },
      { name: "empty ledger returns -1", code: "r = find_txn([], 5)\nassert r == -1, f'got {r}'" }
    ],
    hints: ["hi starts at len(ids), so it points one PAST the last item: the window is ids[lo:hi]. Is hi = mid - 1 consistent with that?", "If lo = mid and lo + 1 == hi, then mid == lo forever. The loop never shrinks.", "Fixes: lo = mid + 1 and hi = mid"],
    solution: 'def find_txn(ids, target):\n    """ids is sorted. Return the index of target, or -1 if absent."""\n    lo, hi = 0, len(ids)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if ids[mid] == target:\n            return mid\n        elif ids[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid\n    return -1\n',
    explain: "Binary search has an <b>invariant</b>: the answer, if it exists, is in <code>ids[lo:hi]</code>. <code>lo = mid</code> could stop shrinking that window (infinite loop), and <code>hi = mid - 1</code> threw away an unchecked item because hi is already exclusive.",
    must: ["lo\\s*=\\s*mid\\s*\\+\\s*1", "hi\\s*=\\s*mid\\s*(#.*)?$"]
  },
  {
    id: "launch", d: "skyline", name: "Orbital Launch Control", kind: "Spaceport", lang: "cpp", lesson: "cppdebug",
    npc: "Flight director Amara", line: "T-minus ten minutes. The sequencer double-fires a stage, the burn total is wrong, and it aborts perfectly good launches. Three bugs. Find them all or we scrub.",
    code: '// Launch sequence for a 3-stage rocket. Flight rules:\n//  - read the 3 stage burn times (seconds) from input\n//  - print "Stage N: ignite" once for each stage, in order\n//  - total burn = all 3 burn times added together\n//  - ABORT if the total burn is under 300 seconds, else LIFTOFF\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int burn[3];\n    for (int i = 0; i < 3; i++) {\n        cin >> burn[i];\n    }\n    int total = 0;\n    for (int i = 1; i < 3; i++) {\n        total += burn[i];\n    }\n    for (int s = 1; s <= 3; s++) {\n        switch (s) {\n            case 1: cout << "Stage 1: ignite" << endl;\n            case 2: cout << "Stage 2: ignite" << endl; break;\n            case 3: cout << "Stage 3: ignite" << endl; break;\n        }\n    }\n    if (total <= 300) {\n        cout << "ABORT: total burn " << total << "s" << endl;\n    } else {\n        cout << "LIFTOFF: total burn " << total << "s" << endl;\n    }\n    return 0;\n}\n',
    stdin: "150 120 60", stdout: "Stage 1: ignite\nStage 2: ignite\nStage 3: ignite\nLIFTOFF: total burn 330s",
    tests: [
      { name: "exactly 300 s still lifts off", stdin: "100 100 100", expect: "Stage 1: ignite\nStage 2: ignite\nStage 3: ignite\nLIFTOFF: total burn 300s" },
      { name: "270 s aborts", stdin: "100 90 80", expect: "Stage 1: ignite\nStage 2: ignite\nStage 3: ignite\nABORT: total burn 270s" }
    ],
    hints: ["Run it and count the 'Stage 2' lines. Then add up 150 + 120 + 60 yourself and compare with the total it prints.", "A case without break falls into the next case. And the burn array starts at index...?", "Fixes: add break; after case 1 · for (int i = 0; ...) in the total loop · if (total < 300)"],
    solution: '// Launch sequence for a 3-stage rocket. Flight rules:\n//  - read the 3 stage burn times (seconds) from input\n//  - print "Stage N: ignite" once for each stage, in order\n//  - total burn = all 3 burn times added together\n//  - ABORT if the total burn is under 300 seconds, else LIFTOFF\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int burn[3];\n    for (int i = 0; i < 3; i++) {\n        cin >> burn[i];\n    }\n    int total = 0;\n    for (int i = 0; i < 3; i++) {\n        total += burn[i];\n    }\n    for (int s = 1; s <= 3; s++) {\n        switch (s) {\n            case 1: cout << "Stage 1: ignite" << endl; break;\n            case 2: cout << "Stage 2: ignite" << endl; break;\n            case 3: cout << "Stage 3: ignite" << endl; break;\n        }\n    }\n    if (total < 300) {\n        cout << "ABORT: total burn " << total << "s" << endl;\n    } else {\n        cout << "LIFTOFF: total burn " << total << "s" << endl;\n    }\n    return 0;\n}\n',
    explain: "Case 1 had no <code>break</code>, so it fell through and fired stage 2 twice. The total loop started at index 1 and skipped stage 1's burn. And <code>&lt;= 300</code> aborted a launch that met the \"under 300\" rule exactly. Small switch mistakes are serious: a misplaced <code>break</code> in a C switch statement took down AT&amp;T's long-distance phone network for about nine hours in 1990.",
    must: ["case\\s+1\\s*:[^\\n]*break\\s*;", "for\\s*\\(\\s*int\\s+i\\s*=\\s*0\\s*;\\s*i\\s*<\\s*3\\s*;\\s*i\\+\\+\\s*\\)\\s*\\{\\s*total", "total\\s*<\\s*300"]
  }
];

export { DISTRICTS, PLACES, LESSONS, REWARD, RANKS };
