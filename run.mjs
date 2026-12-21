// Fastest Phone Normalizer: one pass over the input bytes, no per-line
// strings or allocations. Digits collect in a reused typed array, answers
// land in one preallocated output buffer, and each calling code's rule
// (allowed national lengths as a bit mask, trunk-0 flag, Italy's kept 0)
// is packed into a small integer indexed by the code itself.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
const L = buf.length;

// Packed info: bit (len - 6) set for each allowed national length,
// 64 = drop one trunk 0, 128 = national number may begin with 0 (Italy).
const T2 = new Uint8Array(100);
T2[20] = 92; T2[27] = 72; T2[30] = 16; T2[31] = 72; T2[32] = 76;
T2[33] = 72; T2[34] = 8; T2[39] = 191; T2[40] = 72; T2[41] = 72;
T2[44] = 88; T2[45] = 4; T2[46] = 78; T2[47] = 4; T2[48] = 8;
T2[49] = 127; T2[51] = 76; T2[52] = 16; T2[55] = 112; T2[56] = 8;
T2[60] = 92; T2[61] = 72; T2[64] = 92; T2[65] = 4; T2[66] = 76;
T2[81] = 88; T2[82] = 92; T2[84] = 88; T2[86] = 112; T2[90] = 80;
T2[91] = 80; T2[92] = 88; T2[94] = 72;
const T3 = new Uint8Array(1000);
T3[212] = 72; T3[234] = 84; T3[254] = 72; T3[351] = 8; T3[353] = 78;
T3[380] = 72; T3[420] = 8; T3[852] = 4; T3[886] = 76; T3[966] = 72;
T3[971] = 76; T3[972] = 76;

// Worst case per input byte is an empty line: 1 byte in, "INVALID\n" out.
const out = Buffer.allocUnsafe(L * 8 + 16);
const d = new Uint8Array(80);
let o = 0;
let i = 0;

while (i < L) {
  let n = 0;      // digits collected for this line
  let plus = 0;
  let bad = 0;

  // Scan the number part of one line.
  while (i < L) {
    const c = buf[i];
    if (c === 10) { i++; break; }
    i++;
    if (c >= 48 && c <= 57) { d[n++] = c - 48; continue; }
    if (c === 32 || c === 9 || c === 45 || c === 46 || c === 47 ||
        c === 40 || c === 41 || c === 13) continue;
    if (c === 43) {
      if (plus || n > 0) bad = 1;
      plus = 1;
      continue;
    }
    if (c === 35 || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
      // First letter or #: the rest of the line must be an extension.
      const j = i - 1;
      let k = 0;
      if (c === 35 || (c & 223) === 88) {
        k = j + 1; // # or x
      } else if ((c & 223) === 69 && (buf[j + 1] & 223) === 88 &&
                 (buf[j + 2] & 223) === 84) {
        if (buf[j + 3] === 46) k = j + 4; // ext.
        else if ((buf[j + 3] & 223) === 69 && (buf[j + 4] & 223) === 78 &&
                 (buf[j + 5] & 223) === 83 && (buf[j + 6] & 223) === 73 &&
                 (buf[j + 7] & 223) === 79 && (buf[j + 8] & 223) === 78) {
          k = j + 9; // extension
        } else k = j + 3; // ext
      }
      if (k === 0) {
        bad = 1;
      } else {
        while (k < L && (buf[k] === 32 || buf[k] === 9)) k++;
        let dc = 0;
        while (k < L && buf[k] >= 48 && buf[k] <= 57) { k++; dc++; }
        if (dc < 1 || dc > 6) {
          bad = 1;
        } else {
          while (k < L && (buf[k] === 32 || buf[k] === 9)) k++;
          if (k < L && buf[k] === 13) k++;
          if (k < L && buf[k] !== 10) bad = 1;
        }
      }
      // Whatever the tail was, this line is finished.
      if (k > 0 && k < L && buf[k] === 10) i = k + 1;
      else if (k >= L) i = L;
      else {
        const e = buf.indexOf(10, i);
        i = e < 0 ? L : e + 1;
      }
      break;
    }
    // Any other character settles the line; skip to its end.
    bad = 1;
    const e = buf.indexOf(10, i);
    i = e < 0 ? L : e + 1;
    break;
  }

  // Decide the line from its digits.
  let s = 0; // index where the calling code starts
  if (!bad && n > 0 && !plus) {
    if (d[0] === 0 && n > 1 && d[1] === 0) s = 2;                    // 00
    else if (d[0] === 0 && n > 2 && d[1] === 1 && d[2] === 1) s = 3; // 011
    else if (d[0] === 0) bad = 1;                                    // trunk, no country
    else if (n === 10 && d[0] >= 2) s = -1;                          // North American national
  }
  if (bad || n === 0) {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    continue;
  }
  if (s === -1) {
    out[o++] = 43; out[o++] = 49;
    for (let p = 0; p < 10; p++) out[o++] = d[p] + 48;
    out[o++] = 10;
    continue;
  }
  const m = n - s;
  let clen = 0;
  let info = 0;
  if (d[s] === 1) {
    clen = 1; info = 16; // +1, national length 10, no trunk
  } else if (m >= 2 && (info = T2[d[s] * 10 + d[s + 1]]) !== 0) {
    clen = 2;
  } else if (m >= 3 && (info = T3[d[s] * 100 + d[s + 1] * 10 + d[s + 2]]) !== 0) {
    clen = 3;
  }
  let ns = s + clen; // index where the national number starts
  if (clen > 0 && (info & 64) && ns < n && d[ns] === 0) ns++;
  const natLen = n - ns;
  if (clen === 0 || natLen < 6 || natLen > 11 ||
      ((info >> (natLen - 6)) & 1) === 0 ||
      (clen === 1 ? d[ns] < 2 : !(info & 128) && d[ns] === 0)) {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    continue;
  }
  out[o++] = 43;
  for (let p = s; p < s + clen; p++) out[o++] = d[p] + 48;
  for (let p = ns; p < n; p++) out[o++] = d[p] + 48;
  out[o++] = 10;
}

const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
writeFileSync(outDir + "/" + outName, out.subarray(0, o));
