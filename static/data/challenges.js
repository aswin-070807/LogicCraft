// Practice Arena Challenges (Predict, Fix Bug, Arrange Code) — IDs match server CHALLENGE_XP_MAP
(function (global) {
  global.LogicCraftChallenges = [
    {
      id: 'ch-pred-1',
      type: 'Predict',
      difficulty: 'Easy',
      xp: 25,
      title: 'Guess the Final Box Value',
      snippet: 'x = 5\ny = 3\nx = x + y\nprint(x)',
      options: ['5', '8', '3', '53'],
      answer: '8',
      hint: 'x starts as 5, then gets replaced with 5 + 3.',
      explain: 'Python reads old x (5), adds y (3), and stores 8 back inside x.'
    },
    {
      id: 'ch-pred-2',
      type: 'Predict',
      difficulty: 'Easy',
      xp: 30,
      title: 'Where Does range() Stop?',
      snippet: 'for i in range(3):\n    print(i)',
      options: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '3'],
      answer: '0, 1, 2',
      hint: 'range(3) starts at 0 and stops right before 3.',
      explain: 'range(3) produces 0, 1, and 2.'
    },
    {
      id: 'ch-pred-3',
      type: 'Predict',
      difficulty: 'Medium',
      xp: 35,
      title: 'List Index Lookup',
      snippet: 'vals = [10, 25, 40, 55]\nprint(vals[2] + vals[0])',
      options: ['35', '50', '65', '80'],
      answer: '50',
      hint: 'Lists start at [0]: vals[0] is 10 and vals[2] is 40.',
      explain: '40 + 10 = 50.'
    },
    {
      id: 'ch-bug-1',
      type: 'Fix Bug',
      difficulty: 'Easy',
      xp: 40,
      title: 'Stop the Division Crash',
      prompt: 'Fix the broken line so this prints Average: 80.',
      starter: 'total = 160\ncount = 0\naverage = total / count\nprint("Average:", average)',
      hints: ['Dividing by 0 crashes with ZeroDivisionError!', 'Change count from 0 to 2.'],
      check: (code, out, vars) => ({
        ok: vars.average === 80 && out.join(' ').includes('80'),
        msg: vars.average === 80 ? 'Bug squashed! Average is 80.' : 'Update count so total / count equals 80.'
      })
    },
    {
      id: 'ch-bug-2',
      type: 'Fix Bug',
      difficulty: 'Medium',
      xp: 45,
      title: 'Fix the Passing Condition',
      prompt: 'A student with marks = 50 should Pass, but currently prints Fail. Fix the operator.',
      starter: 'marks = 50\nif marks > 50:\n    print("Pass")\nelse:\n    print("Fail")',
      hints: ['">" checks strictly greater than 50.', 'Change > to >= so 50 is included.'],
      check: (code, out) => ({
        ok: code.includes('>=') && out.join(' ').includes('Pass'),
        msg: 'Fixed! >= includes 50.'
      })
    },
    {
      id: 'ch-puz-1',
      type: 'Arrange',
      difficulty: 'Medium',
      xp: 50,
      title: 'Arrange the Score Total Loop',
      prompt: 'Put these 4 lines in the right order so total equals 6 and prints at the end.',
      scrambled: [
        '    total = total + n',
        'print("Total:", total)',
        'total = 0',
        'for n in [1, 2, 3]:'
      ],
      answerOrder: [
        'total = 0',
        'for n in [1, 2, 3]:',
        '    total = total + n',
        'print("Total:", total)'
      ],
      hints: ['Create total = 0 before starting the loop.', 'The indented line goes right after for n in [1, 2, 3]:']
    }
  ];
})(window);
