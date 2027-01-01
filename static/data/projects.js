// Mini-Project Studio Data (IDs match server PROJECT_XP_MAP)
(function (global) {
  global.LogicCraftProjects = [
    {
      id: 'proj-cgpa',
      title: 'CGPA Calculator',
      unitAnchor: 'Unit 8',
      xp: 80,
      desc: 'Compute semester CGPA from a list of grade points.',
      starter: 'grades = [9, 8, 10, 8, 9]\ntotal = 0\nfor g in grades:\n    total += g\ncgpa = total / len(grades)\nprint("CGPA:", cgpa)\n',
      check: (code, out, vars) => ({
        ok: typeof vars.cgpa === 'number' && vars.cgpa > 0 && out.join(' ').includes('CGPA'),
        msg: typeof vars.cgpa === 'number' ? `Calculated CGPA = ${vars.cgpa}!` : 'Compute cgpa = total / len(grades) and print it.'
      })
    },
    {
      id: 'proj-attendance',
      title: 'Attendance Tracker',
      unitAnchor: 'Unit 7',
      xp: 80,
      desc: 'Check if attended classes meet the 75% college requirement.',
      starter: 'attended = 38\ntotal_classes = 48\npct = (attended * 100) / total_classes\nprint("Attendance %:", pct)\nif pct >= 75:\n    print("Eligible for Exam")\nelse:\n    print("Shortage Warning")\n',
      check: (code, out, vars) => ({
        ok: typeof vars.pct === 'number' && out.some(l => l.includes('Eligible') || l.includes('Shortage')),
        msg: 'Attendance check verified!'
      })
    },
    {
      id: 'proj-quiz',
      title: 'Quiz Score Evaluator',
      unitAnchor: 'Unit 12',
      xp: 90,
      desc: 'Count passed students and find the highest score in a quiz.',
      starter: 'scores = [55, 88, 42, 91, 67]\npassed = 0\ntop = scores[0]\nfor s in scores:\n    if s >= 50:\n        passed += 1\n    if s > top:\n        top = s\nprint("Passed:", passed, "Top:", top)\n',
      check: (code, out, vars) => ({
        ok: vars.passed === 4 && vars.top === 91,
        msg: (vars.passed === 4 && vars.top === 91) ? 'Quiz evaluator verified! Passed = 4, Top = 91.' : 'Ensure passed = 4 and top = 91.'
      })
    }
  ];
})(window);
