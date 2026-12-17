import type { ModuleId, Question } from '../types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let dynCounter = 1;
function nextDynId(mod: ModuleId): string {
  return `dyn-${mod}-${Date.now()}-${dynCounter++}`;
}

function genM09(): Question {
  const variant = randInt(1, 3);
  if (variant === 1) {
    // Handshaking Lemma: edges from regular graph
    const n = pick([6, 8, 10, 12, 14]);
    const k = randInt(2, Math.min(5, n - 1));
    const edges = (n * k) / 2;
    return {
      id: nextDynId('m09'),
      module: 'm09',
      subtopic: 'Handshaking Lemma',
      type: 'input',
      difficulty: 1,
      prompt: `Suatu graf teratur berderajat $${k}$ memiliki $${n}$ simpul. Berapa banyak sisinya?`,
      answer: String(edges),
      explanation: `Dengan Handshaking Lemma, $\\sum d(v) = 2|E| \\Rightarrow ${n} \\cdot ${k} = 2|E| \\Rightarrow |E| = ${edges}$.`,
      isDynamic: true,
    };
  }
  if (variant === 2) {
    // Edges in K_n
    const n = randInt(5, 12);
    const edges = (n * (n - 1)) / 2;
    return {
      id: nextDynId('m09'),
      module: 'm09',
      subtopic: 'Graf Lengkap',
      type: 'input',
      difficulty: 1,
      prompt: `Berapa banyak sisi pada graf lengkap $K_{${n}}$?`,
      answer: String(edges),
      explanation: `Graf lengkap $K_n$ memiliki $\\frac{n(n-1)}{2} = \\frac{${n} \\cdot ${n - 1}}{2} = ${edges}$ sisi.`,
      isDynamic: true,
    };
  }
  // Complement graph edges
  const n = randInt(5, 9);
  const maxE = (n * (n - 1)) / 2;
  const eG = randInt(3, maxE - 2);
  const eComp = maxE - eG;
  return {
    id: nextDynId('m09'),
    module: 'm09',
    subtopic: 'Komplemen Graf',
    type: 'input',
    difficulty: 2,
    prompt: `Graf sederhana $G$ memiliki $${n}$ simpul dan $${eG}$ sisi. Berapa banyak sisi pada komplemen graf $\\bar{G}$?`,
    answer: String(eComp),
    explanation: `$|E(K_{${n}})| = ${maxE}$, sehingga $|E(\\bar{G})| = ${maxE} - ${eG} = ${eComp}$.`,
    isDynamic: true,
  };
}

function genM10(): Question {
  const variant = randInt(1, 3);
  if (variant === 1) {
    // Forest edges
    const k = randInt(2, 6);
    const n = randInt(k * 3, k * 6);
    const edges = n - k;
    return {
      id: nextDynId('m10'),
      module: 'm10',
      subtopic: 'Forest',
      type: 'input',
      difficulty: 1,
      prompt: `Sebuah forest terdiri dari $${k}$ pohon dengan total $${n}$ simpul. Berapa total sisinya?`,
      answer: String(edges),
      explanation: `Forest dengan $n$ simpul dan $k$ pohon memiliki $n - k = ${n} - ${k} = ${edges}$ sisi.`,
      isDynamic: true,
    };
  }
  if (variant === 2) {
    // Full m-ary tree leaves
    const m = pick([2, 3, 4, 5]);
    const internal = randInt(4, 15);
    const leaves = (m - 1) * internal + 1;
    return {
      id: nextDynId('m10'),
      module: 'm10',
      subtopic: 'Pohon m-ary Penuh',
      type: 'input',
      difficulty: 2,
      prompt: `Pohon $${m}$-ary penuh memiliki $${internal}$ simpul dalam. Berapa banyak daunnya?`,
      answer: String(leaves),
      explanation: `Pada pohon $m$-ary penuh, $\\ell = (m-1)i + 1 = (${m}-1)(${internal}) + 1 = ${leaves}$.`,
      isDynamic: true,
    };
  }
  // Perfect binary tree nodes
  const h = randInt(2, 6);
  const nodes = Math.pow(2, h + 1) - 1;
  return {
    id: nextDynId('m10'),
    module: 'm10',
    subtopic: 'Perfect Binary Tree',
    type: 'input',
    difficulty: 1,
    prompt: `Berapa total simpul pada perfect binary tree dengan tinggi $h = ${h}$?`,
    answer: String(nodes),
    explanation: `Perfect binary tree tinggi $h$ memiliki $2^{h+1} - 1 = 2^{${h + 1}} - 1 = ${nodes}$ simpul.`,
    isDynamic: true,
  };
}

