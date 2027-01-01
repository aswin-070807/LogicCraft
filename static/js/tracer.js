// Language-Neutral Event-Emitting Trace Engine + Friendly Error Translator
// Events: store | calculate | condition | loop | list | function | output
(function (global) {
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function deepCloneVars(obj) {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = Array.isArray(v) ? v.slice() : v;
    }
    return out;
  }

  function translateError(rawType, rawMsg, lineNo) {
    const prefix = lineNo ? `Line ${lineNo}: ` : '';
    const map = {
      ZeroDivisionError: 'You tried to divide by zero. Check the bottom number before dividing.',
      NameError: `Python couldn't find a box named "${rawMsg}". Check your spelling or create it above this line.`,
      SyntaxError: `Small typo or missing symbol (${rawMsg}). Check quotes, brackets, or a missing colon (:).`,
      IndexError: 'You asked for a list slot that does not exist. Lists start counting at [0].',
      TypeError: `Mismatched types (${rawMsg}). Make sure you are not mixing text with numbers.`
    };
    return {
      type: rawType,
      friendly: prefix + (map[rawType] || rawMsg),
      raw: `${rawType}: ${rawMsg}`
    };
  }

  function splitArgs(argStr) {
    const args = [];
    let cur = '', quote = null, depth = 0;
    for (let i = 0; i < argStr.length; i++) {
      const ch = argStr[i];
      if (quote) {
        cur += ch;
        if (ch === quote && argStr[i - 1] !== '\\') quote = null;
      } else {
        if (ch === '"' || ch === "'") { quote = ch; cur += ch; }
        else if (ch === '(' || ch === '[') { depth++; cur += ch; }
        else if (ch === ')' || ch === ']') { depth--; cur += ch; }
        else if (ch === ',' && depth === 0) { args.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
    }
    if (cur.trim()) args.push(cur.trim());
    return args;
  }

  function runPythonTrace(code) {
    const rawLines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    const parsed = [];
    for (let idx = 0; idx < rawLines.length; idx++) {
      const raw = rawLines[idx];
      const noComment = raw.replace(/#.*$/, '');
      if (!noComment.trim()) continue;
      const indent = raw.match(/^\s*/)[0].length;
      parsed.push({ lineNo: idx + 1, indent, text: noComment.trim() });
    }

    const globalEnv = {};
    const functions = {};
    const output = [];
    const steps = [];
    let ops = 0;
    const MAX_OPS = 450;

    function emit(lineNo, type, caption, payload, env, changedVar = null, fnScope = null) {
      ops++;
      if (ops > MAX_OPS) {
        throw translateError('SyntaxError', 'loop ran too many times (infinite loop guard)', lineNo);
      }
      steps.push({
        lineNo,
        type,
        caption,
        payload: payload || {},
        vars: deepCloneVars(env),
        changedVar,
        fnScope: fnScope ? { name: fnScope.name, vars: deepCloneVars(fnScope.vars) } : null,
        output: output.slice(),
        note: caption
      });
    }

    function evalExpr(expr, env, lineNo, fnScope = null) {
      let s = expr.trim();
      if (!s) return undefined;
      if (s === 'True') return true;
      if (s === 'False') return false;
      if (s === 'None') return null;

      if (s.startsWith('[') && s.endsWith(']')) {
        const inner = s.slice(1, -1).trim();
        if (!inner) return [];
        return splitArgs(inner).map(item => evalExpr(item, env, lineNo, fnScope));
      }

      const lenMatch = s.match(/^len\((.+)\)$/);
      if (lenMatch) {
        const v = evalExpr(lenMatch[1], env, lineNo, fnScope);
        if (Array.isArray(v) || typeof v === 'string') return v.length;
        throw translateError('TypeError', 'object has no len()', lineNo);
      }

      const idxMatch = s.match(/^([A-Za-z_]\w*)\[(.+)\]$/);
      if (idxMatch) {
        const arrName = idxMatch[1];
        if (!(arrName in env)) throw translateError('NameError', arrName, lineNo);
        const arr = env[arrName];
        const idx = evalExpr(idxMatch[2], env, lineNo, fnScope);
        if (!Array.isArray(arr) && typeof arr !== 'string') throw translateError('TypeError', `${arrName} is not subscriptable`, lineNo);
        if (idx < 0 || idx >= arr.length) throw translateError('IndexError', 'list index out of range', lineNo);
        emit(lineNo, 'list', `Read slot [${idx}] from ${arrName} → ${arr[idx]}`, { listName: arrName, items: arr.slice(), activeIndex: idx, value: arr[idx] }, env, arrName, fnScope);
        return arr[idx];
      }

      // Function call expression: fname(arg1, ...)
      const callMatch = s.match(/^([A-Za-z_]\w*)\((.*)\)$/);
      if (callMatch && callMatch[1] in functions) {
        const fn = functions[callMatch[1]];
        const argVals = callMatch[2].trim() ? splitArgs(callMatch[2]).map(a => evalExpr(a, env, lineNo, fnScope)) : [];
        const localEnv = {};
        fn.params.forEach((p, idx) => { localEnv[p] = argVals[idx]; });
        emit(lineNo, 'function', `Entered ${fn.name}(${argVals.join(', ')}) on side track`, { phase: 'enter', name: fn.name, args: argVals }, env, null, { name: fn.name, vars: localEnv });
        const ret = execBlock(fn.body, localEnv, { name: fn.name, vars: localEnv });
        const retVal = ret && ret.__return ? ret.value : null;
        emit(lineNo, 'function', `${fn.name}() returned ${retVal}`, { phase: 'return', name: fn.name, returnValue: retVal }, env, null, { name: fn.name, vars: localEnv });
        return retVal;
      }

      if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
        return s.slice(1, -1);
      }

      const tokens = [];
      const symTokens = [];
      let i = 0;
      let hasMathOp = false;
      while (i < s.length) {
        const ch = s[i];
        if (/\s/.test(ch)) { i++; continue; }
        if (ch === '"' || ch === "'") {
          let j = i + 1;
          while (j < s.length && s[j] !== ch) j++;
          if (j >= s.length) throw translateError('SyntaxError', 'unterminated string', lineNo);
          const lit = JSON.stringify(s.slice(i + 1, j));
          tokens.push(lit);
          symTokens.push(lit);
          i = j + 1;
          continue;
        }
        if (/[0-9.]/.test(ch)) {
          let j = i;
          while (j < s.length && /[0-9.]/.test(s[j])) j++;
          tokens.push(s.slice(i, j));
          symTokens.push(s.slice(i, j));
          i = j;
          continue;
        }
        if (/[A-Za-z_]/.test(ch)) {
          let j = i;
          while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++;
          const word = s.slice(i, j);
          if (word === 'and') { tokens.push('&&'); symTokens.push('and'); }
          else if (word === 'or') { tokens.push('||'); symTokens.push('or'); }
          else if (word === 'not') { tokens.push('!'); symTokens.push('not'); }
          else if (word === 'True') { tokens.push('true'); symTokens.push('True'); }
          else if (word === 'False') { tokens.push('false'); symTokens.push('False'); }
          else if (word in env) {
            tokens.push(JSON.stringify(env[word]));
            symTokens.push(JSON.stringify(env[word]));
          } else {
            throw translateError('NameError', word, lineNo);
          }
          i = j;
          continue;
        }
        const two = s.slice(i, i + 2);
        if (['==', '!=', '>=', '<=', '//'].includes(two)) {
          tokens.push(two === '//' ? '/' : two);
          symTokens.push(two);
          i += 2;
          continue;
        }
        if ('+-*/%()<>'.includes(ch)) {
          if ('+-*/%'.includes(ch)) hasMathOp = true;
          tokens.push(ch);
          symTokens.push(ch);
          i++;
          continue;
        }
        throw translateError('SyntaxError', `unexpected character '${ch}'`, lineNo);
      }

      const jsExpr = tokens.join(' ');
      try {
        const fn = new Function(`"use strict"; return (${jsExpr});`);
        let val = fn();
        if (typeof val === 'number' && !Number.isFinite(val)) {
          throw translateError('ZeroDivisionError', 'division by zero', lineNo);
        }
        if (typeof val === 'number' && s.includes('//')) val = Math.floor(val);
        if (hasMathOp && /[A-Za-z_]/.test(s)) {
          const substituted = symTokens.join(' ');
          emit(lineNo, 'calculate', `Calculate ${s} → ${substituted} → ${val}`, { expr: s, substituted, result: val }, env, null, fnScope);
        }
        return val;
      } catch (err) {
        if (err && err.friendly) throw err;
        throw translateError('SyntaxError', 'could not evaluate expression', lineNo);
      }
    }

    function collectBlock(lines, startIdx, parentIndent) {
      const block = [];
      let i = startIdx;
      while (i < lines.length && lines[i].indent > parentIndent) {
        block.push(lines[i]);
        i++;
      }
      return { block, nextIdx: i };
    }

    function execBlock(lines, env, fnScope = null) {
      let i = 0;
      while (i < lines.length) {
        const line = lines[i];
        const t = line.text;

        const defM = t.match(/^def\s+([A-Za-z_]\w*)\((.*)\):$/);
        if (defM) {
          const sub = collectBlock(lines, i + 1, line.indent);
          const params = defM[2].trim() ? splitArgs(defM[2]).map(p => p.trim()) : [];
          functions[defM[1]] = { name: defM[1], params, body: sub.block };
          i = sub.nextIdx;
          continue;
        }

        if (t.startsWith('return ')) {
          const val = evalExpr(t.slice(7), env, line.lineNo, fnScope);
          return { __return: true, value: val };
        }

        const printM = t.match(/^print\((.*)\)$/);
        if (printM) {
          const argStr = printM[1].trim();
          const vals = argStr ? splitArgs(argStr).map(a => evalExpr(a, env, line.lineNo, fnScope)) : [''];
          const rendered = vals.map(v => Array.isArray(v) ? `[${v.join(', ')}]` : String(v)).join(' ');
          output.push(rendered);
          emit(line.lineNo, 'output', `Output dropped into tray: ${rendered}`, { text: rendered }, env, null, fnScope);
          i++;
          continue;
        }

        if (t.startsWith('if ')) {
          if (!t.endsWith(':')) throw translateError('SyntaxError', "missing ':' after if", line.lineNo);
          const branches = [];
          const condExpr = t.slice(3, -1).trim();
          const first = collectBlock(lines, i + 1, line.indent);
          branches.push({ cond: condExpr, block: first.block, lineNo: line.lineNo });
          let curIdx = first.nextIdx;

          while (curIdx < lines.length && lines[curIdx].indent === line.indent &&
                 (lines[curIdx].text.startsWith('elif ') || lines[curIdx].text.startsWith('else:'))) {
            const br = lines[curIdx];
            if (!br.text.endsWith(':')) throw translateError('SyntaxError', "missing ':'", br.lineNo);
            const sub = collectBlock(lines, curIdx + 1, br.indent);
            if (br.text.startsWith('elif ')) {
              branches.push({ cond: br.text.slice(5, -1).trim(), block: sub.block, lineNo: br.lineNo });
            } else {
              branches.push({ cond: null, block: sub.block, lineNo: br.lineNo });
            }
            curIdx = sub.nextIdx;
          }

          for (const b of branches) {
            if (b.cond === null) {
              emit(b.lineNo, 'condition', 'Gate opened: else branch', { expr: 'else', result: true }, env, null, fnScope);
              const res = execBlock(b.block, env, fnScope);
              if (res && res.__return) return res;
              break;
            }
            const ok = Boolean(evalExpr(b.cond, env, b.lineNo, fnScope));
            emit(b.lineNo, 'condition', `Gate "${b.cond}" → ${ok ? 'True (opened)' : 'False (skipped)'}`, { expr: b.cond, result: ok }, env, null, fnScope);
            if (ok) {
              const res = execBlock(b.block, env, fnScope);
              if (res && res.__return) return res;
              break;
            }
          }
          i = curIdx;
          continue;
        }

        const forM = t.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/);
        if (forM) {
          const varName = forM[1];
          const iterStr = forM[2].trim();
          const sub = collectBlock(lines, i + 1, line.indent);
          let items = [];
          const rangeM = iterStr.match(/^range\((.+)\)$/);
          if (rangeM) {
            const rArgs = splitArgs(rangeM[1]).map(a => Number(evalExpr(a, env, line.lineNo, fnScope)));
            let start = 0, stop = 0, step = 1;
            if (rArgs.length === 1) stop = rArgs[0];
            else if (rArgs.length >= 2) { start = rArgs[0]; stop = rArgs[1]; if (rArgs[2]) step = rArgs[2]; }
            for (let k = start; step > 0 ? k < stop : k > stop; k += step) items.push(k);
          } else {
            const val = evalExpr(iterStr, env, line.lineNo, fnScope);
            if (!Array.isArray(val)) throw translateError('TypeError', 'object is not iterable', line.lineNo);
            items = val.slice();
          }
          items.forEach((item, rIdx) => {
            const prev = varName in env ? env[varName] : undefined;
            env[varName] = item;
            const remaining = items.slice(rIdx + 1);
            emit(line.lineNo, 'loop', `Loop round ${rIdx + 1}/${items.length}: ${varName} = ${item}`, {
              varName,
              value: item,
              oldValue: prev,
              round: rIdx + 1,
              totalRounds: items.length,
              remaining
            }, env, varName, fnScope);
            execBlock(sub.block, env, fnScope);
          });
          i = sub.nextIdx;
          continue;
        }

        if (t.startsWith('while ')) {
          if (!t.endsWith(':')) throw translateError('SyntaxError', "missing ':' after while", line.lineNo);
          const condExpr = t.slice(6, -1).trim();
          const sub = collectBlock(lines, i + 1, line.indent);
          let round = 0;
          while (Boolean(evalExpr(condExpr, env, line.lineNo, fnScope))) {
            round++;
            emit(line.lineNo, 'loop', `While round ${round}: "${condExpr}" is True`, { round, cond: condExpr, remaining: ['...'] }, env, null, fnScope);
            execBlock(sub.block, env, fnScope);
          }
          emit(line.lineNo, 'condition', `Gate "${condExpr}" → False (loop ended)`, { expr: condExpr, result: false }, env, null, fnScope);
          i = sub.nextIdx;
          continue;
        }

        const augM = t.match(/^([A-Za-z_]\w*)\s*(\+=|-=|\*=)\s*(.+)$/);
        if (augM) {
          const name = augM[1];
          if (!(name in env)) throw translateError('NameError', name, line.lineNo);
          const oldVal = env[name];
          const rhs = evalExpr(augM[3], env, line.lineNo, fnScope);
          let nextVal = oldVal;
          if (augM[2] === '+=') nextVal = oldVal + rhs;
          else if (augM[2] === '-=') nextVal = oldVal - rhs;
          else if (augM[2] === '*=') nextVal = oldVal * rhs;
          emit(line.lineNo, 'calculate', `Calculate ${oldVal} ${augM[2][0]} ${rhs} → ${nextVal}`, { expr: `${name} ${augM[2]} ${augM[3]}`, substituted: `${oldVal} ${augM[2][0]} ${rhs}`, result: nextVal }, env, null, fnScope);
          env[name] = nextVal;
          emit(line.lineNo, 'store', `Stored ${nextVal} into ${name}`, { varName: name, newValue: nextVal, oldValue: oldVal }, env, name, fnScope);
          i++;
          continue;
        }

        const assignM = t.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
        if (assignM) {
          const name = assignM[1];
          const oldVal = name in env ? env[name] : undefined;
          const val = evalExpr(assignM[2], env, line.lineNo, fnScope);
          env[name] = val;
          if (Array.isArray(val)) {
            emit(line.lineNo, 'list', `Created list ${name} with ${val.length} slots`, { listName: name, items: val.slice(), activeIndex: -1 }, env, name, fnScope);
          } else {
            emit(line.lineNo, 'store', `Stored ${val} into ${name}`, { varName: name, newValue: val, oldValue: oldVal }, env, name, fnScope);
          }
          i++;
          continue;
        }

        throw translateError('SyntaxError', `unsupported or invalid statement "${t}"`, line.lineNo);
      }
      return null;
    }

    try {
      execBlock(parsed, globalEnv);
      return { ok: true, output, steps, vars: globalEnv, error: null };
    } catch (err) {
      return {
        ok: false,
        output,
        steps,
        vars: globalEnv,
        error: err && err.friendly ? err : translateError('SyntaxError', String(err), null)
      };
    }
  }

  global.LogicCraftTracer = {
    escapeHtml,
    translateError,
    runPythonTrace
  };
})(window);
