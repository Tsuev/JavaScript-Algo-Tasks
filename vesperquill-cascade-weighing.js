// Задача: Vesperquill Cascade Weighing
// Сложность: medium
// Дата генерации: 2026-11-28

// Условие задачи
// В обсерватории Vesperquill есть каскад из n чаш. Чаша с номером i (1 ≤ i ≤ n) имеет массу a_i.
// 
// Для отрезка чаш [l, r] каскадный вес определяется как:
// a_l * 1 + a_{l+1} * 2 + ... + a_r * (r - l + 1).
// То есть самая левая чаша отрезка даёт вклад с коэффициентом 1, следующая — с коэффициентом 2, и так далее.
// 
// Нужно обработать q запросов двух видов:
// 1 l r x — добавить x к массе каждой чаши с номерами от l до r;
// 2 l r — вывести каскадный вес отрезка [l, r] по модулю 1_000_000_007.
// 
// Формат входных данных:
// В первой строке заданы n и q.
// Во второй строке заданы n целых чисел a_1, ..., a_n.
// В следующих q строках идут запросы. Каждый запрос начинается с типа: 1 или 2. Для типа 1 далее идут l, r, x; для типа 2 — l и r. Все номера чаш 1-индексированные, l ≤ r.
// 
// Формат результата:
// Для каждого запроса типа 2 выведите одно целое число — каскадный вес отрезка по модулю 1_000_000_007.
// 
// Ограничения:
// 1 ≤ n, q ≤ 2 * 10^5; 0 ≤ a_i, x ≤ 10^9.
// 
// Пример:
// Вход:
// 5 5
// 1 2 3 4 5
// 2 1 5
// 1 2 4 10
// 2 1 5
// 2 2 4
// 2 3 3
// 
// Выход:
// 55
// 145
// 80
// 13

function solveCascadeWeighing(n, initialWeights, queries) {
  const MOD = 1000000007n;

  // Приводим значение к диапазону [0, MOD).
  const mod = (v) => {
    const r = v % MOD;
    return r < 0n ? r + MOD : r;
  };

  const size = 4 * n + 5;
  const sumA = Array(size).fill(0n);
  const sumPos = Array(size).fill(0n);
  const posWeight = Array(size).fill(0n); // сумма (i+1) по сегменту
  const lazy = Array(size).fill(0n);

  const apply = (v, l, r, x) => {
    const cnt = BigInt(r - l + 1);
    sumA[v] = mod(sumA[v] + x * cnt);
    sumPos[v] = mod(sumPos[v] + x * posWeight[v]);
    lazy[v] = mod(lazy[v] + x);
  };

  const build = (v, l, r) => {
    if (l === r) {
      const value = mod(BigInt(initialWeights[l]));
      sumA[v] = value;
      posWeight[v] = BigInt(l + 1);
      sumPos[v] = mod(value * posWeight[v]);
      return;
    }
    const mid = (l + r) >> 1;
    build(v * 2, l, mid);
    build(v * 2 + 1, mid + 1, r);
    sumA[v] = mod(sumA[v * 2] + sumA[v * 2 + 1]);
    sumPos[v] = mod(sumPos[v * 2] + sumPos[v * 2 + 1]);
    posWeight[v] = mod(posWeight[v * 2] + posWeight[v * 2 + 1]);
  };

  const push = (v, l, r) => {
    if (lazy[v] === 0n || l === r) return;
    const mid = (l + r) >> 1;
    apply(v * 2, l, mid, lazy[v]);
    apply(v * 2 + 1, mid + 1, r, lazy[v]);
    lazy[v] = 0n;
  };

  const update = (v, l, r, ql, qr, x) => {
    if (ql <= l && r <= qr) {
      apply(v, l, r, x);
      return;
    }
    push(v, l, r);
    const mid = (l + r) >> 1;
    if (ql <= mid) update(v * 2, l, mid, ql, qr, x);
    if (qr > mid) update(v * 2 + 1, mid + 1, r, ql, qr, x);
    sumA[v] = mod(sumA[v * 2] + sumA[v * 2 + 1]);
    sumPos[v] = mod(sumPos[v * 2] + sumPos[v * 2 + 1]);
  };

  const query = (v, l, r, ql, qr) => {
    if (ql <= l && r <= qr) {
      return [sumA[v], sumPos[v]];
    }
    push(v, l, r);
    const mid = (l + r) >> 1;
    let resA = 0n;
    let resPos = 0n;
    if (ql <= mid) {
      const [a, p] = query(v * 2, l, mid, ql, qr);
      resA = mod(resA + a);
      resPos = mod(resPos + p);
    }
    if (qr > mid) {
      const [a, p] = query(v * 2 + 1, mid + 1, r, ql, qr);
      resA = mod(resA + a);
      resPos = mod(resPos + p);
    }
    return [resA, resPos];
  };

  build(1, 0, n - 1);
  const answers = [];

  for (const q of queries) {
    if (q[0] === 1) {
      const l = q[1] - 1;
      const r = q[2] - 1;
      const x = mod(BigInt(q[3]));
      update(1, 0, n - 1, l, r, x);
    } else {
      const l = q[1] - 1;
      const r = q[2] - 1;
      const [total, weighted] = query(1, 0, n - 1, l, r);
      // weighted = Σ a_i * (i+1), поэтому каскадная сумма на [l, r]
      // равна weighted - l * total (здесь l уже 0-индексный).
      const ans = mod(weighted - BigInt(l) * total);
      answers.push(Number(ans));
    }
  }

  return answers;
}
