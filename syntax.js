(function () {
  var KEYWORDS = {
    cs: 'abstract as base bool break byte case catch char class const continue default delegate do double else enum event false float for foreach get if in int interface internal is long namespace new null object out override params private protected public readonly ref return sealed set static string struct switch this throw true try typeof uint ulong using var virtual void while',
    cpp: 'auto bool break case char class const constexpr continue default delete do double else enum false float for if inline int long namespace new nullptr private protected public return short signed sizeof static struct switch template this true typedef typename unsigned using virtual void while',
    c: 'bool break case char const continue default do double else enum float for if inline int long return short signed sizeof static struct switch typedef unsigned void while',
    gd: 'and await bool break class class_name const continue elif else enum extends false float for func if in int is match not null or pass return self signal static true var void while'
  };

  var C_COMMENT = ['comment', /\/\/.*|\/\*[\s\S]*?\*\//];
  var STRING = ['str', /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/];
  var COMMON = [STRING, ['num', /\b0x[\da-fA-F]+\b|\b\d+(?:\.\d+)?f?\b/], ['id', /[A-Za-z_]\w*/]];

  var RULES = {
    cs: [C_COMMENT, ['meta', /(?<=^[ \t]*\[)\w+|#\w+/]].concat(COMMON),
    cpp: [C_COMMENT, ['meta', /#\w+/], ['str', /<[\w./]+\.h>/]].concat(COMMON),
    gd: [['comment', /#.*/], ['meta', /@\w+/]].concat(COMMON),
    ps: [['comment', /#.*/], ['fn', /(?<=^[ \t]*)[\w-]+/], ['kw', /(?<=\s)-\w+/], STRING]
  };
  RULES.c = RULES.cpp;

  var PATTERN = {};
  Object.keys(RULES).forEach(function (lang) {
    PATTERN[lang] = new RegExp(RULES[lang].map(function (r) { return '(' + r[1].source + ')'; }).join('|'), 'gm');
    KEYWORDS[lang] = new Set((KEYWORDS[lang] || '').split(' '));
  });

  var CALL = /\s*(?:<[\w\s,<>]*>)?\s*\(/y;

  function identifier(word, text, start, end, keywords) {
    var member = text[start - 1] === '.';
    if (!member && keywords.has(word)) return 'kw';
    CALL.lastIndex = end;
    if (CALL.test(text)) return 'fn';
    if (/^[A-Z][A-Z\d_]+$/.test(word)) return 'const';
    if (member) return 'member';
    if (/^[A-Z]/.test(word)) return 'type';
    return null;
  }

  function highlight(code, lang) {
    var text = code.textContent, out = document.createDocumentFragment(), last = 0, m;
    var pattern = PATTERN[lang], rules = RULES[lang];
    pattern.lastIndex = 0;
    while ((m = pattern.exec(text))) {
      if (!m[0]) { pattern.lastIndex++; continue; }
      var i = 1;
      while (m[i] === undefined) i++;
      var kind = rules[i - 1][0];
      if (kind === 'id') kind = identifier(m[0], text, m.index, m.index + m[0].length, KEYWORDS[lang]);
      if (!kind) continue;
      out.append(text.slice(last, m.index));
      var span = document.createElement('span');
      span.className = 'tok-' + kind;
      span.textContent = m[0];
      out.append(span);
      last = m.index + m[0].length;
    }
    out.append(text.slice(last));
    code.replaceChildren(out);
  }

  document.querySelectorAll('[data-lang] code').forEach(function (code) {
    var lang = code.closest('[data-lang]').dataset.lang;
    if (PATTERN[lang]) highlight(code, lang);
  });
})();
