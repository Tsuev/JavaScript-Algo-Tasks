// Задача: Cobalt Cicada Emergence Ordering
// Сложность: hard
// Дата генерации: 2026-12-31

// Условие задачи
// В долине пробуждаются n цикад. У каждой цикады i (1 ≤ i ≤ n) своя периодичность появления: она выходит из земли в моменты времени r_i, r_i + p_i, r_i + 2p_i, ..., где p_i — её период (2 ≤ p_i ≤ 10^6), а r_i — момент первого появления (0 ≤ r_i < p_i). Гарантируется, что все периоды p_i попарно взаимно просты.
// 
// Момент времени t называется моментом появления, если в этот момент выходит хотя бы одна цикада. Требуется найти k-й по счёту (1-индексированный) момент появления t и определить, какие цикады появляются в этот момент. Если в момент t выходит несколько цикад, их номера выводятся по возрастанию; сам момент t учитывается ровно один раз независимо от количества цикад.
// 
// Формат входных данных:
// - Первая строка: два целых числа n и k (1 ≤ n ≤ 12, 1 ≤ k ≤ 10^18).
// - Следующие n строк: по два целых числа p_i и r_i — период и момент первого появления цикады i.
// 
// Формат результата:
// - Первая строка: k-й момент появления t (целое число).
// - Вторая строка: через пробел номера всех цикад, появляющихся в момент t, по возрастанию (1-индексированные).
// 
// Пример 1:
// Вход:
// 3 5
// 3 1
// 5 0
// 7 2
// Выход:
// 5
// 2
// 
// Пояснение: цикада 1 появляется в 1, 4, 7, ...; цикада 2 — в 0, 5, 10, ...; цикада 3 — в 2, 9, 16, ... . Объединённые моменты появления: 0 (цикада 2), 1 (1), 2 (3), 4 (1), 5 (2), 7 (1), 9 (3), 10 (1 и 2), ... . Пятый по счёту — 5, и в нём появляется только цикада 2.
// 
// Пример 2:
// Вход:
// 3 8
// 3 1
// 5 0
// 7 2
// Выход:
// 10
// 1 2
// 
// Пояснение: восьмой момент появления — 10; в нём появляются цикады 1 (10 ≡ 1 mod 3) и 2 (10 ≡ 0 mod 5).

function solve(n, k, cycles) {
  // cycles — массив пар [p_i, r_i]: период и момент первого появления.
  // Всё переводим в BigInt: k до 10^18, а искомый момент может быть порядка 10^24.
  const periods = cycles.map(([p]) => BigInt(p));
  const offsets = cycles.map(([, r]) => BigInt(r));
  const K = BigInt(k);

  // Обратный элемент a^{-1} mod m (вызывается только когда gcd(a, m) = 1).
  function modInverse(a, m) {
    let [oldR, r] = [a, m];
    let [oldS, s] = [1n, 0n];
    while (r !== 0n) {
      const q = oldR / r;
      [oldR, r] = [r, oldR - q * r];
      [oldS, s] = [s, oldS - q * s];
    }
    return ((oldS % m) + m) % m;
  }

  // Для каждого непустого подмножества цикад предвычисляем:
  //   subsetMod[mask]  — произведение их периодов (модуль системы);
  //   subsetRem[mask]  — наименьшее неотрицательное решение системы
  //                      t ≡ r_i (mod p_i) для всех i из mask;
  //   subsetSign[mask] — знак в формуле включений-исключений.
  // Периоды попарно взаимно просты, поэтому система по КТО всегда разрешима.
  const totalMasks = 1 << n;
  const subsetMod = new Array(totalMasks).fill(0n);
  const subsetRem = new Array(totalMasks).fill(0n);
  const subsetSign = new Int8Array(totalMasks);

  for (let mask = 1; mask < totalMasks; mask++) {
    const lsb = mask & -mask;
    const idx = 31 - Math.clz32(lsb);
    const prev = mask ^ lsb;

    if (prev === 0) {
      // Одноэлементное подмножество.
      subsetMod[mask] = periods[idx];
      subsetRem[mask] = offsets[idx];
      subsetSign[mask] = 1;
    } else {
      // Сливаем сравнение (R1, M1) с новым (R2, M2) по китайской теореме об остатках:
      // ищем q так, чтобы R1 + M1*q ≡ R2 (mod M2).
      const M1 = subsetMod[prev];
      const R1 = subsetRem[prev];
      const M2 = periods[idx];
      const R2 = offsets[idx];

      const inv = modInverse(M1 % M2, M2);
      const delta = ((R2 - R1) % M2 + M2) % M2;
      const q = (delta * inv) % M2;

      subsetRem[mask] = R1 + M1 * q;
      subsetMod[mask] = M1 * M2;
      subsetSign[mask] = -subsetSign[prev];
    }
  }

  // Число различных моментов появления на отрезке [0, T].
  // Считаем включениями-исключениями по всем непустым подмножествам цикад.
  function countDistinct(T) {
    let total = 0n;
    for (let mask = 1; mask < totalMasks; mask++) {
      const r = subsetRem[mask];
      if (r > T) continue; // прогрессия ещё не началась
      const p = subsetMod[mask];
      // Прогрессия r, r+p, r+2p, ... ; при p > T в [0, T] попадает только r.
      const cnt = p > T ? 1n : (T - r) / p + 1n;
      total += subsetSign[mask] > 0 ? cnt : -cnt;
    }
    return total;
  }

  // Безопасная верхняя граница ответа: k-е появление цикады с наименьшим
  // периодом уже даёт не меньше k различных моментов.
  let minP = periods[0];
  let minR = offsets[0];
  for (let i = 1; i < n; i++) {
    if (periods[i] < minP) {
      minP = periods[i];
      minR = offsets[i];
    }
  }
  let hi = minR + (K - 1n) * minP;

  // Бинарный поиск наименьшего T, для которого countDistinct(T) >= K.
  // Инвариант: countDistinct(lo) < K <= countDistinct(hi).
  let lo = -1n;
  while (lo + 1n < hi) {
    const mid = (lo + hi) >> 1n;
    if (countDistinct(mid) >= K) hi = mid;
    else lo = mid;
  }

  // Момент hi — это в точности k-й момент появления. Собираем всех, кто
  // появляется в этот момент: t ≡ r_i (mod p_i) и t >= r_i.
  const cicadas = [];
  for (let i = 0; i < n; i++) {
    if (hi >= offsets[i] && (hi - offsets[i]) % periods[i] === 0n) {
      cicadas.push(i + 1);
    }
  }

  return { time: hi, cicadas };
}
