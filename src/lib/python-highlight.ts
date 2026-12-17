export type PythonTokenType =
  | "comment"
  | "string"
  | "keyword"
  | "builtin"
  | "type"
  | "number"
  | "decorator"
  | "function"
  | "operator"
  | "plain";

export interface PythonToken {
  type: PythonTokenType;
  value: string;
}

const KEYWORDS = new Set([
  "and",
  "as",
  "assert",
  "async",
  "await",
  "break",
  "class",
  "continue",
  "def",
  "del",
  "elif",
  "else",
  "except",
  "False",
  "finally",
  "for",
  "from",
  "global",
  "if",
  "import",
  "in",
  "is",
  "lambda",
  "None",
  "nonlocal",
  "not",
  "or",
  "pass",
  "raise",
  "return",
  "True",
  "try",
  "while",
  "with",
  "yield",
  "match",
  "case",
]);

const BUILTINS = new Set([
  "abs",
  "all",
  "any",
  "bin",
  "bool",
  "chr",
  "dict",
  "divmod",
  "enumerate",
  "filter",
  "float",
  "int",
  "isinstance",
  "len",
  "list",
  "map",
  "max",
  "min",
  "ord",
  "pow",
  "print",
  "range",
  "reversed",
  "round",
  "self",
  "set",
  "sorted",
  "str",
  "sum",
  "tuple",
  "zip",
  "deque",
  "defaultdict",
  "Counter",
  "heapq",
  "heappush",
  "heappop",
  "heapify",
  "bisect_left",
  "bisect_right",
  "lru_cache",
  "cache",
  "inf",
  "math",
  "sys",
  "collections",
]);

const DSA_TYPES = new Set([
  "List",
  "Optional",
  "Dict",
  "Set",
  "Tuple",
  "Any",
  "TreeNode",
  "ListNode",
  "Node",
  "TrieNode",
  "Solution",
  "DisjointSet",
  "UnionFind",
  "MinHeap",
  "MaxHeap",
  "Stack",
  "Queue",
]);

/**
 * Tokenizes Python source code into line-by-line syntax tokens while
 * preserving multiline triple-quoted strings cleanly.
 */
export function tokenizePythonLines(code: string): PythonToken[][] {
  const normalized = (code || "").replace(/\r\n/g, "\n");
  const rawLines = normalized.split("\n");
  const result: PythonToken[][] = [];

  let activeTripleQuote: '"""' | "'''" | null = null;

  for (const line of rawLines) {
    const tokens: PythonToken[] = [];
    let i = 0;
    const n = line.length;
    let expectDefName = false;

    const pushToken = (type: PythonTokenType, value: string) => {
      if (!value) return;
      const last = tokens[tokens.length - 1];
      if (last && last.type === type) {
        last.value += value;
      } else {
        tokens.push({ type, value });
      }
    };

    while (i < n) {
      if (activeTripleQuote) {
        const endIdx = line.indexOf(activeTripleQuote, i);
        if (endIdx === -1) {
          pushToken("string", line.slice(i));
          i = n;
        } else {
          pushToken("string", line.slice(i, endIdx + 3));
          i = endIdx + 3;
          activeTripleQuote = null;
        }
        continue;
      }

      const ch = line[i];

      // Comment
      if (ch === "#") {
        pushToken("comment", line.slice(i));
        break;
      }

      // Whitespace
      if (ch === " " || ch === "\t") {
        let j = i + 1;
        while (j < n && (line[j] === " " || line[j] === "\t")) j++;
        pushToken("plain", line.slice(i, j));
        i = j;
        continue;
      }

      // Decorator
      if (ch === "@" && tokens.every((t) => t.type === "plain" && !t.value.trim())) {
        let j = i + 1;
        while (j < n && /[a-zA-Z0-9_.]/.test(line[j])) j++;
        pushToken("decorator", line.slice(i, j));
        i = j;
        continue;
      }

      // String literal with optional prefix (f, r, b, u)
      const prefixMatch = line.slice(i).match(/^([fFrRbBuU]{1,2})("""|'''|"|')/);
      if (prefixMatch || ch === '"' || ch === "'") {
        const prefixLen = prefixMatch ? prefixMatch[1].length : 0;
        const quoteStart = i + prefixLen;
        const triple = line.slice(quoteStart, quoteStart + 3);
        if (triple === '"""' || triple === "'''") {
          const endIdx = line.indexOf(triple, quoteStart + 3);
          if (endIdx === -1) {
            pushToken("string", line.slice(i));
            activeTripleQuote = triple;
            i = n;
          } else {
            pushToken("string", line.slice(i, endIdx + 3));
            i = endIdx + 3;
          }
          continue;
        }
        const quote = line[quoteStart];
        let j = quoteStart + 1;
        while (j < n) {
          if (line[j] === "\\") {
            j += 2;
            continue;
          }
          if (line[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        pushToken("string", line.slice(i, j));
        i = j;
        expectDefName = false;
        continue;
      }

      // Number
      if (/[0-9]/.test(ch) || (ch === "." && i + 1 < n && /[0-9]/.test(line[i + 1]))) {
        const numMatch = line
          .slice(i)
          .match(/^(?:0[xXbBoO][0-9a-fA-F_]+|[0-9_]+(?:\.[0-9_]*)?(?:[eE][+-]?[0-9_]+)?|\.[0-9_]+(?:[eE][+-]?[0-9_]+)?)/);
        if (numMatch) {
          pushToken("number", numMatch[0]);
          i += numMatch[0].length;
          expectDefName = false;
          continue;
        }
      }

      // Identifier
      if (/[a-zA-Z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[a-zA-Z0-9_]/.test(line[j])) j++;
        const word = line.slice(i, j);
        if (expectDefName) {
          pushToken("function", word);
          expectDefName = false;
        } else if (KEYWORDS.has(word)) {
          pushToken("keyword", word);
          if (word === "def" || word === "class") {
            expectDefName = true;
          }
        } else if (DSA_TYPES.has(word)) {
          pushToken("type", word);
        } else if (BUILTINS.has(word)) {
          pushToken("builtin", word);
        } else if (j < n && line[j] === "(") {
          pushToken("function", word);
        } else {
          pushToken("plain", word);
        }
        i = j;
        continue;
      }

      // Operators / punctuation
      if ("+-*/%=<>!&|^~:".includes(ch)) {
        pushToken("operator", ch);
        i++;
        continue;
      }

      pushToken("plain", ch);
      i++;
    }

    result.push(tokens);
  }

  return result;
}
