// Задача: Kestrelwick Cipher Weaving
// Сложность: hard
// Дата генерации: 2026-12-12

// Условие задачи
// **Kestrelwick Cipher Weaving**
// 
// В городе Kestrelwick писцы придумали шифр, в котором текст сначала «сдвигают» с помощью ключа, а затем «переплетают»: раскладывают по матрице змейкой и читают столбцы в порядке, заданном ключом.
// 
// Нужно реализовать функцию `kestrelwickCipher(text, key, mode)`, которая при `mode = 'encode'` шифрует строку, а при `mode = 'decode'` — расшифровывает её.
// 
// **Формат входа**
// * `text` — строка из латинских букв `A–Z` (регистр не важен, перед обработкой всё приводится к верхнему). Строка может быть пустой.
// * `key` — непустая строка латинских букв; буквы могут повторяться.
// * `mode` — строка `'encode'` или `'decode'`.
// 
// **Формат результата**
// * Строка заглавных латинских букв (для пустого `text` — пустая строка).
// 
// **Алгоритм**
// 
// Пусть `n` — длина ключа, `len` — длина текста.
// 
// 1. *Перестановка столбцов.* Индексы `0..n-1` сортируются по букве ключа, а при равных буквах — по возрастанию индекса. Полученная последовательность `perm` задаёт порядок чтения столбцов; ранг столбца — это его позиция в `perm`.
// 2. *Сдвиг (слой Цезаря).* Символ с индексом `i` (нумерация с нуля) сдвигается вперёд по алфавиту на `rank[i mod n]` позиций (по модулю 26). При расшифровке — назад на ту же величину.
// 3. *Плетение.* Сдвинутый текст записывается в матрицу из `n` столбцов; число строк `R = ceil(len / n)`. Запись идёт «змейкой»: строка 0 — слева направо, строка 1 — справа налево, строка 2 — снова слева направо и так далее. Ячейки, выходящие за пределы текста (неполная последняя строка), отсутствуют. Затем матрица читается по столбцам в порядке `perm`, каждый столбец — сверху вниз, отсутствующие ячейки пропускаются. Полученная строка и есть шифртекст.
// 
// При расшифровке шаги выполняются в обратном порядке: сначала снимается перестановка (шифртекст режется на куски по столбцам, длины кусков известны из формы матрицы), затем снимается сдвиг.
// 
// **Примеры**
// 
// * `kestrelwickCipher("HELLO", "CAB", "encode")` → `"ENMJO"`
// * `kestrelwickCipher("ENMJO", "CAB", "decode")` → `"HELLO"`
// * `kestrelwickCipher("KESTREL", "DOG", "encode")` → `"STLEMGU"`
// * `kestrelwickCipher("STLEMGU", "DOG", "decode")` → `"KESTREL"`
// * `kestrelwickCipher("", "ANY", "encode")` → `""`
// 
// Разбор первого примера: ключ `CAB` даёт `perm = [1, 2, 0]` и ранги `[2, 0, 1]`. После сдвига `HELLO` превращается в `JEMNO`. Матрица 2×3 заполняется змейкой: строка 0 — `J E M`, строка 1 (справа налево, но ячейка `(1,2)` пуста) — `N` в столбец 1 и `O` в столбец 0. Чтение столбцов в порядке `1, 2, 0` даёт `EN` + `M` + `JO` = `ENMJO`.

const A = 65; // код символа 'A'
const SIZE = 26; // размер латинского алфавита

// Буква -> число 0..25 и обратно; при обратном переводе закольцовываем по модулю.
const toNum = (ch) => ch.charCodeAt(0) - A;
const toChar = (x) => String.fromCharCode(((x % SIZE) + SIZE) % SIZE + A);

// Разбираем ключ один раз: получаем порядок столбцов perm и ранг каждой позиции.
// Буквы ключа задают и перестановку столбцов, и величину сдвига Цезаря.
// Одинаковые буквы различаем по индексу, иначе перестановка была бы неоднозначной.
function keyInfo(key) {
  const n = key.length;
  const perm = Array.from({ length: n }, (_, i) => i);
  perm.sort((a, b) => toNum(key[a]) - toNum(key[b]) || a - b);
  const rank = new Array(n);
  perm.forEach((col, pos) => { rank[col] = pos; });
  return { n, perm, rank };
}

// Порядок обхода ячеек матрицы при плетении: чётные строки пишем слева направо,
// нечётные — справа налево. Ячейки за пределами текста (неполная последняя строка)
// просто пропускаем, поэтому обе стороны — шифрование и расшифровка — видят
// одну и ту же форму матрицы.
function weaveOrder(len, n) {
  if (len === 0) return [];
  const rows = Math.ceil(len / n);
  const order = [];
  for (let r = 0; r < rows; r++) {
    const cols = [];
    for (let c = 0; c < n; c++) {
      if (r * n + c < len) cols.push(c); // ячейка существует только внутри текста
    }
    if (r % 2 === 1) cols.reverse(); // нечётная строка идёт справа налево
    for (const c of cols) order.push(r * n + c);
  }
  return order;
}

// Прямое плетение: кладём текст в матрицу змейкой и читаем столбцы в порядке ключа.
function weave(text, { n, perm }) {
  const len = text.length;
  if (len === 0) return '';
  const rows = Math.ceil(len / n);
  const out = [];
  for (const col of perm) {
    for (let r = 0; r < rows; r++) {
      const idx = r * n + col;
      if (idx < len) out.push(text[idx]);
    }
  }
  return out.join('');
}

// Обратное плетение: режем шифртекст на куски по столбцам в порядке ключа
// (длина куска = число существующих ячеек в столбце), раскладываем их обратно
// по матрице и читаем матрицу в порядке змейки.
function unweave(cipher, { n, perm }) {
  const len = cipher.length;
  if (len === 0) return '';
  const rows = Math.ceil(len / n);
  const cells = new Array(len);
  let pos = 0;
  for (const col of perm) {
    for (let r = 0; r < rows; r++) {
      const idx = r * n + col;
      if (idx < len) cells[idx] = cipher[pos++];
    }
  }
  return weaveOrder(len, n).map((idx) => cells[idx]).join('');
}

// Слой Цезаря: каждая буква сдвигается на ранг своего столбца.
// sign = +1 при шифровании, -1 при расшифровке.
function shiftLayer(text, { n, rank }, sign) {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += toChar(toNum(text[i]) + sign * rank[i % n]);
  }
  return result;
}

/**
 * Основная функция шифра Kestrelwick.
 *
 * @param {string} text  латинские буквы (регистр не важен), возможно пустая строка
 * @param {string} key   непустой ключ из латинских букв
 * @param {'encode'|'decode'} mode направление преобразования
 * @returns {string} результат в верхнем регистре
 */
function kestrelwickCipher(text, key, mode = 'encode') {
  if (!key || key.length === 0) throw new Error('Ключ не может быть пустым');

  const info = keyInfo(key.toUpperCase());
  const src = text.toUpperCase();

  if (mode === 'encode') {
    // Сначала сдвигаем буквы, затем переплетаем матрицу.
    return weave(shiftLayer(src, info, 1), info);
  }
  if (mode === 'decode') {
    // Обратный порядок: снимаем перестановку, потом снимаем сдвиг.
    return shiftLayer(unweave(src, info), info, -1);
  }
  throw new Error(`Неизвестный режим: ${mode}`);
}
