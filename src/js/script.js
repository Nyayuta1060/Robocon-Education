/**
 * Skill Tree Configuration
 * ツリー構造のデータ定義
 */

// 列（カテゴリー）の定義
const columns = [
  { id: 'programming', name: 'プログラミング' },
  { id: 'calculation', name: '計算' },
  { id: 'sensor', name: 'センサ' },
  { id: 'control', name: '制御' },
  { id: 'communication', name: '通信' }
];

// ノードの定義
// column: 列インデックス (0-4)
// row: 行インデックス (0から開始)
// null を指定すると空白セルになる
const nodes = [
  // Row 0
  { id: 'prog-1', column: 0, row: 0, lesson: 1, label: '基礎', category: 'programming' },
  { id: 'calc-1', column: 1, row: 0, lesson: 1, label: '微分積分', category: 'calculation' },
  { id: 'sensor-1', column: 2, row: 0, lesson: 1, label: 'エンコーダ', category: 'sensor' },
  { id: 'ctrl-1', column: 3, row: 0, lesson: 1, label: 'PID基礎', category: 'control' },
  { id: 'comm-1', column: 4, row: 0, lesson: 1, label: 'UART', category: 'communication' },

  // Row 1
  { id: 'prog-2', column: 0, row: 1, lesson: 2, label: 'GPIO', category: 'programming' },
  { id: 'calc-2', column: 1, row: 1, lesson: 2, label: 'ラプラス', category: 'calculation' },
  { id: 'sensor-2', column: 2, row: 1, lesson: 2, label: 'IMU', category: 'sensor' },
  { id: 'ctrl-2', column: 3, row: 1, lesson: 2, label: 'モータ制御', category: 'control' },
  { id: 'comm-2', column: 4, row: 1, lesson: 2, label: 'CAN通信', category: 'communication' },

  // Row 2
  { id: 'prog-3', column: 0, row: 2, lesson: 3, label: '割り込み', category: 'programming' },
  { id: 'calc-3', column: 1, row: 2, lesson: 3, label: '伝達関数', category: 'calculation' },
  { id: 'sensor-3', column: 2, row: 2, lesson: 3, label: '距離センサ', category: 'sensor' },
  { id: 'ctrl-3', column: 3, row: 2, lesson: 3, label: '軌道制御', category: 'control' },
  { id: 'comm-3', column: 4, row: 2, lesson: 3, label: '無線通信', category: 'communication' }
];

// 接続線の定義
// from: 始点ノードID, to: 終点ノードID
const connections = [
  // 縦方向の接続（同一列内）
  { from: 'prog-1', to: 'prog-2' },
  { from: 'prog-2', to: 'prog-3' },
  { from: 'calc-1', to: 'calc-2' },
  { from: 'calc-2', to: 'calc-3' },
  { from: 'sensor-1', to: 'sensor-2' },
  { from: 'sensor-2', to: 'sensor-3' },
  { from: 'ctrl-1', to: 'ctrl-2' },
  { from: 'ctrl-2', to: 'ctrl-3' },
  { from: 'comm-1', to: 'comm-2' },
  { from: 'comm-2', to: 'comm-3' },

  // 列間の接続例（斜め）
  { from: 'calc-1', to: 'prog-2' },
  { from: 'calc-1', to: 'sensor-2' },
  { from: 'ctrl-1', to: 'calc-2' }
];

/**
 * Skill Tree Renderer
 */
