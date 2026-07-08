const SIZE = 4;
let grid = [];
let score = 0;
let gameOver = false; //游戏是否结束
let winFlag = false; //成功标志：是否达成2048
const gridEl = document.getElementById("gridContainer");
const scoreEl = document.getElementById("scoreDisplay");
const gameoverEl = document.getElementById("gameoverMessage");
//创建函数空的棋盘
function createEmptyGrid() {
	return Array.from({
		length: SIZE
	}, () => Array(SIZE).fill(0));
}
//获取空位坐标
function getEmptyCell(gridData) {
	const empty = [];
	for (let r = 0; r < SIZE; r++) {
		for (let c = 0; c < SIZE; c++) {
			if (gridData[r][c] === 0) {
				empty.push({
					row: r,
					col: c
				});
			}
		}
	}
	return empty;
}
//随机生成一个方块，80%是2，20%是4
function spawnTile(gridData) {
	const empty = getEmptyCell(gridData);
	if (empty.length === 0) return false;
	const { row, col } = empty[Math.floor(Math.random() * empty.length)];
	const value = Math.random() < 0.8 ? 2 : 4;
	gridData[row][col] = value;
	return true;
}
//滑动行合并相邻数字
function slideRowLeft(row) {
	//去掉所有的0
	let filtered = row.filter(val => val !== 0);
	let newRow = [];
	let gain = 0;
	let moved = false;
	//合并
	for (let i = 0; i < filtered.length; i++) {
		if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
			const merged = filtered[i] * 2;
			newRow.push(merged);
			gain += merged;
			i++;
			moved = true;
		} else {
			newRow.push(filtered[i]);
		}
	}
	//补0
	while (newRow.length < SIZE) {
		newRow.push(0);
	}
	//检查
	for (let i = 0; i < SIZE; i++) {
		if (row[i] !== newRow[i]) moved = true;
	}
	return {
		row: newRow,
		scoreGain: gain,
		moved
	};
}

// 左移
function moveLeft() {
	let totalGain = 0;
	let moved = false;
	for (let r = 0; r < SIZE; r++) {
		const result = slideRowLeft(grid[r]);
		grid[r] = result.row;
		totalGain += result.scoreGain;
		if (result.moved) moved = true;
	}
	return {
		moved,
		gain: totalGain
	};
}

// 右移：反转每行 → 左移 → 再反转
function moveRight() {
	let totalGain = 0;
	let moved = false;
	for (let r = 0; r < SIZE; r++) {
		const reversed = [...grid[r]].reverse();
		const result = slideRowLeft(reversed);
		grid[r] = result.row.reverse();
		totalGain += result.scoreGain;
		if (result.moved) moved = true;
	}
	return {
		moved,
		gain: totalGain
	};
}

// 上移：提取每列 → 左移 → 填回
function moveUp() {
	let totalGain = 0;
	let moved = false;
	for (let c = 0; c < SIZE; c++) {
		const col = [];
		for (let r = 0; r < SIZE; r++) col.push(grid[r][c]);
		const result = slideRowLeft(col);
		for (let r = 0; r < SIZE; r++) grid[r][c] = result.row[r];
		totalGain += result.scoreGain;
		if (result.moved) moved = true;
	}
	return {
		moved,
		gain: totalGain
	};
}

// 下移：提取每列（从下往上）→ 左移 → 反向填回
function moveDown() {
	let totalGain = 0;
	let moved = false;
	for (let c = 0; c < SIZE; c++) {
		const col = [];
		for (let r = SIZE - 1; r >= 0; r--) col.push(grid[r][c]);
		const result = slideRowLeft(col);
		for (let r = SIZE - 1; r >= 0; r--) grid[r][c] = result.row[SIZE - 1 - r];
		totalGain += result.scoreGain;
		if (result.moved) moved = true;
	}
	return {
		moved,
		gain: totalGain
	};
}

