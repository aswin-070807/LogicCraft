// 12-Unit Python Basics Course (25-30 min each, 5-step flow: Story, Watch, Predict, Write, Recap)
(function (global) {
  const PYTHON_UNITS = [
    {
      id: 'py-01-intro',
      num: 1,
      title: 'Introduction & History of Python',
      duration: '25 min',
      xp: 30,
      hasAnimation: false,
      story: {
        headline: 'Why Guido van Rossum created a friendlier language',
        body: 'In 1989, Dutch programmer Guido van Rossum wanted a language that read almost like plain English—without drowning beginners in curly braces and semicolons. He named it Python after the comedy group Monty Python. Today it powers web apps, data science, automation, and engineering labs across every department.',
        analogy: 'Think of Python like writing a clear recipe in English rather than assembling a machine from raw screws.'
      },
      watch: {
        note: 'Read how a single clean line displays a greeting—no boilerplate needed.',
        code: 'print("Welcome to LogicCraft!")\nprint("Coding starts with clear thinking.")'
      },
      predict: {
        snippet: 'print("Hello", "World")',
        options: ['Hello World', 'HelloWorld', '"Hello" "World"', 'Error'],
        answer: 'Hello World',
        explain: 'print() separates comma-joined items with a single space.'
      },
      write: {
        task: 'Print a welcome message using <code>print("Hello LogicCraft")</code>.',
        starter: 'print("Hello LogicCraft")\n',
        hints: ['Keep the text inside double quotes.', 'Make sure print is all lowercase.', 'Solution:\nprint("Hello LogicCraft")'],
        check: (code, out) => ({
          ok: out.length > 0,
          msg: out.length > 0 ? 'Great first output!' : 'Use print("...") to display a message.'
        })
      },
      recap: 'Python was built for readability. A single print() line is enough to start.'
    },
    {
      id: 'py-02-how-runs',
      num: 2,
      title: 'How Code Runs Step by Step',
      duration: '25 min',
      xp: 35,
      hasAnimation: false,
      story: {
        headline: 'Top to bottom, one line at a time',
        body: 'A computer does not guess what you meant or read the whole page at once. The Python interpreter starts at Line 1, finishes it completely, and only then moves to Line 2—just like following numbered instructions on an exam paper.',
        analogy: 'If Step 2 uses something you forgot to prepare in Step 1, Python stops immediately and tells you.'
      },
      watch: {
        note: 'Notice the exact order: Line 1 runs before Line 2, and Line 2 runs before Line 3.',
        code: 'print("1. Turn on stove")\nprint("2. Boil water")\nprint("3. Brew tea")'
      },
      predict: {
        snippet: 'print("First")\nprint("Second")',
        options: ['First then Second', 'Second then First', 'Both at once', 'Nothing'],
        answer: 'First then Second',
        explain: 'Python always executes statements sequentially from top to bottom.'
      },
      write: {
        task: 'Write two <code>print()</code> lines so <code>"Step 1"</code> prints before <code>"Step 2"</code>.',
        starter: 'print("Step 1")\nprint("Step 2")\n',
        hints: ['Put Step 1 on line 1.', 'Put Step 2 on line 2.', 'Solution:\nprint("Step 1")\nprint("Step 2")'],
        check: (code, out) => ({
          ok: out.length >= 2 && out[0].includes('1') && out[1].includes('2'),
          msg: out.length >= 2 ? 'Exact order confirmed!' : 'Print at least two lines in order.'
        })
      },
      recap: 'Order matters: Python runs your code strictly from top to bottom.'
    },
    {
      id: 'py-03-vars',
      num: 3,
      title: 'Variables as Labeled Memory Boxes',
      duration: '25 min',
      xp: 40,
      hasAnimation: true,
      story: {
        headline: 'Drop values inside named boxes',
        body: 'Instead of repeating numbers or names everywhere, you store them inside a labelled memory box using "=". Later, whenever you write that label, Python opens the box and reads what is inside.',
        analogy: 'Think of a lunchbox with a sticker: name = "Aswin" and marks = 85.'
      },
      watch: {
        note: 'Watch the name and marks memory boxes appear as each line runs.',
        code: 'name = "Aswin"\nmarks = 85\nprint(name, marks)'
      },
      predict: {
        snippet: 'city = "Chennai"\ncity = "Madurai"\nprint(city)',
        options: ['Chennai', 'Madurai', 'Chennai Madurai', 'Error'],
        answer: 'Madurai',
        explain: 'Assigning a new value to an existing box replaces what was inside.'
      },
      write: {
        task: 'Create <code>name = "Ananya"</code> and <code>marks = 90</code>, then print both.',
        starter: 'name = "Ananya"\nmarks = 90\nprint(name, marks)\n',
        hints: ['Text needs quotes; numbers do not.', 'Use print(name, marks).', 'Solution:\nname = "Ananya"\nmarks = 90\nprint(name, marks)'],
        check: (code, out, vars) => ({
          ok: 'name' in vars && 'marks' in vars && out.length > 0,
          msg: ('name' in vars && 'marks' in vars) ? 'Both memory boxes stored and printed!' : 'Define both name and marks and print them.'
        })
      },
      recap: 'Variables are labelled memory boxes. Reassigning updates the value inside.'
    },
    {
      id: 'py-04-types',
      num: 4,
      title: 'Numbers, Text & Booleans',
      duration: '25 min',
      xp: 40,
      hasAnimation: true,
      story: {
        headline: 'Different kinds of values in memory',
        body: 'Python tracks what kind of value sits in each box: whole numbers (int like 42), decimals (float like 8.5), text (str like "ECE"), and True/False switches (bool).',
        analogy: 'Just like water goes in a bottle and books go on a shelf, types tell Python what operations make sense.'
      },
      watch: {
        note: 'Observe how strings, integers, and booleans look in memory boxes.',
        code: 'dept = "ECE"\nyear = 2\npassed = True\nprint(dept, year, passed)'
      },
      predict: {
        snippet: 'a = "5"\nb = "3"\nprint(a + b)',
        options: ['8', '53', 'Error', '2'],
        answer: '53',
        explain: 'Because "5" and "3" are in quotes, they are text—"+" joins text together into "53".'
      },
      write: {
        task: 'Create <code>subject = "Python"</code>, <code>credits = 4</code>, and <code>active = True</code>, then print them.',
        starter: 'subject = "Python"\ncredits = 4\nactive = True\nprint(subject, credits, active)\n',
        hints: ['True must start with a capital T (no quotes).', 'credits = 4 needs no quotes.', 'Solution:\nsubject = "Python"\ncredits = 4\nactive = True\nprint(subject, credits, active)'],
        check: (code, out, vars) => ({
          ok: typeof vars.subject === 'string' && typeof vars.credits === 'number' && typeof vars.active === 'boolean',
          msg: 'All three data types stored cleanly!'
        })
      },
      recap: 'Quotes make text (str); bare numbers are int/float; True/False are booleans.'
    },
    {
      id: 'py-05-math',
      num: 5,
      title: 'Arithmetic & Updating Boxes',
      duration: '30 min',
      xp: 45,
      hasAnimation: true,
      story: {
        headline: 'A calculator that remembers every step',
        body: 'You can add (+), subtract (-), multiply (*), and divide (/) values from existing boxes and save the answer in a new box—or update the same box with "+=".',
        analogy: 'Like updating a cricket scoreboard: score = score + 4 adds 4 to the current total.'
      },
      watch: {
        note: 'Watch total and avg compute step by step.',
        code: 'm1 = 72\nm2 = 88\ntotal = m1 + m2\navg = total / 2\nprint("Average:", avg)'
      },
      predict: {
        snippet: 'pts = 10\npts += 5\nprint(pts)',
        options: ['10', '5', '15', '105'],
        answer: '15',
        explain: 'pts += 5 is shorthand for pts = pts + 5, so 10 becomes 15.'
      },
      write: {
        task: 'Given <code>m1 = 72</code> and <code>m2 = 88</code>, compute <code>total</code> and <code>avg = total / 2</code>, then print <code>avg</code>.',
        starter: 'm1 = 72\nm2 = 88\ntotal = m1 + m2\navg = total / 2\nprint(avg)\n',
        hints: ['Use + for total and / 2 for avg.', 'Avoid dividing by 0.', 'Solution:\nm1 = 72\nm2 = 88\ntotal = m1 + m2\navg = total / 2\nprint(avg)'],
        check: (code, out, vars) => ({
          ok: vars.total === 160 && vars.avg === 80,
          msg: vars.avg === 80 ? 'Spot on! Average is 80.' : 'Make sure total = m1 + m2 and avg = total / 2.'
        })
      },
      recap: 'Operators +, -, *, / let you combine boxes and store results.'
    },
    {
      id: 'py-06-input-print',
      num: 6,
      title: 'Clear Output & Formatting',
      duration: '25 min',
      xp: 45,
      hasAnimation: true,
      story: {
        headline: 'Showing helpful labels to the user',
        body: 'Printing bare numbers like "85" is confusing. Combining a label string with a variable inside print("Score:", score) makes your program readable for real people.',
        analogy: 'Like printing "Total Bill: 450" on a receipt instead of just "450".'
      },
      watch: {
        note: 'See how labels and calculated values combine cleanly.',
        code: 'items = 3\nprice = 150\nbill = items * price\nprint("Total Bill:", bill)'
      },
      predict: {
        snippet: 'a = 4\nb = 5\nprint("Product:", a * b)',
        options: ['Product: a * b', 'Product: 20', '20', 'Error'],
        answer: 'Product: 20',
        explain: 'Python evaluates a * b (20) first, then prints it next to "Product:".'
      },
      write: {
        task: 'Set <code>units = 5</code> and <code>rate = 12</code>, compute <code>cost = units * rate</code>, and print <code>"Cost:", cost</code>.',
        starter: 'units = 5\nrate = 12\ncost = units * rate\nprint("Cost:", cost)\n',
        hints: ['Multiply units * rate.', 'Pass "Cost:" and cost separated by a comma inside print().', 'Solution:\nunits = 5\nrate = 12\ncost = units * rate\nprint("Cost:", cost)'],
        check: (code, out, vars) => ({
          ok: vars.cost === 60 && out.join(' ').includes('60'),
          msg: 'Clean labelled output: 60!'
        })
      },
      recap: 'Combine text labels and variables inside print() for clear results.'
    },
    {
      id: 'py-07-if-else',
      num: 7,
      title: 'Making Decisions with if / elif / else',
      duration: '30 min',
      xp: 55,
      hasAnimation: true,
      story: {
        headline: 'A traffic gate that checks a condition',
        body: 'Programs often choose between paths. With if, elif, and else, Python tests a condition (like score >= 50) and runs only the indented block whose rule is True.',
        analogy: 'Like an automatic gate: if your attendance >= 75, gate opens ("Eligible"); else, it shows a warning.'
      },
      watch: {
        note: 'Watch which branch Python enters when marks = 76.',
        code: 'marks = 76\nif marks >= 85:\n    grade = "A"\nelif marks >= 60:\n    grade = "B"\nelse:\n    grade = "C"\nprint("Grade:", grade)'
      },
      predict: {
        snippet: 'temp = 38\nif temp > 35:\n    print("Hot")\nelse:\n    print("Cool")',
        options: ['Hot', 'Cool', 'Hot Cool', 'Error'],
        answer: 'Hot',
        explain: '38 > 35 is True, so Python runs the if block and skips the else block.'
      },
      write: {
        task: 'Given <code>score = 68</code>, print <code>"Pass"</code> if <code>score >= 50</code>, else print <code>"Try Again"</code>.',
        starter: 'score = 68\nif score >= 50:\n    print("Pass")\nelse:\n    print("Try Again")\n',
        hints: ['Remember the colon (:) after if and else.', 'Indent print() with 4 spaces.', 'Solution:\nscore = 68\nif score >= 50:\n    print("Pass")\nelse:\n    print("Try Again")'],
        check: (code, out) => ({
          ok: code.includes('if ') && code.includes('else:') && out.join(' ').includes('Pass'),
          msg: 'Decision gate works!'
        })
      },
      recap: 'Use if / elif / else with colons and 4-space indentation to branch logic.'
    },
    {
      id: 'py-08-for-loops',
      num: 8,
      title: 'Repeating with for Loops',
      duration: '30 min',
      xp: 60,
      hasAnimation: true,
      story: {
        headline: 'Stamp every notebook without copying code',
        body: 'A for loop repeats an indented block automatically for each item in a range or list. range(1, 5) produces 1, 2, 3, 4—stopping right before 5.',
        analogy: 'Instead of writing total = total + 1 four times, the loop advances i for you.'
      },
      watch: {
        note: 'Watch i and total update together on every loop round.',
        code: 'total = 0\nfor i in range(1, 5):\n    total = total + i\nprint("Sum:", total)'
      },
      predict: {
        snippet: 's = 0\nfor k in range(1, 4):\n    s = s + k\nprint(s)',
        options: ['3', '6', '10', '4'],
        answer: '6',
        explain: 'range(1, 4) gives 1, 2, 3. Their sum is 1 + 2 + 3 = 6.'
      },
      write: {
        task: 'Use <code>for i in range(1, 5):</code> to accumulate <code>total = 10</code> and print it.',
        starter: 'total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)\n',
        hints: ['Start total = 0 before the loop.', 'Add i to total inside the indented block.', 'Solution:\ntotal = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)'],
        check: (code, out, vars) => ({
          ok: code.includes('for ') && vars.total === 10,
          msg: vars.total === 10 ? 'Loop accumulated 1+2+3+4 = 10!' : 'Ensure total reaches 10 using a for loop.'
        })
      },
      recap: 'for loops repeat indented steps cleanly over range() or lists.'
    },
    {
      id: 'py-09-while-loops',
      num: 9,
      title: 'Conditional Loops with while',
      duration: '25 min',
      xp: 60,
      hasAnimation: true,
      story: {
        headline: 'Keep going while a rule stays True',
        body: 'Unlike for loops (which count through a known sequence), a while loop keeps repeating as long as its condition is True. Always update the loop variable inside so it eventually stops!',
        analogy: 'Like a rocket countdown: while count > 0, announce count and subtract 1.'
      },
      watch: {
        note: 'Watch count decrease from 3 down to 0 until the condition becomes False.',
        code: 'count = 3\nwhile count > 0:\n    print(count)\n    count = count - 1\nprint("Go!")'
      },
      predict: {
        snippet: 'n = 2\nwhile n < 6:\n    n = n + 2\nprint(n)',
        options: ['4', '6', '2', '8'],
        answer: '6',
        explain: 'n goes 2 → 4 → 6; when n is 6, 6 < 6 is False so the loop stops.'
      },
      write: {
        task: 'Write a <code>while</code> loop starting at <code>n = 3</code> that counts down to <code>0</code>.',
        starter: 'n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("Done")\n',
        hints: ['Check while n > 0:', 'Decrease n = n - 1 inside the loop.', 'Solution:\nn = 3\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("Done")'],
        check: (code, out, vars) => ({
          ok: code.includes('while ') && vars.n === 0 && out.length >= 3,
          msg: 'Countdown finished cleanly without an infinite loop!'
        })
      },
      recap: 'while loops repeat until a condition turns False—always update the variable inside.'
    },
    {
      id: 'py-10-lists',
      num: 10,
      title: 'Lists: Numbered Lockers from [0]',
      duration: '30 min',
      xp: 65,
      hasAnimation: true,
      story: {
        headline: 'Store a whole row of values in one box',
        body: 'A list holds multiple items inside square brackets []. Every slot has an index starting at 0—so marks[0] is the first item and len(marks) gives the total count.',
        analogy: 'Think of numbered college lockers: Locker [0] is first, Locker [1] is second.'
      },
      watch: {
        note: 'Watch the list memory box and how best updates as the loop scans each slot.',
        code: 'marks = [60, 75, 90, 85]\nbest = marks[0]\nfor m in marks:\n    if m > best:\n        best = m\nprint("Best:", best)'
      },
      predict: {
        snippet: 'nums = [12, 24, 36]\nprint(nums[1])',
        options: ['12', '24', '36', 'Error'],
        answer: '24',
        explain: 'Indexing starts at 0, so nums[0] is 12 and nums[1] is 24.'
      },
      write: {
        task: 'Find the highest score in <code>marks = [60, 75, 90, 85]</code> and store it in <code>best</code>.',
        starter: 'marks = [60, 75, 90, 85]\nbest = marks[0]\nfor m in marks:\n    if m > best:\n        best = m\nprint(best)\n',
        hints: ['Start best = marks[0].', 'Update best = m whenever m > best.', 'Solution:\nmarks = [60, 75, 90, 85]\nbest = marks[0]\nfor m in marks:\n    if m > best:\n        best = m\nprint(best)'],
        check: (code, out, vars) => ({
          ok: Array.isArray(vars.marks) && vars.best === 90,
          msg: vars.best === 90 ? 'Found 90 from the list!' : 'Loop over marks and update best to 90.'
        })
      },
      recap: 'Lists store ordered items in [] and start indexing at [0].'
    },
    {
      id: 'py-11-functions',
      num: 11,
      title: 'Thinking in Reusable Steps',
      duration: '30 min',
      xp: 70,
      hasAnimation: true,
      story: {
        headline: 'Break big problems into small clean steps',
        body: 'Before writing huge programs, engineers break a task into Input → Process → Output steps. Calculating a sum and dividing by len(list) is a reusable pattern you will use in CGPA calculators, attendance trackers, and quiz graders.',
        analogy: 'Like a coffee machine: put beans in (input), brew (process), pour cup (output).'
      },
      watch: {
        note: 'See how Input → Loop Sum → Average Output works in 5 clean lines.',
        code: 'scores = [80, 90, 70]\ntotal = 0\nfor s in scores:\n    total += s\navg = total / len(scores)\nprint("Avg:", avg)'
      },
      predict: {
        snippet: 'items = [10, 20, 30, 40]\nprint(len(items))',
        options: ['3', '4', '40', '10'],
        answer: '4',
        explain: 'len() returns the number of items in the list (4).'
      },
      write: {
        task: 'Compute the average of <code>scores = [80, 90, 70]</code> into <code>avg</code> using <code>len(scores)</code> and print it.',
        starter: 'scores = [80, 90, 70]\ntotal = 0\nfor s in scores:\n    total += s\navg = total / len(scores)\nprint(avg)\n',
        hints: ['Accumulate total with total += s.', 'Divide total by len(scores).', 'Solution:\nscores = [80, 90, 70]\ntotal = 0\nfor s in scores:\n    total += s\navg = total / len(scores)\nprint(avg)'],
        check: (code, out, vars) => ({
          ok: vars.avg === 80 && code.includes('len('),
          msg: vars.avg === 80 ? 'Clean Input → Process → Output pattern!' : 'Compute avg = total / len(scores) (expected 80).'
        })
      },
      recap: 'len() + a loop lets your code adapt to any list size automatically.'
    },
    {
      id: 'py-12-capstone',
      num: 12,
      title: 'Capstone: Pass Counter & Certificate',
      duration: '30 min',
      xp: 100,
      hasAnimation: true,
      story: {
        headline: 'Combine lists, loops, and decisions into one tool',
        body: 'In this final unit, you combine everything you learned: a list of student scores, a for loop to inspect each one, an if check to test >= 50, and a counter box. Completing this unit unlocks your official LogicCraft Certificate!',
        analogy: 'You are no longer memorizing syntax—you are thinking in logic.'
      },
      watch: {
        note: 'Trace how passed increments only when s >= 50.',
        code: 'scores = [45, 78, 92, 33, 64, 88]\npassed = 0\nfor s in scores:\n    if s >= 50:\n        passed += 1\nprint("Passed:", passed)'
      },
      predict: {
        snippet: 'vals = [20, 60, 80]\nc = 0\nfor v in vals:\n    if v >= 50:\n        c += 1\nprint(c)',
        options: ['1', '2', '3', '0'],
        answer: '2',
        explain: 'Only 60 and 80 are >= 50, so c becomes 2.'
      },
      write: {
        task: 'Count how many scores in <code>[45, 78, 92, 33, 64, 88]</code> are <code>>= 50</code> and store the count in <code>passed</code> (expected 4).',
        starter: 'scores = [45, 78, 92, 33, 64, 88]\npassed = 0\nfor s in scores:\n    if s >= 50:\n        passed += 1\nprint("Passed:", passed)\n',
        hints: ['Start passed = 0.', 'Inside for s in scores:, check if s >= 50: then passed += 1.', 'Solution:\nscores = [45, 78, 92, 33, 64, 88]\npassed = 0\nfor s in scores:\n    if s >= 50:\n        passed += 1\nprint("Passed:", passed)'],
        check: (code, out, vars) => ({
          ok: vars.passed === 4 && out.join(' ').includes('4'),
          msg: vars.passed === 4 ? 'Track complete! Your verified certificate is unlocked!' : 'Ensure passed equals 4 and is printed.'
        })
      },
      recap: 'Congratulations! You completed all 12 units of Python Basics on LogicCraft.'
    }
  ];

  global.LogicCraftUnits = PYTHON_UNITS;
})(window);
