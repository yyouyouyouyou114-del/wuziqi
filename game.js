// 五子棋游戏类
class GobangGame {
    constructor() {
        this.canvas = document.getElementById('chessboard');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 15; // 15x15棋盘
        this.cellSize = 40; // 每格大小
        this.pieceRadius = 18; // 棋子半径
        this.board = []; // 棋盘状态
        this.currentPlayer = 'black'; // 当前玩家
        this.gameOver = false; // 游戏是否结束
        this.moveHistory = []; // 落子历史
        
        this.init();
        this.bindEvents();
    }
    
    // 初始化游戏
    init() {
        // 初始化棋盘数组
        this.board = Array(this.gridSize).fill(null).map(() => 
            Array(this.gridSize).fill(null)
        );
        
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.moveHistory = [];
        
        this.drawBoard();
        this.updateStatus('黑方先行');
        this.updatePlayerDisplay();
        this.updateHistory();
    }
    
    // 绘制棋盘
    drawBoard() {
        const ctx = this.ctx;
        const size = this.cellSize;
        
        // 清空画布
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制背景
        ctx.fillStyle = '#d4a574';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格线
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < this.gridSize; i++) {
            // 横线
            ctx.beginPath();
            ctx.moveTo(size, size * (i + 1));
            ctx.lineTo(size * this.gridSize, size * (i + 1));
            ctx.stroke();
            
            // 竖线
            ctx.beginPath();
            ctx.moveTo(size * (i + 1), size);
            ctx.lineTo(size * (i + 1), size * this.gridSize);
            ctx.stroke();
        }
        
        // 绘制星位（天元和四个星）
        const stars = [
            [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
        ];
        
        ctx.fillStyle = '#000';
        stars.forEach(([x, y]) => {
            ctx.beginPath();
            ctx.arc(size * (x + 1), size * (y + 1), 4, 0, 2 * Math.PI);
            ctx.fill();
        });
        
        // 重新绘制所有棋子
        this.redrawPieces();
    }
    