function isGameOver(gridData) {
	// 有空位则未结束
	if (getEmptyCell(gridData).length > 0) return false;

	// 检查水平相邻是否有相同
	for (let r = 0; r < SIZE; r++) {
		for (let c = 0; c < SIZE - 1; c++) {
			if (gridData[r][c] === gridData[r][c + 1]) return false;
		}
	}

	// 检查垂直相邻是否有相同
	for (let r = 0; r < SIZE - 1; r++) {
		for (let c = 0; c < SIZE; c++) {
			if (gridData[r][c] === gridData[r + 1][c]) return false;
		}
	}
	return true;
}
// 执行移动（移动 + 生成新块 + 更新状态）
function performMove(moveFn) {
	if (gameOver) return false;

	const {
		moved,
		gain
	} = moveFn();
	if (!moved) return false;

	// 更新分数
	score += gain;
	updateScore();

	// 检查是否达成 2048
	if (!winFlag) {
		for (let r = 0; r < SIZE; r++) {
			for (let c = 0; c < SIZE; c++) {
				if (grid[r][c] === 2048) {
					winFlag = true;
					gameoverEl.textContent = '🎉 你赢了！继续挑战吧';
					break;
				}
			}
			if (winFlag) break;
		}
	}

	// 生成新块
	spawnTile(grid);
	renderGrid();

	// 检查游戏结束
	if (isGameOver(grid)) {
		gameOver = true;
		gameoverEl.textContent = '😵 游戏结束！点击「新游戏」重来';
	}
	return true;
}

// 渲染棋盘
function renderGrid() {
	gridEl.innerHTML = '';
	for (let r = 0; r < SIZE; r++) {
		for (let c = 0; c < SIZE; c++) {
			const cell = document.createElement('div');
			const value = grid[r][c];
			cell.className = 'cell';
			if (value === 0) {
				cell.classList.add('empty');
				cell.textContent = '';
			} else {
				cell.textContent = value;
				cell.setAttribute('data-value', value);
			}
			gridEl.appendChild(cell);
		}
	}
}

function updateScore() {
	scoreEl.textContent = score;
}

function resetGame() {
	grid = createEmptyGrid();
	score = 0;
	gameOver = false;
	winFlag = false;
	gameoverEl.textContent = '';
	spawnTile(grid);
	spawnTile(grid);
	renderGrid();
	updateScore();
}
// 键盘控制
function handleKeyDown(e) {
	const key = e.key;
	if (key.startsWith('Arrow')) {
		e.preventDefault();
		switch (key) {
			case 'ArrowLeft':
				performMove(moveLeft);
				break;
			case 'ArrowRight':
				performMove(moveRight);
				break;
			case 'ArrowUp':
				performMove(moveUp);
				break;
			case 'ArrowDown':
				performMove(moveDown);
				break;
		}
	}
}

// 触摸控制
let startX = 0,
	startY = 0;

function handleTouchStart(e) {
	const touch = e.touches[0];
	startX = touch.clientX;
	startY = touch.clientY;
	e.preventDefault();
}

function handleTouchEnd(e) {
	if (startX === 0 && startY === 0) return;
	e.preventDefault();
	const touch = e.changedTouches[0];
	const deltaX = touch.clientX - startX;
	const deltaY = touch.clientY - startY;
	const absX = Math.abs(deltaX);
	const absY = Math.abs(deltaY);

	if (Math.max(absX, absY) < 20) {
		startX = 0;
		startY = 0;
		return;
	}

	if (absX > absY) {
		if (deltaX > 0) performMove(moveRight);
		else performMove(moveLeft);
	} else {
		if (deltaY > 0) performMove(moveDown);
		else performMove(moveUp);
	}
	startX = 0;
	startY = 0;
}

function handleTouchMove(e) {
	e.preventDefault();
}
// 页面加载后启动
window.addEventListener('DOMContentLoaded', function() {
	resetGame();

	// 键盘事件
	window.addEventListener('keydown', handleKeyDown);

	// 触摸事件
	const board = document.querySelector('.board-wrapper');
	board.addEventListener('touchstart', handleTouchStart, {
		passive: false
	});
	board.addEventListener('touchend', handleTouchEnd, {
		passive: false
	});
	board.addEventListener('touchmove', handleTouchMove, {
		passive: false
	});

	// 重启按钮
	document.getElementById('restartBtn').addEventListener('click', function() {
		resetGame();
	});
});