class SkillTreeRenderer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.nodeElements = new Map();
    this.maxRow = Math.max(...nodes.map(n => n.row));
    this.maxColumn = columns.length - 1;
  }

  render() {
    this.renderColumnHeaders();
    this.renderTreeGrid();
    this.renderConnections();
    this.attachEventListeners();
  }

  renderColumnHeaders() {
    const headersDiv = document.createElement('div');
    headersDiv.className = 'column-headers';
    headersDiv.style.gridTemplateColumns = `repeat(${columns.length}, 1fr)`;

    columns.forEach(col => {
      const header = document.createElement('div');
      header.className = 'column-header';
      header.textContent = col.name;
      headersDiv.appendChild(header);
    });

    this.container.appendChild(headersDiv);
  }

  renderTreeGrid() {
    const treeDiv = document.createElement('div');
    treeDiv.className = 'skill-tree';
    treeDiv.id = 'skill-tree';

    const gridDiv = document.createElement('div');
    gridDiv.className = 'tree-grid';

    // 行ごとにレンダリング
    for (let row = 0; row <= this.maxRow; row++) {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'tree-row';
      rowDiv.style.gridTemplateColumns = `repeat(${columns.length}, 1fr)`;

      for (let col = 0; col <= this.maxColumn; col++) {
        const cellDiv = document.createElement('div');
        cellDiv.className = 'tree-cell';
        cellDiv.dataset.row = row;
        cellDiv.dataset.column = col;

        const node = nodes.find(n => n.row === row && n.column === col);
        if (node) {
          const nodeEl = this.createNodeElement(node);
          cellDiv.appendChild(nodeEl);
          this.nodeElements.set(node.id, nodeEl);
        }

        rowDiv.appendChild(cellDiv);
      }

      gridDiv.appendChild(rowDiv);
    }

    treeDiv.appendChild(gridDiv);
    this.container.appendChild(treeDiv);
  }

  createNodeElement(node) {
    const nodeDiv = document.createElement('div');
    nodeDiv.className = 'skill-node';
    nodeDiv.dataset.id = node.id;
    nodeDiv.dataset.category = node.category;
    nodeDiv.dataset.lesson = node.lesson;

    const numberDiv = document.createElement('div');
    numberDiv.className = 'node-number';
    numberDiv.textContent = node.lesson;

    const labelDiv = document.createElement('div');
    labelDiv.className = 'node-label';
    labelDiv.textContent = node.label;

    nodeDiv.appendChild(numberDiv);
    nodeDiv.appendChild(labelDiv);

    return nodeDiv;
  }

  renderConnections() {
    const treeEl = document.getElementById('skill-tree');
    const svgNS = 'http://www.w3.org/2000/svg';

    const svg = document.createElementNS(svgNS, 'svg');
    svg.classList.add('connections-layer');
    svg.setAttribute('id', 'connections-svg');

    treeEl.insertBefore(svg, treeEl.firstChild);

    // 接続線は DOM レンダリング後に描画
    requestAnimationFrame(() => {
      this.drawConnections();
    });

    // リサイズ時に再描画
    window.addEventListener('resize', () => {
      this.drawConnections();
    });
  }

  drawConnections() {
    const svg = document.getElementById('connections-svg');
    const treeEl = document.getElementById('skill-tree');

    if (!svg || !treeEl) return;

    // SVGのサイズを設定
    const treeRect = treeEl.getBoundingClientRect();
    svg.setAttribute('width', treeEl.scrollWidth);
    svg.setAttribute('height', treeEl.scrollHeight);

    // 既存のパスをクリア
    svg.innerHTML = '';

    const svgNS = 'http://www.w3.org/2000/svg';

    connections.forEach(conn => {
      const fromEl = this.nodeElements.get(conn.from);
      const toEl = this.nodeElements.get(conn.to);

      if (!fromEl || !toEl) return;

      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      const containerRect = treeEl.getBoundingClientRect();

      // ノード中心の座標を計算
      const fromX = fromRect.left + fromRect.width / 2 - containerRect.left;
      const fromY = fromRect.top + fromRect.height / 2 - containerRect.top;
      const toX = toRect.left + toRect.width / 2 - containerRect.left;
      const toY = toRect.top + toRect.height / 2 - containerRect.top;

      const path = document.createElementNS(svgNS, 'path');

      // ベジェ曲線でスムーズな接続線を描画
      const midY = (fromY + toY) / 2;
      const d = `M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}`;

      path.setAttribute('d', d);
      path.classList.add('connection-line');

      svg.appendChild(path);
    });
  }

  attachEventListeners() {
    this.nodeElements.forEach((nodeEl, id) => {
      nodeEl.addEventListener('click', () => {
        if (nodeEl.classList.contains('locked')) return;

        const category = nodeEl.dataset.category;
        const lesson = nodeEl.dataset.lesson;
        window.location.href = `src/${category}/lesson${lesson}.html`;
      });
    });
  }
}

// 初期化
document.addEventListener('DOMContentLoaded', () => {
  const renderer = new SkillTreeRenderer('skill-tree-container');
  renderer.render();
});