function genM11(): Question {
  const variant = randInt(1, 3);
  if (variant === 1) {
    // 0-indexed heap parent
    const i = randInt(3, 18);
    const parent = Math.floor((i - 1) / 2);
    return {
      id: nextDynId('m11'),
      module: 'm11',
      subtopic: 'Indeks Array Heap',
      type: 'input',
      difficulty: 1,
      prompt: `Pada array heap 0-indexed, berapakah indeks parent dari simpul pada indeks $${i}$?`,
      answer: String(parent),
      explanation: `Untuk 0-indexed, $\\text{parent}(i) = \\lfloor (i-1)/2 \\rfloor = \\lfloor ${i - 1}/2 \\rfloor = ${parent}$.`,
      isDynamic: true,
    };
  }
  if (variant === 2) {
    // 0-indexed heap right child
    const i = randInt(1, 10);
    const right = 2 * i + 2;
    return {
      id: nextDynId('m11'),
      module: 'm11',
      subtopic: 'Indeks Array Heap',
      type: 'input',
      difficulty: 1,
      prompt: `Pada array heap 0-indexed, berapakah indeks anak kanan dari simpul pada indeks $${i}$?`,
      answer: String(right),
      explanation: `Untuk 0-indexed, anak kanan berada pada indeks $2i + 2 = 2(${i}) + 2 = ${right}$.`,
      isDynamic: true,
    };
  }
  // Min height BST
  const n = pick([15, 31, 50, 64, 100, 127, 255, 500, 1000]);
  const h = Math.floor(Math.log2(n));
  return {
    id: nextDynId('m11'),
    module: 'm11',
    subtopic: 'Tinggi BST',
    type: 'input',
    difficulty: 2,
    prompt: `Berapa tinggi minimum BST yang memuat $${n}$ kunci?`,
    answer: String(h),
    explanation: `Tinggi minimum BST dengan $n$ kunci adalah $\\lfloor \\log_2 n \\rfloor = \\lfloor \\log_2 ${n} \\rfloor = ${h}$.`,
    isDynamic: true,
  };
}

function genM12(): Question {
  const variant = randInt(1, 2);
  if (variant === 1) {
    const v = randInt(6, 25);
    return {
      id: nextDynId('m12'),
      module: 'm12',
      subtopic: 'Sifat MST',
      type: 'input',
      difficulty: 1,
      prompt: `Graf terhubung berbobot memiliki $${v}$ simpul dan $${v + randInt(5, 20)}$ sisi. Berapa jumlah sisi tepat pada Minimum Spanning Tree-nya?`,
      answer: String(v - 1),
      explanation: `MST dari graf terhubung dengan $V$ simpul selalu memiliki tepat $V - 1 = ${v} - 1 = ${v - 1}$ sisi.`,
      isDynamic: true,
    };
  }
  const v = randInt(5, 14);
  const k = randInt(2, 4);
  const edgesNeeded = v - k;
  return {
    id: nextDynId('m12'),
    module: 'm12',
    subtopic: 'Kruskal Klastering',
    type: 'input',
    difficulty: 2,
    prompt: `Dalam klastering berbasis Kruskal pada $${v}$ simpul, algoritma dihentikan saat tersisa tepat $${k}$ komponen. Berapa sisi yang telah diterima?`,
    answer: String(edgesNeeded),
    explanation: `Mulai dari $${v}$ komponen, setiap sisi diterima mengurangi 1 komponen. Untuk tersisa $${k}$ komponen dibutuhkan $${v} - ${k} = ${edgesNeeded}$ sisi.`,
    isDynamic: true,
  };
}

