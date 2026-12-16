// Задача: Cinderpost Parcel Staging
// Сложность: hard
// Дата генерации: 2026-12-16

// Условие задачи
// В терминале Cinderpost есть m одинаковых стеллажей (доков). Прибывают n посылок. Для i-й посылки известны:
// - r_i — время прибытия (раньше этого момента посылку разместить нельзя);
// - d_i — крайний срок (позже этого момента размещать нельзя);
// - v_i — ценность (приоритет) посылки.
// 
// Размещение одной посылки занимает ровно одну единицу времени на одном стеллаже. В любой целый момент времени t каждый стеллаж может принять не более одной посылки. Посылку i можно разместить в любой целый момент t, удовлетворяющий r_i <= t <= d_i.
// 
// Нужно выбрать подмножество посылок и распределить выбранные посылки по парам (стеллаж, время) так, чтобы:
// - каждая выбранная посылка была размещена в допустимый для неё момент;
// - ни один стеллаж не принимал две посылки в один и тот же момент времени.
// 
// Максимизируйте суммарную ценность размещённых посылок.
// 
// Формат входных данных:
// Первая строка содержит два целых числа n и m (1 <= n <= 500, 1 <= m <= 500).
// Следующие n строк содержат по три целых числа r_i, d_i, v_i (0 <= r_i <= d_i <= 10^9, 1 <= v_i <= 10^6).
// 
// Формат результата:
// Выведите одно целое число — максимальную суммарную ценность размещённых посылок.
// 
// Пример 1:
// Вход:
// 2 1
// 1 1 5
// 1 1 10
// Выход:
// 10
// 
// Пример 2:
// Вход:
// 3 2
// 1 3 5
// 2 2 100
// 3 3 6
// Выход:
// 111
// 
// Пример 3:
// Вход:
// 3 1
// 1 2 5
// 2 2 10
// 1 1 6
// Выход:
// 16

