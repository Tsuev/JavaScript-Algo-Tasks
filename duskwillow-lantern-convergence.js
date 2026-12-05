// Задача: Duskwillow Lantern Convergence
// Сложность: hard
// Дата генерации: 2026-12-05

// Условие задачи
// В лесу Дасквиллоу есть n полян, соединённых n−1 тропами так, что любые две поляны связаны ровно одним путём — лес образует дерево. Каждая тропа имеет целую положительную длину.
// 
// С наступлением сумерек фонарики сходятся в одну поляну — точку сбора. Фонарик, стоящий на поляне p, имеет запас огня t: он успевает дойти только до поляны v, для которой dist(p, v) ≤ t, где dist(p, v) — сумма длин троп на единственном пути между p и v. Стоимость сбора в поляне v — суммарный путь всех фонариков: cost(v) = Σ dist(p_j, v).
// 
// Нужно найти минимально возможную стоимость сбора среди всех полян, до которых успевают дойти все фонарики. Если такой поляны нет, вернуть −1.
// 
// Формат входа (аргументы функции solve):
//   n — количество полян, 1 ≤ n ≤ 100000;
//   edges — массив длины n−1 из троек [u, v, w]: тропа между полянами u и v длины w (0 ≤ u, v < n, 1 ≤ w ≤ 10^4);
//   lanterns — массив длины k из пар [p, t]: фонарик на поляне p с запасом огня t (1 ≤ k ≤ n, 0 ≤ t ≤ 10^9), номера полян в lanterns попарно различны.
// 
// Формат результата: одно целое число — минимальная стоимость сбора или −1, если допустимой точки сбора не существует.
// 
// Пример 1.
//   solve(2, [[0,1,5]], [[0,10],[1,10]]) → 5
//   Обе поляны подходят: фонарики успевают дойти друг до друга, стоимость в любой из них равна 5.
// 
// Пример 2.
//   solve(3, [[0,1,1],[1,2,1]], [[0,2],[2,0]]) → 2
//   Фонарик на поляне 2 имеет t = 0, поэтому сходиться можно только в поляне 2. Фонарик с поляны 0 успевает (2 ≤ 2). Стоимость = 2.
// 
// Пример 3.
//   solve(2, [[0,1,5]], [[0,0],[1,0]]) → −1
//   Фонарики не могут сдвинуться, а стоят в разных полянах — общей точки сбора нет.
// 
// Пример 4.
//   solve(4, [[0,1,1],[0,2,2],[0,3,3]], [[1,1],[3,3]]) → 4
//   Подходит только поляна 0: dist(1,0)=1 ≤ 1 и dist(3,0)=3 ≤ 3. Стоимость = 1 + 3 = 4.
// 
// Требуемая сложность: O(n) по времени и памяти.

/**
 * Duskwillow Lantern Convergence.
 *
 * Идея решения — два переroot-прохода по дереву (каждый за O(n)).
 *
 * 1) Для каждой вершины v нужна проверка допустимости: все ли фонарики успевают дойти.
 *    Это условие max по всем фонарикам p величины (dist(p, v) - t_p) <= 0.
 *    Величину max(dist - t) считаем двумя проходами: снизу вверх (down) и сверху вниз (up).
 * 2) Для каждой вершины v нужна стоимость cost(v) = сумма dist(p_j, v).
 *    Считаем её в корне напрямую, а дальше пересчитываем при спуске по ребру:
 *    фонарики из поддерева ребёнка приближаются на длину ребра, все остальные удаляются на неё же.
 *
 * Далее просто берём минимум cost(v) среди допустимых вершин.
 */