function genM13(): Question {
  const variant = randInt(1, 2);
  if (variant === 1) {
    const v = randInt(5, 15);
    return {
      id: nextDynId('m13'),
      module: 'm13',
      subtopic: 'Iterasi Bellman-Ford',
      type: 'input',
      difficulty: 1,
      prompt: `Graf berarah memiliki $|V| = ${v}$ simpul. Berapa kali iterasi relaksasi seluruh sisi pada Fase 2 algoritma Bellman-Ford?`,
      answer: String(v - 1),
      explanation: `Bellman-Ford melakukan relaksasi seluruh sisi sebanyak $|V| - 1 = ${v} - 1 = ${v - 1}$ kali.`,
      isDynamic: true,
    };
  }
  const distU = randInt(4, 20);
  const w = randInt(-6, 10);
  const distV = randInt(distU + w - 3, distU + w + 6);
  const newDistV = Math.min(distV, distU + w);
  return {
    id: nextDynId('m13'),
    module: 'm13',
    subtopic: 'Edge Relaxation',
    type: 'input',
    difficulty: 2,
    prompt: `Diketahui $L(u) = ${distU}$, $L(v) = ${distV}$, dan bobot sisi $w(u, v) = ${w}$. Berapa nilai $L(v)$ setelah relaksasi sisi $(u, v)$?`,
    answer: String(newDistV),
    explanation: `$L(v) = \\min(L(v), L(u) + w(u,v)) = \\min(${distV}, ${distU} + (${w})) = \\min(${distV}, ${distU + w}) = ${newDistV}$.`,
    isDynamic: true,
  };
}

function genM14(): Question {
  const variant = randInt(1, 3);
  if (variant === 1) {
    // D_30 or D_70 operations
    const n = pick([30, 70, 210]);
    const divs: number[] = [];
    for (let d = 1; d <= n; d++) {
      if (n % d === 0) divs.push(d);
    }
    const a = pick(divs.filter((x) => x > 1 && x < n));
    const b = pick(divs.filter((x) => x > 1 && x < n && x !== a));
    const op = pick(['+', '·'] as const);
    const res = op === '+' ? lcm(a, b) : gcd(a, b);
    const opName = op === '+' ? 'kpk' : 'fpb';
    return {
      id: nextDynId('m14'),
      module: 'm14',
      subtopic: `Operasi pada D_${n}`,
      type: 'input',
      difficulty: 2,
      prompt: `Pada aljabar Boolean $D_{${n}}$, hitung nilai $${a} ${op === '+' ? '+' : '\\cdot'} ${b}$.`,
      answer: String(res),
      explanation: `Di $D_{${n}}$, $${op === '+' ? 'x+y = \\text{kpk}(x,y)' : 'xy = \\text{fpb}(x,y)'}$, sehingga $\\text{${opName}}(${a}, ${b}) = ${res}$.`,
      isDynamic: true,
    };
  }
  if (variant === 2) {
    // Size from atoms
    const atoms = randInt(3, 8);
    const size = Math.pow(2, atoms);
    return {
      id: nextDynId('m14'),
      module: 'm14',
      subtopic: 'Ukuran Aljabar Boolean',
      type: 'input',
      difficulty: 1,
      prompt: `Suatu aljabar Boolean berhingga memiliki $${atoms}$ atom. Berapa banyak elemennya?`,
      answer: String(size),
      explanation: `Menurut teorema ukuran, $|B| = 2^n = 2^{${atoms}} = ${size}$.`,
      isDynamic: true,
    };
  }
  // Number of isomorphisms
  const atoms = randInt(3, 6);
  const iso = factorial(atoms);
  return {
    id: nextDynId('m14'),
    module: 'm14',
    subtopic: 'Jumlah Isomorfisme',
    type: 'input',
    difficulty: 2,
    prompt: `Berapa banyak isomorfisme berbeda antara dua aljabar Boolean berhingga yang masing-masing memiliki $${atoms}$ atom?`,
    answer: String(iso),
    explanation: `Setiap isomorfisme ditentukan oleh permutasi pemetaan atom, sehingga jumlahnya $n! = ${atoms}! = ${iso}$.`,
    isDynamic: true,
  };
}

export function generateDynamicQuestion(modules: ModuleId[]): Question {
  const mod = pick(modules);
  switch (mod) {
    case 'm09':
      return genM09();
    case 'm10':
      return genM10();
    case 'm11':
      return genM11();
    case 'm12':
      return genM12();
    case 'm13':
      return genM13();
    case 'm14':
      return genM14();
  }
}