function solveCinderpostParcelStaging(n, m, parcels) {
  // Куча с минимумом по первому элементу (расстоянию)
  class MinHeap {
    constructor() { this.a = []; }
    size() { return this.a.length; }
    push(x) {
      const a = this.a;
      a.push(x);
      let i = a.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (a[p][0] <= a[i][0]) break;
        [a[p], a[i]] = [a[i], a[p]];
        i = p;
      }
    }
    pop() {
      const a = this.a;
      const top = a[0];
      const last = a.pop();
      if (a.length > 0) {
        a[0] = last;
        let i = 0;
        while (true) {
          const l = 2 * i + 1;
          const r = 2 * i + 2;
          let sm = i;
          if (l < a.length && a[l][0] < a[sm][0]) sm = l;
          if (r < a.length && a[r][0] < a[sm][0]) sm = r;
          if (sm === i) break;
          [a[i], a[sm]] = [a[sm], a[i]];
          i = sm;
        }
      }
      return top;
    }
  }

  // Поток с минимальной стоимостью (алгоритм последовательных кратчайших путей)
  class MinCostMaxFlow {
    constructor(nodes) {
      this.n = nodes;
      this.g = Array.from({ length: nodes }, () => []);
    }
    addEdge(u, v, cap, cost) {
      this.g[u].push({ to: v, rev: this.g[v].length, cap, cost });
      this.g[v].push({ to: u, rev: this.g[u].length - 1, cap: 0, cost: -cost });
    }
    run(s, t, maxFlow, stopWhenNonNegative) {
      const N = this.n;
      const INF = 1e15;
      const g = this.g;
      const potential = new Array(N).fill(0);

      // Начальные потенциалы: SPFA, так как есть отрицательные рёбра source -> посылка
      {
        const dist = new Array(N).fill(INF);
        const inq = new Array(N).fill(false);
        const q = [];
        let head = 0;
        dist[s] = 0;
        q.push(s);
        inq[s] = true;
        while (head < q.length) {
          const u = q[head++];
          inq[u] = false;
          for (const e of g[u]) {
            if (e.cap > 0 && dist[e.to] > dist[u] + e.cost) {
              dist[e.to] = dist[u] + e.cost;
              if (!inq[e.to]) {
                inq[e.to] = true;
                q.push(e.to);
              }
            }
          }
        }
        for (let i = 0; i < N; i++) {
          if (dist[i] < INF) potential[i] = dist[i];
        }
      }

      let flow = 0;
      let totalCost = 0;
      const heap = new MinHeap();

      while (flow < maxFlow) {
        heap.a.length = 0;
        const dist = new Array(N).fill(INF);
        const pv = new Array(N).fill(-1);
        const pe = new Array(N).fill(-1);
        dist[s] = 0;
        heap.push([0, s]);

        while (heap.size() > 0) {
          const [du, u] = heap.pop();
          if (du > dist[u]) continue;
          for (let i = 0; i < g[u].length; i++) {
            const e = g[u][i];
            if (e.cap <= 0) continue;
            const nd = du + e.cost + potential[u] - potential[e.to];
            if (nd < dist[e.to]) {
              dist[e.to] = nd;
              pv[e.to] = u;
              pe[e.to] = i;
              heap.push([nd, e.to]);
            }
          }
        }

        if (dist[t] === INF) break;
        const realCost = dist[t] + potential[t] - potential[s];
        // Если кратчайший путь уже не приносит выгоды, дальше добавлять поток нет смысла
        if (stopWhenNonNegative && realCost >= 0) break;

        for (let i = 0; i < N; i++) {
          if (dist[i] < INF) potential[i] += dist[i];
        }

        let add = maxFlow - flow;
        for (let v = t; v !== s; v = pv[v]) {
          if (pv[v] === -1) { add = 0; break; }
          const e = g[pv[v]][pe[v]];
          if (e.cap < add) add = e.cap;
        }
        if (add === 0) break;

        for (let v = t; v !== s; v = pv[v]) {
          const u = pv[v];
          const idx = pe[v];
          const e = g[u][idx];
          e.cap -= add;
          g[v][e.rev].cap += add;
        }

        flow += add;
        totalCost += add * realCost;
      }

      return [flow, totalCost];
    }
  }

  // 1. Сжимаем время: собираем все границы интервалов r_i и d_i + 1
  const points = [];
  for (const [r, d, v] of parcels) {
    points.push(r);
    points.push(d + 1);
  }
  points.sort((a, b) => a - b);
  const uniq = [];
  for (const p of points) {
    if (uniq.length === 0 || uniq[uniq.length - 1] !== p) uniq.push(p);
  }
  const S = uniq.length - 1; // количество элементарных отрезков времени
  const idxMap = new Map();
  uniq.forEach((p, i) => idxMap.set(p, i));
  const segLen = new Array(S);
  for (let i = 0; i < S; i++) segLen[i] = uniq[i + 1] - uniq[i];

  // 2. Строим сегментное дерево над S отрезками
  let P = 1;
  while (P < S) P <<= 1;

  const source = 0;
  const treeBase = n + 1; // узлы 1..n — посылки
  const sink = treeBase + 2 * P;
  const N = sink + 1;

  const mcmf = new MinCostMaxFlow(N);

  // source -> посылка, стоимость -v_i (максимизация ценности)
  for (let i = 0; i < n; i++) {
    const v = parcels[i][2];
    mcmf.addEdge(source, 1 + i, 1, -v);
  }
  // Возможность «пропустить» посылку: прямой путь source -> sink стоимости 0
  mcmf.addEdge(source, sink, n, 0);

  // Рёбра сегментного дерева: от родителя к детям
  const INF_CAP = n; // больше n единиц потока не нужно
  for (let idx = 1; idx < P; idx++) {
    mcmf.addEdge(treeBase + idx, treeBase + 2 * idx, INF_CAP, 0);
    mcmf.addEdge(treeBase + idx, treeBase + 2 * idx + 1, INF_CAP, 0);
  }

  // Листья -> sink с пропускной способностью m * длина отрезка
  for (let j = 0; j < S; j++) {
    const cap = Math.min(n, m * segLen[j]);
    if (cap > 0) {
      mcmf.addEdge(treeBase + P + j, sink, cap, 0);
    }
  }

  // Посылка -> узлы сегментного дерева, покрывающие её интервал
  for (let i = 0; i < n; i++) {
    const [r, d, v] = parcels[i];
    const L = idxMap.get(r);
    const R = idxMap.get(d + 1) - 1;
    let l = L + P;
    let r2 = R + P + 1;
    const parcelNode = 1 + i;
    while (l < r2) {
      if (l & 1) {
        mcmf.addEdge(parcelNode, treeBase + l, 1, 0);
        l++;
      }
      if (r2 & 1) {
        r2--;
        mcmf.addEdge(parcelNode, treeBase + r2, 1, 0);
      }
      l >>= 1;
      r2 >>= 1;
    }
  }

  const [flow, cost] = mcmf.run(source, sink, n, true);
  // cost отрицателен, так как мы максимизировали ценность через -v_i
  return -cost;
}