    // 重新绘制所有棋子
    redrawPieces() {
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.board[i][j]) {
                    this.drawPiece(i, j, this.board[i][j]);
                }
            }
        }
        
        // 标记最后一步
        if (this.moveHistory.length > 0) {
            const lastMove = this.moveHistory[this.moveHistory.length - 1];
            this.markLastMove(lastMove.x, lastMove.y);
        }
    }
    
    // 绘制棋子
    drawPiece(x, y, color) {
        const ctx = this.ctx;
        const centerX = this.cellSize * (x + 1);
        const centerY = this.cellSize * (y + 1);
        
        // 绘制棋子阴影
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        
        // 绘制棋子
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.pieceRadius, 0, 2 * Math.PI);
        
        if (color === 'black') {
            const gradient = ctx.createRadialGradient(
                centerX - 5, centerY - 5, 0,
                centerX, centerY, this.pieceRadius
            );
            gradient.addColorStop(0, '#666');
            gradient.addColorStop(1, '#000');
            ctx.fillStyle = gradient;
        } else {
            const gradient = ctx.createRadialGradient(
                centerX - 5, centerY - 5, 0,
                centerX, centerY, this.pieceRadius
            );
            gradient.addColorStop(0, '#fff');
            gradient.addColorStop(1, '#ddd');
            ctx.fillStyle = gradient;
        }
        
        ctx.fill();
        
        // 重置阴影
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        
        // 绘制棋子边框
        if (color === 'white') {
            ctx.strokeStyle = '#999';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
    
    // 标记最后一步
    markLastMove(x, y) {
        const ctx = this.ctx;
        const centerX = this.cellSize * (x + 1);
        const centerY = this.cellSize * (y + 1);
        
        ctx.strokeStyle = '#f00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, 2 * Math.PI);
        ctx.stroke();
    }
    
    // 处理点击事件
    handleClick(e) {
        if (this.gameOver) {
            return;
        }
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 计算点击的格子坐标
        const gridX = Math.round(x / this.cellSize) - 1;
        const gridY = Math.round(y / this.cellSize) - 1;
        
        // 检查坐标是否有效
        if (gridX < 0 || gridX >= this.gridSize || 
            gridY < 0 || gridY >= this.gridSize) {
            return;
        }
        
        // 检查该位置是否已有棋子
        if (this.board[gridX][gridY]) {
            return;
        }
        
        // 落子
        this.placePiece(gridX, gridY);
    }
    
    // 落子
    placePiece(x, y) {
        this.board[x][y] = this.currentPlayer;
        this.moveHistory.push({ x, y, color: this.currentPlayer });
        
        this.drawBoard();
        
        // 检查是否获胜
        if (this.checkWin(x, y)) {
            this.gameOver = true;
            const winner = this.currentPlayer === 'black' ? '黑方' : '白方';
            this.updateStatus(`🎉 ${winner}获胜！`);
            setTimeout(() => {
                alert(`恭喜${winner}获胜！`);
            }, 100);
            return;
        }
        
        // 检查是否平局
        if (this.moveHistory.length === this.gridSize * this.gridSize) {
            this.gameOver = true;
            this.updateStatus('平局！');
            setTimeout(() => {
                alert('棋盘已满，平局！');
            }, 100);
            return;
        }
        
        // 切换玩家
        this.currentPlayer = this.currentPlayer === 'black' ? 'white' : 'black';
        const nextPlayer = this.currentPlayer === 'black' ? '黑方' : '白方';
        this.updateStatus(`${nextPlayer}落子`);
        this.updatePlayerDisplay();
        this.updateHistory();
    }
    
    // 检查是否获胜
    checkWin(x, y) {
        const color = this.board[x][y];
        const directions = [
            [[0, 1], [0, -1]],   // 垂直
            [[1, 0], [-1, 0]],   // 水平
            [[1, 1], [-1, -1]],  // 主对角线
            [[1, -1], [-1, 1]]   // 副对角线
        ];
        
        for (let dir of directions) {
            let count = 1; // 包括当前棋子
            
            // 检查两个方向
            for (let [dx, dy] of dir) {
                let nx = x + dx;
                let ny = y + dy;
                
                while (nx >= 0 && nx < this.gridSize && 
                       ny >= 0 && ny < this.gridSize && 
                       this.board[nx][ny] === color) {
                    count++;
                    nx += dx;
                    ny += dy;
                }
            }
            
            if (count >= 5) {
                return true;
            }
        }
        
        return false;
    }
    
    // 悔棋
    undo() {
        if (this.moveHistory.length === 0) {
            alert('没有可以悔棋的步骤！');
            return;
        }
        
        if (this.gameOver) {
            this.gameOver = false;
        }
        
        const lastMove = this.moveHistory.pop();
        this.board[lastMove.x][lastMove.y] = null;
        
        // 恢复到上一个玩家
        this.currentPlayer = lastMove.color;
        
        this.drawBoard();
        const currentPlayerName = this.currentPlayer === 'black' ? '黑方' : '白方';
        this.updateStatus(`${currentPlayerName}落子`);
        this.updatePlayerDisplay();
        this.updateHistory();
    }
    
    // 重新开始
    restart() {
        if (confirm('确定要重新开始吗？')) {
            this.init();
        }
    }
    
    // 更新状态显示
    updateStatus(message) {
        document.getElementById('status').textContent = message;
    }
    
    // 更新玩家显示
    updatePlayerDisplay() {
        const blackPlayer = document.getElementById('blackPlayer');
        const whitePlayer = document.getElementById('whitePlayer');
        
        if (this.currentPlayer === 'black') {
            blackPlayer.classList.add('current-player');
            whitePlayer.classList.remove('current-player');
        } else {
            whitePlayer.classList.add('current-player');
            blackPlayer.classList.remove('current-player');
        }
    }
    
    // 更新落子历史
    updateHistory() {
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';
        
        this.moveHistory.forEach((move, index) => {
            const item = document.createElement('div');
            item.className = `history-item ${move.color}`;
            item.textContent = `${index + 1}. (${move.x},${move.y})`;
            historyList.appendChild(item);
        });
    }
    
    // 绑定事件
    bindEvents() {
        // 棋盘点击事件
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        
        // 重新开始按钮
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restart();
        });
        
        // 悔棋按钮
        document.getElementById('undoBtn').addEventListener('click', () => {
            this.undo();
        });
        
        // 规则按钮
        const rulesBtn = document.getElementById('rulesBtn');
        const modal = document.getElementById('rulesModal');
        const closeBtn = document.querySelector('.close');
        
        rulesBtn.addEventListener('click', () => {
            modal.style.display = 'block';
        });
        
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new GobangGame();
});