function solve(n, edges, lanterns) {
  const NEG = -Infinity;
  const k = lanterns.length;

  // Списки смежности: каждое ребро храним в двух направлениях.
  const head = new Array(n).fill(-1);
  const to = [];
  const weight = [];
  const next = [];
  const addEdge = (u, v, w) => {
    to.push(v);
    weight.push(w);
    next.push(head[u]);
    head[u] = to.length - 1;
  };
  for (const [u, v, w] of edges) {
    addEdge(u, v, w);
    addEdge(v, u, w);
  }

  // Итеративный обход от корня 0: получаем порядок вершин, родителей и длины рёбер к родителю.
  // В порядке order родитель всегда стоит раньше своего ребёнка.
  const parent = new Array(n).fill(-1);
  const parentLen = new Array(n).fill(0);
  const order = [];
  parent[0] = 0;
  const stack = [0];
  while (stack.length > 0) {
    const v = stack.pop();
    order.push(v);
    for (let e = head[v]; e !== -1; e = next[e]) {
      const u = to[e];
      if (parent[u] === -1) {
        parent[u] = v;
        parentLen[u] = weight[e];
        stack.push(u);
      }
    }
  }

  // Для каждой поляны: сколько на ней фонариков и самый строгий из них.
  // Храним max(-t) = -min(t): именно этот фонарик и ограничивает допустимость.
  const lampCount = new Array(n).fill(0);
  const strictest = new Array(n).fill(NEG);
  for (const [p, t] of lanterns) {
    lampCount[p] += 1;
    if (-t > strictest[p]) strictest[p] = -t;
  }

  // Первый проход, снизу вверх.
  // down[v] = max(dist(p, v) - t_p) по фонарикам p из поддерева v.
  // cnt[v]  = число фонариков в поддереве v.
  const down = new Array(n).fill(NEG);
  const cnt = lampCount.slice();
  for (let i = order.length - 1; i >= 0; i--) {
    const v = order[i];
    let best = strictest[v];
    for (let e = head[v]; e !== -1; e = next[e]) {
      const u = to[e];
      if (parent[u] !== v) continue; // интересуют только дети
      cnt[v] += cnt[u];
      if (down[u] !== NEG) {
        const candidate = down[u] + weight[e];
        if (candidate > best) best = candidate;
      }
    }
    down[v] = best;
  }

  // Расстояния от корня и стоимость сбора в корне.
  const distRoot = new Array(n).fill(0);
  for (const v of order) {
    if (v !== 0) distRoot[v] = distRoot[parent[v]] + parentLen[v];
  }
  const cost = new Array(n).fill(0);
  let costRoot = 0;
  for (let v = 0; v < n; v++) costRoot += lampCount[v] * distRoot[v];
  cost[0] = costRoot;

  // Второй проход, сверху вниз.
  // up[v] = max(dist(p, v) - t_p) по фонарикам p ВНЕ поддерева v.
  // Для каждого ребёнка берём лучший вклад среди всех остальных детей: для этого
  // храним два лучших значения и того ребёнка, который дал первое из них.
  const up = new Array(n).fill(NEG);
  for (const v of order) {
    let best1 = NEG;
    let best2 = NEG;
    let bestChild = -1;
    for (let e = head[v]; e !== -1; e = next[e]) {
      const u = to[e];
      if (parent[u] !== v) continue;
      const val = down[u] === NEG ? NEG : down[u] + weight[e];
      if (val > best1) {
        best2 = best1;
        best1 = val;
        bestChild = u;
      } else if (val > best2) {
        best2 = val;
      }
    }

    for (let e = head[v]; e !== -1; e = next[e]) {
      const u = to[e];
      if (parent[u] !== v) continue;

      // Вклад фонариков, которые лежат не в поддереве u:
      // это фонарики самой вершины v, фонарики снаружи поддерева v и фонарики из соседних поддеревьев.
      const fromSiblings = u === bestChild ? best2 : best1;
      const outside = Math.max(strictest[v], up[v], fromSiblings);
      up[u] = outside === NEG ? NEG : outside + weight[e];

      // Перенос точки сбора из v в её ребёнка u по ребру длины weight[e]:
      // фонарики из поддерева u становятся ближе на weight[e], все остальные — дальше на столько же.
      cost[u] = cost[v] + (k - 2 * cnt[u]) * weight[e];
    }
  }

  // Точка сбора допустима, когда для всех фонариков dist - t <= 0, то есть максимум не положителен.
  let answer = Infinity;
  for (let v = 0; v < n; v++) {
    const latest = Math.max(down[v], up[v]);
    if (latest <= 0 && cost[v] < answer) answer = cost[v];
  }

  return answer === Infinity ? -1 : answer;
}
