// Visual Cheat-Sheets, Language Bridge, and Badges
(function (global) {
  global.LogicCraftCheatSheets = [
    {
      id: 'ref-vars',
      cat: 'Variables',
      title: 'Creating Variables',
      summary: 'Store a number or text inside a labelled memory box.',
      langs: {
        Python: 'age = 20\nname = "Aswin"',
        C: 'int age = 20;\nchar name[] = "Aswin";',
        Java: 'int age = 20;\nString name = "Aswin";',
        JavaScript: 'let age = 20;\nconst name = "Aswin";'
      }
    },
    {
      id: 'ref-if',
      cat: 'Conditions',
      title: 'If / Else Decision',
      summary: 'Run one block when True, and another when False.',
      langs: {
        Python: 'if score >= 50:\n    print("Pass")\nelse:\n    print("Retry")',
        C: 'if (score >= 50) {\n  printf("Pass");\n} else {\n  printf("Retry");\n}',
        Java: 'if (score >= 50) {\n  System.out.println("Pass");\n} else {\n  System.out.println("Retry");\n}',
        JavaScript: 'if (score >= 50) {\n  console.log("Pass");\n} else {\n  console.log("Retry");\n}'
      }
    },
    {
      id: 'ref-for',
      cat: 'Loops',
      title: 'For Loop (1 to 4)',
      summary: 'Repeat a block automatically over a range of numbers.',
      langs: {
        Python: 'for i in range(1, 5):\n    print(i)',
        C: 'for (int i = 1; i < 5; i++) {\n  printf("%d\\n", i);\n}',
        Java: 'for (int i = 1; i < 5; i++) {\n  System.out.println(i);\n}',
        JavaScript: 'for (let i = 1; i < 5; i++) {\n  console.log(i);\n}'
      }
    },
    {
      id: 'ref-list',
      cat: 'Lists',
      title: 'Lists & Indexing',
      summary: 'Store ordered values starting at index [0].',
      langs: {
        Python: 'nums = [10, 20, 30]\nprint(nums[0])',
        C: 'int nums[] = {10, 20, 30};\nprintf("%d", nums[0]);',
        Java: 'int[] nums = {10, 20, 30};\nSystem.out.println(nums[0]);',
        JavaScript: 'const nums = [10, 20, 30];\nconsole.log(nums[0]);'
      }
    }
  ];

  global.LogicCraftBadges = [
    { id: 'b-first', title: 'First Run', desc: 'Execute code or trace once', icon: 'play', cond: u => u.progress.runs >= 1 },
    { id: 'b-trace', title: 'Visual Explorer', desc: 'Step through Trace Mode', icon: 'scan-eye', cond: u => u.progress.traces >= 1 },
    { id: 'b-bug', title: 'Bug Squasher', desc: 'Solve 2 Practice items', icon: 'bug', cond: u => u.progress.solved_challenges.length >= 2 },
    { id: 'b-half', title: 'Halfway Hero', desc: 'Complete 6 Python units', icon: 'flame', cond: u => u.progress.completed_units.length >= 6 },
    { id: 'b-proj', title: 'Mini Maker', desc: 'Verify 1 Mini-Project', icon: 'rocket', cond: u => u.progress.completed_projects.length >= 1 },
    { id: 'b-cert', title: 'Certified Coder', desc: 'Complete all 12 Python units', icon: 'award', cond: u => u.progress.completed_units.length >= 12 }
  ];

  global.LogicCraftLabPresets = [
    { id: 'loop-sum', name: 'Loop Counter Sum', code: 'total = 0\nfor i in range(1, 5):\n    total = total + i\n    print("Added", i, "=>", total)\nprint("Done! Sum =", total)' },
    { id: 'grade-check', name: 'If/Else Grade', code: 'marks = 76\nif marks >= 85:\n    grade = "A"\nelif marks >= 60:\n    grade = "B"\nelse:\n    grade = "C"\nprint("Grade:", grade)' },
    { id: 'find-max', name: 'Find Highest', code: 'scores = [42, 88, 63, 95, 71]\nhighest = scores[0]\nfor s in scores:\n    if s > highest:\n        highest = s\nprint("Winner:", highest)' },
    { id: 'countdown', name: 'While Countdown', code: 'count = 4\nwhile count > 0:\n    print("T-minus", count)\n    count = count - 1\nprint("Liftoff!")' }
  ];
})(window);
