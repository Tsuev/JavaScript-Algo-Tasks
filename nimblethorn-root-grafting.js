// Задача: Nimblethorn Root Grafting
// Сложность: medium
// Дата генерации: 2026-12-13

// Условие задачи
// В волшебном лесу растёт нимблторн — это дерево из N вершин. Садовник может выбрать любую вершину и сделать её корнем (привить корень). После этого он хочет минимизировать сумму расстояний от корня до всех остальных вершин. Расстояние между двумя вершинами — это количество рёбер на кратчайшем пути. Найдите минимально возможную сумму расстояний.
// 
// Входные данные:
// Первая строка содержит целое число N (1 ≤ N ≤ 10^5). Далее следует N-1 строка, каждая содержит два целых числа u и v (0 ≤ u, v < N), задающих ребро между вершинами u и v. Гарантируется, что граф является деревом.
// 
// Выходные данные:
// Выведите одно целое число — минимальную сумму расстояний от выбранного корня до всех остальных вершин.
// 
// Пример:
// Вход:
// 5
// 0 1
// 0 2
// 1 3
// 1 4
// Выход:
// 5
// Пояснение: если выбрать корнем вершину 1, то расстояния до вершин 0, 2, 3, 4 будут 1, 2, 1, 1 соответственно, сумма = 5. Это минимально.

function solve(n, edges) {
  if (n === 1) return 0;
  const g = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    g[u].push(v);
    g[v].push(u);
  }

  const parent = new Array(n).fill(-1);
  const size = new Array(n).fill(1);
  const order = [];
  const stack = [0];
  parent[0] = 0;

  // Итеративный обход в глубину, чтобы не переполнить стек на больших N
  while (stack.length > 0) {
    const u = stack.pop();
    order.push(u);
    for (const v of g[u]) {
      if (v === parent[u]) continue;
      parent[v] = u;
      stack.push(v);
    }
  }

  // Вычисляем размеры поддеревьев при корне 0
  for (let i = order.length - 1; i >= 0; i--) {
    const u = order[i];
    if (u !== 0) {
      size[parent[u]] += size[u];
    }
  }

  // Считаем глубины и начальную сумму расстояний от корня 0
  const depth = new Array(n).fill(0);
  let sum = 0;
  for (let i = 0; i < order.length; i++) {
    const u = order[i];
    if (u !== 0) {
      depth[u] = depth[parent[u]] + 1;
      sum += depth[u];
    }
  }

  // Переподвешивание: для каждого ребёнка v вершины u
  // сумма расстояний от v = сумма от u + N - 2 * size[v]
  const sums = new Array(n).fill(0);
  sums[0] = sum;
  let minSum = sum;
  for (let i = 1; i < order.length; i++) {
    const u = order[i];
    sums[u] = sums[parent[u]] + n - 2 * size[u];
    if (sums[u] < minSum) minSum = sums[u];
  }

  return minSum;
}
