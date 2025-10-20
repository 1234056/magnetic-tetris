// 磁性俄罗斯方块 - 核心游戏引擎
class MagneticTetris {
    constructor() {
        this.gameArea = document.getElementById('gameCanvas');
        this.gridWidth = 10;
        this.gridHeight = 20;
        this.blockSize = 30;
        this.grid = [];
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameTime = 0;
        this.isPlaying = false;
        this.isPaused = false;
        this.dropTime = 0;
        this.dropInterval = 1000; // 1秒
        this.gameStartTime = 0;
        
        // 磁性相关
        this.magneticStrength = 7; // 磁性强度 (1-10)
        
        // Canvas渲染相关
        this.canvas = null;
        this.ctx = null;
        this.nextPieceCanvas = null;
        this.nextPieceCtx = null;
        
        // 动画和效果
        this.particles = [];
        this.magneticConnections = [];
        this.lastFrameTime = 0;
        this.fps = 60;
        
        this.initializeCanvas();
        this.initializeGrid();
        this.initializeEventListeners();
        this.generateNextPiece();
        
        // 初始化磁性引擎
        this.magneticEngine = new MagneticEngine(this);
        this.magneticEngine.setMagneticStrength(this.magneticStrength);
        
        // 初始化模拟显示
        this.initializeSimulation();
    }
    
    // 初始化Canvas渲染系统
    initializeCanvas() {
        // 创建主游戏Canvas
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.gridWidth * this.blockSize;
        this.canvas.height = this.gridHeight * this.blockSize;
        this.canvas.style.border = '2px solid #666';
        this.canvas.style.borderRadius = '8px';
        this.canvas.style.background = '#000';
        this.ctx = this.canvas.getContext('2d');
        
        // 替换游戏区域的内容
        const gameArea = document.getElementById('gameCanvas');
        if (gameArea) {
            gameArea.innerHTML = '';
            gameArea.appendChild(this.canvas);
            gameArea.style.display = 'flex';
            gameArea.style.justifyContent = 'center';
            gameArea.style.alignItems = 'center';
        }
        
        // 初始化下一个方块的Canvas
        this.nextPieceCanvas = document.getElementById('nextPieceCanvas');
        if (this.nextPieceCanvas) {
            this.nextPieceCtx = this.nextPieceCanvas.getContext('2d');
        }
    }
    
    // 初始化游戏网格
    initializeGrid() {
        this.grid = [];
        for (let y = 0; y < this.gridHeight; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.gridWidth; x++) {
                this.grid[y][x] = {
                    filled: false,
                    color: null,
                    magnetic: 'neutral' // 'north', 'south', 'neutral'
                };
            }
        }
    }
    
    // 方块形状定义
    getPieceShapes() {
        return {
            I: [
                [1, 1, 1, 1]
            ],
            O: [
                [1, 1],
                [1, 1]
            ],
            T: [
                [0, 1, 0],
                [1, 1, 1]
            ],
            S: [
                [0, 1, 1],
                [1, 1, 0]
            ],
            Z: [
                [1, 1, 0],
                [0, 1, 1]
            ],
            J: [
                [1, 0, 0],
                [1, 1, 1]
            ],
            L: [
                [0, 0, 1],
                [1, 1, 1]
            ]
        };
    }
    
    // 生成新方块
    generateNextPiece() {
        const shapes = Object.keys(this.getPieceShapes());
        const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
        const magneticTypes = ['north', 'south', 'neutral'];
        const randomMagnetic = magneticTypes[Math.floor(Math.random() * magneticTypes.length)];
        
        this.nextPiece = {
            shape: randomShape,
            matrix: this.getPieceShapes()[randomShape],
            x: Math.floor(this.gridWidth / 2) - 1,
            y: -1, // 从更高的位置开始，给新方块更多空间
            magnetic: randomMagnetic,
            color: this.getMagneticColor(randomMagnetic)
        };
        
        this.updateNextPieceDisplay();
    }
    
    // 获取磁性颜色
    getMagneticColor(magnetic) {
        switch (magnetic) {
            case 'north': return '#64B5F6'; // 蓝色
            case 'south': return '#EF5350'; // 红色
            case 'neutral': return '#9E9E9E'; // 灰色
            default: return '#9E9E9E';
        }
    }
    
    // 开始新游戏
    startNewGame() {
        this.initializeGrid();
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameTime = 0;
        this.isPlaying = true;
        this.isPaused = false;
        this.gameStartTime = performance.now();
        this.dropTime = this.gameStartTime;
        this.lastFrameTime = this.gameStartTime;
        this.dropInterval = 1000;
        
        // 重置效果
        this.particles = [];
        this.magneticConnections = [];
        
        this.spawnNewPiece();
        this.updateUI();
        
        // 启动游戏循环
        requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
        
        // 显示游戏界面
        showSection('game');
    }
    
    // 生成当前方块
    spawnNewPiece() {
        if (!this.nextPiece) {
            this.generateNextPiece();
        }
        
        this.currentPiece = { ...this.nextPiece };
        this.generateNextPiece();
        
        // 检查游戏是否结束
        if (this.checkCollision(this.currentPiece, 0, 0)) {
            this.gameOver();
            return;
        }
        
        this.updateMagneticIndicator();
    }
    
    // 游戏主循环
    gameLoop(timestamp) {
        if (!this.isPlaying || this.isPaused) {
            if (this.isPlaying) {
                requestAnimationFrame((ts) => this.gameLoop(ts));
            }
            return;
        }
        
        // 计算帧时间差
        const deltaTime = timestamp - this.lastFrameTime;
        this.lastFrameTime = timestamp;
        
        // 更新FPS
        this.updateFPS(deltaTime);
        
        // 游戏逻辑更新
        this.updateGameLogic(timestamp);
        
        // 渲染
        this.render();
        
        // 更新UI（降低频率以提高性能）
        if (Math.floor(timestamp / 100) !== Math.floor((timestamp - deltaTime) / 100)) {
            this.updateUI();
        }
        
        // 继续循环
        requestAnimationFrame((ts) => this.gameLoop(ts));
    }
    
    // 更新FPS计算
    updateFPS(deltaTime) {
        if (deltaTime > 0) {
            this.fps = Math.round(1000 / deltaTime);
            // 限制FPS显示范围
            this.fps = Math.min(60, Math.max(1, this.fps));
        }
    }
    
    // 更新游戏逻辑
    updateGameLogic(timestamp) {
        // 方块下降逻辑
        if (timestamp - this.dropTime > this.dropInterval) {
            this.movePiece(0, 1);
            this.dropTime = timestamp;
        }
        
        // 更新游戏时间
        if (this.gameStartTime > 0) {
            this.gameTime = Math.floor((timestamp - this.gameStartTime) / 1000);
        }
        
        // 更新粒子效果
        this.updateParticles();
        
        // 更新磁性连接
        this.updateMagneticConnections();
    }
    
    // 更新粒子效果
    updateParticles() {
        if (!this.particles) return;
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // 更新粒子位置
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // 更新粒子生命值
            particle.life -= particle.decay;
            
            // 移除死亡的粒子
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        // 限制粒子数量以提高性能
        if (this.particles.length > 100) {
            this.particles.splice(0, this.particles.length - 100);
        }
    }
    
    // 更新磁性连接
    updateMagneticConnections() {
        try {
            if (!this.magneticConnections) {
                this.magneticConnections = [];
            }
            
            // 清空旧连接
            this.magneticConnections.length = 0;
            
            // 只在有磁性方块时计算连接
            if (this.magneticStrength > 0) {
                this.calculateMagneticConnections();
            }
        } catch (error) {
            console.error('Error in updateMagneticConnections:', error);
            // 确保magneticConnections始终是一个数组
            this.magneticConnections = [];
        }
    }
    
    // 计算磁性连接
    calculateMagneticConnections() {
        try {
            const range = Math.floor(this.magneticStrength / 2) + 2;
            
            for (let y = 0; y < this.gridHeight; y++) {
                for (let x = 0; x < this.gridWidth; x++) {
                    if (this.grid[y][x].filled && this.grid[y][x].magnetic !== 'neutral') {
                        // findMagneticConnections 直接修改 this.magneticConnections，不返回值
                        this.findMagneticConnections(x, y, this.grid[y][x].magnetic);
                    }
                }
            }
            
            // 限制连接数量以提高性能
            if (this.magneticConnections && this.magneticConnections.length > 50) {
                this.magneticConnections.splice(50);
            }
        } catch (error) {
            console.error('Error in calculateMagneticConnections:', error);
            // 确保magneticConnections始终是一个数组
            if (!this.magneticConnections) {
                this.magneticConnections = [];
            }
        }
    }
    
    // 移动方块
    movePiece(dx, dy) {
        if (!this.currentPiece || !this.isPlaying || this.isPaused) {
            return false;
        }
        
        const newX = this.currentPiece.x + dx;
        const newY = this.currentPiece.y + dy;
        
        // 检查碰撞
        if (!this.checkCollision(this.currentPiece, dx, dy)) {
            this.currentPiece.x = newX;
            this.currentPiece.y = newY;
            
            // 应用磁性效果
            if (this.magneticEngine && this.currentPiece.magnetic !== 'neutral') {
                const magneticEffect = this.magneticEngine.calculateMagneticEffect(this.currentPiece, newX, newY);
                if (magneticEffect.x !== 0 || magneticEffect.y !== 0) {
                    const magneticX = newX + magneticEffect.x;
                    const magneticY = newY + magneticEffect.y;
                    
                    if (!this.checkCollision(this.currentPiece, magneticEffect.x, magneticEffect.y)) {
                        this.currentPiece.x = magneticX;
                        this.currentPiece.y = magneticY;
                    }
                }
            }
            
            return true;
        } else if (dy > 0) {
            // 方块无法继续下落，放置方块
            this.placePiece();
            return false;
        }
        
        return false;
    }
    
    // 旋转方块
    rotatePiece() {
        if (!this.currentPiece) return;
        
        const rotated = this.rotateMatrix(this.currentPiece.matrix);
        const originalMatrix = this.currentPiece.matrix;
        
        this.currentPiece.matrix = rotated;
        
        if (this.checkCollision(this.currentPiece, 0, 0)) {
            // 尝试踢墙
            const kicks = [[-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]];
            let kicked = false;
            
            for (const [kickX, kickY] of kicks) {
                if (!this.checkCollision(this.currentPiece, kickX, kickY)) {
                    this.currentPiece.x += kickX;
                    this.currentPiece.y += kickY;
                    kicked = true;
                    break;
                }
            }
            
            if (!kicked) {
                this.currentPiece.matrix = originalMatrix;
            }
        }
    }
    
    // 旋转矩阵
    rotateMatrix(matrix) {
        const rows = matrix.length;
        const cols = matrix[0].length;
        const rotated = [];
        
        for (let i = 0; i < cols; i++) {
            rotated[i] = [];
            for (let j = 0; j < rows; j++) {
                rotated[i][j] = matrix[rows - 1 - j][i];
            }
        }
        
        return rotated;
    }
    
    // 检查碰撞
    checkCollision(piece, dx, dy) {
        const newX = piece.x + dx;
        const newY = piece.y + dy;
        
        for (let y = 0; y < piece.matrix.length; y++) {
            for (let x = 0; x < piece.matrix[y].length; x++) {
                if (piece.matrix[y][x]) {
                    const gridX = newX + x;
                    const gridY = newY + y;
                    
                    // 检查边界
                    if (gridX < 0 || gridX >= this.gridWidth || gridY >= this.gridHeight) {
                        return true;
                    }
                    
                    // 检查网格占用
                    if (gridY >= 0 && this.grid[gridY][gridX].filled) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    // 放置方块
    placePiece() {
        if (!this.currentPiece) {
            return;
        }
        
        for (let y = 0; y < this.currentPiece.matrix.length; y++) {
            for (let x = 0; x < this.currentPiece.matrix[y].length; x++) {
                if (this.currentPiece.matrix[y][x]) {
                    const gridX = this.currentPiece.x + x;
                    const gridY = this.currentPiece.y + y;
                    
                    if (gridY >= 0) {
                        this.grid[gridY][gridX] = {
                            filled: true,
                            color: this.currentPiece.color,
                            magnetic: this.currentPiece.magnetic
                        };
                    }
                }
            }
        }
        
        // 检查并清除完整行
        this.clearLines();
        
        // 应用磁性重排
        if (this.magneticEngine) {
            this.magneticEngine.applyMagneticRearrangement();
        }
        
        // 生成新方块
        this.spawnNewPiece();
    }
    
    // 清除完整行
    clearLines() {
        let linesCleared = 0;
        
        for (let y = this.gridHeight - 1; y >= 0; y--) {
            let isComplete = true;
            for (let x = 0; x < this.gridWidth; x++) {
                if (!this.grid[y][x].filled) {
                    isComplete = false;
                    break;
                }
            }
            
            if (isComplete) {
                // 移除这一行
                this.grid.splice(y, 1);
                // 在顶部添加新的空行
                this.grid.unshift(Array(this.gridWidth).fill().map(() => ({
                    filled: false,
                    color: null,
                    magnetic: 'neutral'
                })));
                
                linesCleared++;
                y++; // 重新检查当前行
            }
        }
        
        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.score += this.calculateScore(linesCleared);
            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 50);
        }
    }
    
    // 计算分数
    calculateScore(linesCleared) {
        const baseScore = [0, 100, 300, 500, 800];
        return baseScore[linesCleared] * this.level;
    }
    
    // 游戏结束
    gameOver() {
        this.isPlaying = false;
        this.saveScore();
        this.showGameOverScreen();
    }
    
    // 暂停/继续游戏
    togglePause() {
        if (!this.isPlaying) return;
        
        this.isPaused = !this.isPaused;
        
        const pauseOverlay = document.getElementById('pauseOverlay');
        const pauseBtn = document.getElementById('pauseBtn');
        
        if (this.isPaused) {
            if (pauseOverlay) {
                pauseOverlay.classList.remove('hidden');
            }
            if (pauseBtn) {
                pauseBtn.innerHTML = '<i class="fas fa-play mr-2"></i>继续';
            }
        } else {
            if (pauseOverlay) {
                pauseOverlay.classList.add('hidden');
            }
            if (pauseBtn) {
                pauseBtn.innerHTML = '<i class="fas fa-pause mr-2"></i>暂停';
            }
            this.gameLoop();
        }
    }
    
    // 渲染游戏画面
    render() {
        if (!this.ctx) return;
        
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格背景
        this.drawGridBackground();
        
        // 绘制已放置的方块
        this.drawPlacedBlocks();
        
        // 绘制当前方块
        if (this.currentPiece) {
            this.drawPiece(this.currentPiece);
        }
        
        // 绘制磁性效果
        this.drawMagneticEffects();
        
        // 绘制粒子效果
        this.updateAndDrawParticles();
        
        // 更新FPS显示
        this.updateFPSDisplay();
        
        // 更新游戏显示
        this.updateGameDisplay();
        
        // 更新下一个方块显示
        this.updateNextPieceDisplay();
        
        // 更新UI元素
        this.updateUI();
    }
    
    // 绘制网格背景
    drawGridBackground() {
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1;
        
        // 绘制垂直线
        for (let x = 0; x <= this.gridWidth; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.blockSize, 0);
            this.ctx.lineTo(x * this.blockSize, this.canvas.height);
            this.ctx.stroke();
        }
        
        // 绘制水平线
        for (let y = 0; y <= this.gridHeight; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.blockSize);
            this.ctx.lineTo(this.canvas.width, y * this.blockSize);
            this.ctx.stroke();
        }
    }
    
    // 绘制已放置的方块
    drawPlacedBlocks() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (this.grid[y][x].filled) {
                    this.drawBlock(x, y, this.grid[y][x].color, this.grid[y][x].magnetic);
                }
            }
        }
    }
    
    // 绘制方块
    drawPiece(piece) {
        if (!piece) return;
        
        for (let py = 0; py < piece.matrix.length; py++) {
            for (let px = 0; px < piece.matrix[py].length; px++) {
                if (piece.matrix[py][px]) {
                    const x = piece.x + px;
                    const y = piece.y + py;
                    if (x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight) {
                        this.drawBlock(x, y, piece.color, piece.magnetic, true);
                    }
                }
            }
        }
    }
    
    // 绘制单个方块
    drawBlock(x, y, color, magnetic, isMoving = false) {
        const pixelX = x * this.blockSize;
        const pixelY = y * this.blockSize;
        const size = this.blockSize - 2; // 留出边框空间
        
        // 设置方块颜色
        this.ctx.fillStyle = color || this.getMagneticColor(magnetic);
        
        // 绘制方块主体
        this.ctx.fillRect(pixelX + 1, pixelY + 1, size, size);
        
        // 绘制边框
        this.ctx.strokeStyle = this.getMagneticBorderColor(magnetic);
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(pixelX + 1, pixelY + 1, size, size);
        
        // 添加磁性标识
        if (magnetic !== 'neutral') {
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            const text = magnetic === 'north' ? 'N' : 'S';
            this.ctx.fillText(text, pixelX + this.blockSize / 2, pixelY + this.blockSize / 2);
        }
        
        // 移动中的方块添加发光效果
        if (isMoving) {
            this.ctx.shadowColor = color || this.getMagneticColor(magnetic);
            this.ctx.shadowBlur = 10;
            this.ctx.strokeRect(pixelX + 1, pixelY + 1, size, size);
            this.ctx.shadowBlur = 0;
        }
    }
    
    // 获取磁性边框颜色
    getMagneticBorderColor(magnetic) {
        switch (magnetic) {
            case 'north': return '#1976D2'; // 深蓝色
            case 'south': return '#D32F2F'; // 深红色
            case 'neutral': return '#616161'; // 深灰色
            default: return '#616161';
        }
    }
    
    // 绘制磁性效果
    drawMagneticEffects() {
        if (!this.currentPiece || this.currentPiece.magnetic === 'neutral') return;
        
        // 绘制磁性连接线
        this.drawMagneticConnections();
        
        // 绘制磁场波纹
        this.drawMagneticRipples();
    }
    
    // 绘制磁性连接线
    drawMagneticConnections() {
        this.magneticConnections = [];
        
        // 检查是否有当前方块
        if (!this.currentPiece || !this.currentPiece.matrix) {
            return;
        }
        
        for (let py = 0; py < this.currentPiece.matrix.length; py++) {
            for (let px = 0; px < this.currentPiece.matrix[py].length; px++) {
                if (this.currentPiece.matrix[py][px]) {
                    const blockX = this.currentPiece.x + px;
                    const blockY = this.currentPiece.y + py;
                    
                    this.findMagneticConnections(blockX, blockY, this.currentPiece.magnetic);
                }
            }
        }
        
        // 绘制连接线
        this.magneticConnections.forEach(connection => {
            this.drawConnection(connection);
        });
    }
    
    // 查找磁性连接
    findMagneticConnections(x, y, magnetic) {
        try {
            // 确保magneticConnections数组存在
            if (!this.magneticConnections) {
                this.magneticConnections = [];
            }
            
            const range = 4;
            
            for (let gy = Math.max(0, y - range); gy < Math.min(this.gridHeight, y + range + 1); gy++) {
                for (let gx = Math.max(0, x - range); gx < Math.min(this.gridWidth, x + range + 1); gx++) {
                    if (gx === x && gy === y) continue;
                    if (!this.grid[gy][gx].filled) continue;
                    
                    const otherMagnetic = this.grid[gy][gx].magnetic;
                    if (otherMagnetic === 'neutral') continue;
                    
                    const distance = Math.sqrt((gx - x) ** 2 + (gy - y) ** 2);
                    if (distance <= range) {
                        const isAttraction = magnetic !== otherMagnetic;
                        this.magneticConnections.push({
                            x1: x, y1: y, x2: gx, y2: gy,
                            isAttraction: isAttraction,
                            strength: 1 / distance
                        });
                    }
                }
            }
        } catch (error) {
            console.error('Error in findMagneticConnections:', error);
            // 确保magneticConnections始终是一个数组
            if (!this.magneticConnections) {
                this.magneticConnections = [];
            }
        }
    }
    
    // 绘制连接线
    drawConnection(connection) {
        const x1 = connection.x1 * this.blockSize + this.blockSize / 2;
        const y1 = connection.y1 * this.blockSize + this.blockSize / 2;
        const x2 = connection.x2 * this.blockSize + this.blockSize / 2;
        const y2 = connection.y2 * this.blockSize + this.blockSize / 2;
        
        this.ctx.strokeStyle = connection.isAttraction ? '#4CAF50' : '#F44336';
        this.ctx.lineWidth = Math.max(1, connection.strength * 3);
        this.ctx.globalAlpha = 0.6;
        
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.stroke();
        
        this.ctx.globalAlpha = 1;
    }
    
    // 绘制磁场波纹
    drawMagneticRipples() {
        const time = Date.now() * 0.005;
        
        for (let py = 0; py < this.currentPiece.matrix.length; py++) {
            for (let px = 0; px < this.currentPiece.matrix[py].length; px++) {
                if (this.currentPiece.matrix[py][px]) {
                    const x = (this.currentPiece.x + px) * this.blockSize + this.blockSize / 2;
                    const y = (this.currentPiece.y + py) * this.blockSize + this.blockSize / 2;
                    
                    // 绘制波纹效果
                    for (let i = 0; i < 3; i++) {
                        const radius = (time + i * 0.5) % 2 * 30 + 10;
                        const alpha = 1 - ((time + i * 0.5) % 2) / 2;
                        
                        this.ctx.strokeStyle = this.currentPiece.magnetic === 'north' ? '#64B5F6' : '#EF5350';
                        this.ctx.globalAlpha = alpha * 0.3;
                        this.ctx.lineWidth = 2;
                        
                        this.ctx.beginPath();
                        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
                        this.ctx.stroke();
                    }
                }
            }
        }
        
        this.ctx.globalAlpha = 1;
    }
    
    // 更新和绘制粒子效果
    updateAndDrawParticles() {
        // 更新粒子
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.02;
            particle.size *= 0.98;
            
            if (particle.life <= 0 || particle.size <= 0.1) {
                this.particles.splice(i, 1);
            }
        }
        
        // 绘制粒子
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.magnetic === 'north' ? '#64B5F6' : '#EF5350';
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }
    
    // 创建磁性粒子
    createMagneticParticles(x, y, magnetic) {
        const particleCount = 8;
        
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: x * this.blockSize + Math.random() * this.blockSize,
                y: y * this.blockSize + Math.random() * this.blockSize,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 1.0,
                magnetic: magnetic,
                size: Math.random() * 4 + 2
            });
        }
    }
    
    // 更新FPS显示
    updateFPSDisplay() {
        const fpsElement = document.getElementById('fpsDisplay');
        if (fpsElement) {
            fpsElement.textContent = `FPS: ${this.fps}`;
        }
    }
    
    // 更新UI
    updateUI() {
        // 基本游戏信息
        this.updateElement('score', this.score.toLocaleString());
        this.updateElement('level', this.level);
        this.updateElement('lines', this.lines);
        
        // 游戏时间
        const minutes = Math.floor(this.gameTime / 60);
        const seconds = this.gameTime % 60;
        this.updateElement('time', 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        
        // 磁性强度显示
        this.updateElement('magneticStrengthDisplay', this.magneticStrength);
        this.updateElement('strengthValue', this.magneticStrength);
        
        // 更新磁性强度滑块
        const slider = document.getElementById('magneticStrengthSlider');
        if (slider && slider.value != this.magneticStrength) {
            slider.value = this.magneticStrength;
        }
        
        // 更新磁性强度填充条
        const strengthFill = document.getElementById('strengthFill');
        if (strengthFill) {
            strengthFill.style.width = (this.magneticStrength * 10) + '%';
        }
        
        // 游戏状态指示器
        this.updateGameStatusIndicator();
        
        // 性能指标
        this.updatePerformanceMetrics();
    }
    
    // 安全更新元素内容
    updateElement(id, content) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = content;
        }
    }
    
    // 更新游戏状态指示器
    updateGameStatusIndicator() {
        const statusElement = document.getElementById('gameStatus');
        if (statusElement) {
            let status = '';
            let statusClass = '';
            
            if (!this.isPlaying) {
                status = '未开始';
                statusClass = 'text-gray-400';
            } else if (this.isPaused) {
                status = '已暂停';
                statusClass = 'text-yellow-400';
            } else {
                status = '游戏中';
                statusClass = 'text-green-400';
            }
            
            statusElement.textContent = status;
            statusElement.className = `font-bold ${statusClass}`;
        }
    }
    
    // 更新性能指标
    updatePerformanceMetrics() {
        // FPS显示
        this.updateElement('fpsDisplay', `${this.fps} FPS`);
        
        // 磁性连接数量
        const connectionCount = this.magneticConnections ? this.magneticConnections.length : 0;
        this.updateElement('magneticConnections', connectionCount);
        
        // 粒子数量
        const particleCount = this.particles ? this.particles.length : 0;
        this.updateElement('particleCount', particleCount);
    }
    
    // 更新下一个方块显示
    updateNextPieceDisplay() {
        const nextPieceElement = document.getElementById('nextPiece');
        const nextPieceTypeElement = document.getElementById('nextPieceType');
        
        if (this.nextPiece && nextPieceElement && nextPieceTypeElement) {
            // 清空之前的显示
            nextPieceElement.innerHTML = '';
            
            // 创建预览网格
            const previewGrid = document.createElement('div');
            previewGrid.className = 'grid grid-cols-4 gap-1';
            
            // 创建4x4的预览区域
            for (let y = 0; y < 4; y++) {
                for (let x = 0; x < 4; x++) {
                    const cell = document.createElement('div');
                    cell.className = 'w-6 h-6 border border-gray-600';
                    
                    // 检查是否应该显示方块
                    if (this.nextPiece.matrix[y] && this.nextPiece.matrix[y][x]) {
                        cell.className += ` ${this.getMagneticClass(this.nextPiece.magnetic)}`;
                    } else {
                        cell.className += ' bg-gray-900';
                    }
                    
                    previewGrid.appendChild(cell);
                }
            }
            
            nextPieceElement.appendChild(previewGrid);
            
            // 更新方块类型显示
            const typeText = this.getMagneticTypeText(this.nextPiece.magnetic);
            nextPieceTypeElement.textContent = typeText;
        }
    }
    
    // 获取磁性CSS类
    getMagneticClass(magnetic) {
        switch (magnetic) {
            case 'north': return 'n-pole-block';
            case 'south': return 's-pole-block';
            case 'neutral': return 'neutral-block';
            default: return 'neutral-block';
        }
    }
    
    // 获取磁性类型文本
    getMagneticTypeText(magnetic) {
        switch (magnetic) {
            case 'north': return 'N极方块 (蓝色)';
            case 'south': return 'S极方块 (红色)';
            case 'neutral': return '普通方块 (灰色)';
            default: return '普通方块';
        }
    }
    
    // 更新磁性指示器
    updateMagneticIndicator() {
        const indicator = document.getElementById('magneticIndicator');
        const status = document.getElementById('magneticStatus');
        const effect = document.getElementById('magneticEffect');
        
        if (this.currentPiece && indicator && status && effect) {
            indicator.className = `w-16 h-16 rounded-full mx-auto mb-2 border-4 border-white ${this.getMagneticClass(this.currentPiece.magnetic)}`;
            status.textContent = this.getMagneticTypeText(this.currentPiece.magnetic);
            
            // 显示磁性效果
            const magneticEffect = this.calculateMagneticEffect(this.currentPiece, this.currentPiece.x, this.currentPiece.y);
            if (magneticEffect.x !== 0 || magneticEffect.y !== 0) {
                effect.textContent = `磁性影响: ${magneticEffect.x > 0 ? '右' : magneticEffect.x < 0 ? '左' : ''}${magneticEffect.y > 0 ? '下' : magneticEffect.y < 0 ? '上' : ''}`;
            } else {
                effect.textContent = '无磁性影响';
            }
        }
    }
    
    // 初始化事件监听器
    initializeEventListeners() {
        // 键盘控制
        this.setupKeyboardControls();
        
        // 触摸控制
        this.setupTouchControls();
        
        // 按钮控制
        this.setupButtonControls();
        
        // 磁性强度控制
        this.setupMagneticControls();
    }
    
    // 设置键盘控制
    setupKeyboardControls() {
        this.keyStates = {};
        this.lastKeyTime = {};
        this.keyRepeatDelay = 150; // 按键重复延迟（毫秒）
        
        document.addEventListener('keydown', (e) => {
            if (!this.isPlaying || this.isPaused) return;
            
            const now = Date.now();
            const key = e.code;
            
            // 防止按键重复过快
            if (this.lastKeyTime[key] && now - this.lastKeyTime[key] < this.keyRepeatDelay) {
                return;
            }
            
            this.keyStates[key] = true;
            this.lastKeyTime[key] = now;
            this.handleKeyPress(e);
        });
        
        document.addEventListener('keyup', (e) => {
            this.keyStates[e.code] = false;
        });
    }
    
    // 处理键盘输入
    handleKeyPress(e) {
        if (!this.isPlaying || this.isPaused) return;
        
        switch (e.code) {
            case 'ArrowLeft':
            case 'KeyA':
                e.preventDefault();
                this.movePiece(-1, 0);
                this.createMagneticParticles(this.currentPiece.x, this.currentPiece.y, this.currentPiece.magnetic);
                break;
            case 'ArrowRight':
            case 'KeyD':
                e.preventDefault();
                this.movePiece(1, 0);
                this.createMagneticParticles(this.currentPiece.x, this.currentPiece.y, this.currentPiece.magnetic);
                break;
            case 'ArrowDown':
            case 'KeyS':
                e.preventDefault();
                this.movePiece(0, 1);
                break;
            case 'ArrowUp':
            case 'KeyW':
                e.preventDefault();
                this.rotatePiece();
                this.createMagneticParticles(this.currentPiece.x, this.currentPiece.y, this.currentPiece.magnetic);
                break;
            case 'Space':
                e.preventDefault();
                this.hardDrop();
                break;
            case 'KeyP':
                e.preventDefault();
                this.togglePause();
                break;
        }
    }
    
    // 硬降落
    hardDrop() {
        if (!this.currentPiece) return;
        
        while (this.movePiece(0, 1)) {
            // 继续下降直到无法移动
        }
        
        // 创建大量粒子效果
        for (let py = 0; py < this.currentPiece.matrix.length; py++) {
            for (let px = 0; px < this.currentPiece.matrix[py].length; px++) {
                if (this.currentPiece.matrix[py][px]) {
                    this.createMagneticParticles(
                        this.currentPiece.x + px, 
                        this.currentPiece.y + py, 
                        this.currentPiece.magnetic
                    );
                }
            }
        }
    }
    
    // 设置触摸控制
    setupTouchControls() {
        let touchStartX = 0;
        let touchStartY = 0;
        let touchStartTime = 0;
        
        if (this.canvas) {
            this.canvas.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                touchStartX = touch.clientX;
                touchStartY = touch.clientY;
                touchStartTime = Date.now();
            });
            
            this.canvas.addEventListener('touchend', (e) => {
                e.preventDefault();
                if (!this.isPlaying || this.isPaused) return;
                
                const touch = e.changedTouches[0];
                const deltaX = touch.clientX - touchStartX;
                const deltaY = touch.clientY - touchStartY;
                const deltaTime = Date.now() - touchStartTime;
                
                const minSwipeDistance = 30;
                const maxTapTime = 200;
                
                if (deltaTime < maxTapTime && Math.abs(deltaX) < minSwipeDistance && Math.abs(deltaY) < minSwipeDistance) {
                    // 短时间点击 - 旋转
                    this.rotatePiece();
                } else if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
                    // 水平滑动
                    if (deltaX > 0) {
                        this.movePiece(1, 0); // 右移
                    } else {
                        this.movePiece(-1, 0); // 左移
                    }
                } else if (deltaY > minSwipeDistance) {
                    // 向下滑动 - 软降落
                    this.movePiece(0, 1);
                } else if (deltaY < -minSwipeDistance) {
                    // 向上滑动 - 硬降落
                    this.hardDrop();
                }
            });
        }
    }
    
    // 设置按钮控制
    setupButtonControls() {
        // 暂停/继续按钮
        const pauseBtn = document.getElementById('pauseBtn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => this.togglePause());
        }
        
        const resumeBtn = document.getElementById('resumeBtn');
        if (resumeBtn) {
            resumeBtn.addEventListener('click', () => this.togglePause());
        }
        
        // 触摸控制按钮
        this.setupTouchButtons();
    }
    
    // 设置触摸控制按钮
    setupTouchButtons() {
        const touchButtons = {
            'touchLeft': () => this.movePiece(-1, 0),
            'touchRight': () => this.movePiece(1, 0),
            'touchDown': () => this.movePiece(0, 1),
            'touchRotate': () => this.rotatePiece(),
            'touchDrop': () => this.hardDrop()
        };
        
        Object.entries(touchButtons).forEach(([id, action]) => {
            const button = document.getElementById(id);
            if (button) {
                // 添加触摸和鼠标事件
                const handleAction = (e) => {
                    e.preventDefault();
                    if (this.isPlaying && !this.isPaused) {
                        action();
                        // 添加视觉反馈
                        button.style.transform = 'scale(0.95)';
                        setTimeout(() => {
                            button.style.transform = 'scale(1)';
                        }, 100);
                    }
                };
                
                button.addEventListener('touchstart', handleAction);
                button.addEventListener('mousedown', handleAction);
                
                // 防止默认行为
                button.addEventListener('touchend', (e) => e.preventDefault());
                button.addEventListener('mouseup', (e) => e.preventDefault());
            }
        });
    }
    
    // 设置磁性控制
    setupMagneticControls() {
        const magneticSlider = document.getElementById('magneticStrengthSlider');
        const strengthValue = document.getElementById('strengthValue');
        const strengthFill = document.getElementById('strengthFill');
        
        if (magneticSlider) {
            magneticSlider.addEventListener('input', (e) => {
                const value = parseInt(e.target.value);
                this.setMagneticStrength(value);
                
                if (strengthValue) {
                    strengthValue.textContent = value;
                }
                
                if (strengthFill) {
                    strengthFill.style.width = (value * 10) + '%';
                }
                
                // 更新磁性指示器
                this.updateMagneticIndicator();
            });
        }
    }
    
    // 设置磁性强度
    setMagneticStrength(strength) {
        this.magneticStrength = Math.max(0, Math.min(10, strength));
        
        // 更新磁性引擎
        if (this.magneticEngine) {
            this.magneticEngine.setMagneticStrength(this.magneticStrength);
        }
        
        // 更新UI显示
        const strengthDisplay = document.getElementById('magneticStrengthDisplay');
        if (strengthDisplay) {
            strengthDisplay.textContent = this.magneticStrength;
        }
    }
    
    // 计算磁性效果
    calculateMagneticEffect(piece, x, y) {
        if (!piece || piece.magnetic === 'neutral' || this.magneticStrength === 0) {
            return { x: 0, y: 0 };
        }
        
        let totalForceX = 0;
        let totalForceY = 0;
        const range = Math.floor(this.magneticStrength / 2) + 2;
        
        // 检查周围的磁性方块
        for (let gy = Math.max(0, y - range); gy < Math.min(this.gridHeight, y + range + 1); gy++) {
            for (let gx = Math.max(0, x - range); gx < Math.min(this.gridWidth, x + range + 1); gx++) {
                if (!this.grid[gy][gx].filled || this.grid[gy][gx].magnetic === 'neutral') continue;
                
                const distance = Math.sqrt((gx - x) ** 2 + (gy - y) ** 2);
                if (distance === 0 || distance > range) continue;
                
                const isAttraction = piece.magnetic !== this.grid[gy][gx].magnetic;
                const force = (this.magneticStrength / 10) * (1 / distance);
                
                const directionX = (gx - x) / distance;
                const directionY = (gy - y) / distance;
                
                if (isAttraction) {
                    totalForceX += directionX * force;
                    totalForceY += directionY * force;
                } else {
                    totalForceX -= directionX * force;
                    totalForceY -= directionY * force;
                }
            }
        }
        
        // 转换为网格移动
        const threshold = 0.3;
        return {
            x: Math.abs(totalForceX) > threshold ? Math.sign(totalForceX) : 0,
            y: Math.abs(totalForceY) > threshold ? Math.sign(totalForceY) : 0
        };
    }
    
    // 应用磁性重排
    applyMagneticRearrangement() {
        if (this.magneticStrength === 0) return;
        
        let changed = true;
        let iterations = 0;
        const maxIterations = 3; // 减少迭代次数，因为组合移动更稳定
        
        while (changed && iterations < maxIterations) {
            changed = false;
            iterations++;
            
            // 识别所有连通的方块组合
            const groups = this.findConnectedBlocks();
            
            // 按照组合的Y坐标质心从下到上排序，确保下方的组合先移动
            groups.sort((a, b) => {
                const centroidA = this.calculateGroupCentroid(a);
                const centroidB = this.calculateGroupCentroid(b);
                return centroidB.y - centroidA.y;
            });
            
            // 对每个组合计算合力并尝试移动
            for (const group of groups) {
                const force = this.calculateGroupMagneticForce(group);
                
                // 优先处理垂直方向的移动（重力效果）
                if (force.y > 0) {
                    if (this.canMoveGroup(group, 0, 1)) {
                        this.moveGroup(group, 0, 1);
                        changed = true;
                        continue; // 移动后跳过水平移动，下次迭代再处理
                    }
                }
                
                // 处理水平方向的移动
                if (force.x !== 0) {
                    if (this.canMoveGroup(group, force.x, 0)) {
                        this.moveGroup(group, force.x, 0);
                        changed = true;
                    }
                }
            }
        }
    }
    
    // 识别连通的方块组合
    findConnectedBlocks() {
        const visited = Array(this.gridHeight).fill(null).map(() => Array(this.gridWidth).fill(false));
        const groups = [];
        
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (!visited[y][x] && this.grid[y][x].filled && this.grid[y][x].magnetic !== 'neutral') {
                    const group = this.exploreConnectedGroup(x, y, visited);
                    if (group.length > 0) {
                        groups.push(group);
                    }
                }
            }
        }
        
        return groups;
    }
    
    // 深度优先搜索探索连通组合
    exploreConnectedGroup(startX, startY, visited) {
        const group = [];
        const stack = [{x: startX, y: startY}];
        const magneticType = this.grid[startY][startX].magnetic;
        
        while (stack.length > 0) {
            const {x, y} = stack.pop();
            
            if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) continue;
            if (visited[y][x]) continue;
            if (!this.grid[y][x].filled) continue;
            if (this.grid[y][x].magnetic !== magneticType) continue;
            
            visited[y][x] = true;
            group.push({x, y, magnetic: magneticType, color: this.grid[y][x].color});
            
            // 检查四个方向的相邻方块
            stack.push({x: x + 1, y});
            stack.push({x: x - 1, y});
            stack.push({x, y: y + 1});
            stack.push({x, y: y - 1});
        }
        
        return group;
    }
    
    // 计算方块组合的质心
    calculateGroupCentroid(group) {
        let totalX = 0;
        let totalY = 0;
        
        for (const block of group) {
            totalX += block.x;
            totalY += block.y;
        }
        
        return {
            x: totalX / group.length,
            y: totalY / group.length
        };
    }
    
    // 计算方块组合受到的整体合力
    calculateGroupMagneticForce(group) {
        const centroid = this.calculateGroupCentroid(group);
        let totalForceX = 0;
        let totalForceY = 0;
        const range = Math.floor(this.magneticStrength / 2) + 2;
        
        // 对组合中的每个方块计算受力，然后求平均
        for (const block of group) {
            let blockForceX = 0;
            let blockForceY = 0;
            
            // 检查周围的其他方块
            for (let gy = Math.max(0, block.y - range); gy < Math.min(this.gridHeight, block.y + range + 1); gy++) {
                for (let gx = Math.max(0, block.x - range); gx < Math.min(this.gridWidth, block.x + range + 1); gx++) {
                    if (gx === block.x && gy === block.y) continue;
                    if (!this.grid[gy][gx].filled || this.grid[gy][gx].magnetic === 'neutral') continue;
                    
                    // 检查这个方块是否属于当前组合（避免内部作用力）
                    const isInSameGroup = group.some(groupBlock => groupBlock.x === gx && groupBlock.y === gy);
                    if (isInSameGroup) continue;
                    
                    const distance = Math.sqrt((gx - block.x) ** 2 + (gy - block.y) ** 2);
                    if (distance === 0 || distance > range) continue;
                    
                    const isAttraction = block.magnetic !== this.grid[gy][gx].magnetic;
                    const force = (this.magneticStrength / 10) * (1 / distance);
                    
                    const directionX = (gx - block.x) / distance;
                    const directionY = (gy - block.y) / distance;
                    
                    if (isAttraction) {
                        blockForceX += directionX * force;
                        blockForceY += directionY * force;
                    } else {
                        blockForceX -= directionX * force;
                        blockForceY -= directionY * force;
                    }
                }
            }
            
            totalForceX += blockForceX;
            totalForceY += blockForceY;
        }
        
        // 计算平均合力
        const avgForceX = totalForceX / group.length;
        const avgForceY = totalForceY / group.length;
        
        const threshold = 0.3;
        return {
            x: Math.abs(avgForceX) > threshold ? Math.sign(avgForceX) : 0,
            y: Math.abs(avgForceY) > threshold ? Math.sign(avgForceY) : 0,
            magnitude: Math.sqrt(avgForceX * avgForceX + avgForceY * avgForceY)
        };
    }
    
    // 检查组合是否可以移动到新位置
    canMoveGroup(group, dx, dy) {
        for (const block of group) {
            const newX = block.x + dx;
            const newY = block.y + dy;
            
            // 检查边界
            if (newX < 0 || newX >= this.gridWidth || newY < 0 || newY >= this.gridHeight) {
                return false;
            }
            
            // 检查目标位置是否被占用（排除组合内的其他方块）
            if (this.grid[newY][newX].filled) {
                const isInSameGroup = group.some(groupBlock => 
                    groupBlock.x === newX && groupBlock.y === newY
                );
                if (!isInSameGroup) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    // 移动整个方块组合
    moveGroup(group, dx, dy) {
        // 首先清空原位置
        const originalBlocks = [];
        for (const block of group) {
            originalBlocks.push({
                x: block.x,
                y: block.y,
                data: { ...this.grid[block.y][block.x] }
            });
            this.grid[block.y][block.x] = { filled: false, color: null, magnetic: 'neutral' };
        }
        
        // 然后在新位置放置方块
        for (let i = 0; i < group.length; i++) {
            const block = group[i];
            const newX = block.x + dx;
            const newY = block.y + dy;
            
            this.grid[newY][newX] = originalBlocks[i].data;
            
            // 创建粒子效果
            this.createMagneticParticles(newX, newY, originalBlocks[i].data.magnetic);
        }
        
        return true;
    }
    
    // 计算单个方块的磁性效果
    calculateMagneticEffectForBlock(x, y) {
        const block = this.grid[y][x];
        if (!block.filled || block.magnetic === 'neutral') {
            return { x: 0, y: 0 };
        }
        
        let totalForceX = 0;
        let totalForceY = 0;
        const range = Math.floor(this.magneticStrength / 2) + 2;
        
        for (let gy = Math.max(0, y - range); gy < Math.min(this.gridHeight, y + range + 1); gy++) {
            for (let gx = Math.max(0, x - range); gx < Math.min(this.gridWidth, x + range + 1); gx++) {
                if (gx === x && gy === y) continue;
                if (!this.grid[gy][gx].filled || this.grid[gy][gx].magnetic === 'neutral') continue;
                
                const distance = Math.sqrt((gx - x) ** 2 + (gy - y) ** 2);
                if (distance === 0 || distance > range) continue;
                
                const isAttraction = block.magnetic !== this.grid[gy][gx].magnetic;
                const force = (this.magneticStrength / 10) * (1 / distance);
                
                const directionX = (gx - x) / distance;
                const directionY = (gy - y) / distance;
                
                if (isAttraction) {
                    totalForceX += directionX * force;
                    totalForceY += directionY * force;
                } else {
                    totalForceX -= directionX * force;
                    totalForceY -= directionY * force;
                }
            }
        }
        
        const threshold = 0.3;
        return {
            x: Math.abs(totalForceX) > threshold ? Math.sign(totalForceX) : 0,
            y: Math.abs(totalForceY) > threshold ? Math.sign(totalForceY) : 0
        };
    }
    
    // 初始化模拟显示
    initializeSimulation() {
        // 为演示目的，创建一些静态的游戏状态
        this.updateGameDisplay();
    }
    
    // 更新游戏显示（替代canvas渲染）
    updateGameDisplay() {
        // 更新分数显示（安全检查）
        const currentScore = document.getElementById('currentScore');
        if (currentScore) currentScore.textContent = this.score.toLocaleString();
        
        const currentLevel = document.getElementById('currentLevel');
        if (currentLevel) currentLevel.textContent = this.level;
        
        const currentLines = document.getElementById('currentLines');
        if (currentLines) currentLines.textContent = this.lines;
        
        // 更新游戏时间
        const minutes = Math.floor(this.gameTime / 60);
        const seconds = this.gameTime % 60;
        const gameTime = document.getElementById('gameTime');
        if (gameTime) {
            gameTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        // 更新磁性指示器
        this.updateMagneticIndicator();
        
        // 更新游戏状态
        const statusElement = document.getElementById('gameStatus');
        if (statusElement) {
            if (this.isPaused) {
                statusElement.textContent = '游戏暂停';
                statusElement.className = 'text-yellow-400 font-bold';
            } else if (this.isPlaying) {
                statusElement.textContent = '游戏进行中';
                statusElement.className = 'text-green-400 font-bold';
            } else {
                statusElement.textContent = '准备开始';
                statusElement.className = 'text-blue-400 font-bold';
            }
        }
    }
    
    // 保存分数
    saveScore() {
        const gameData = {
            score: this.score,
            level: this.level,
            lines: this.lines,
            time: this.gameTime,
            date: new Date().toISOString()
        };
        
        // 保存到本地存储
        const scores = JSON.parse(localStorage.getItem('magneticTetrisScores') || '[]');
        scores.push(gameData);
        scores.sort((a, b) => b.score - a.score);
        scores.splice(10); // 只保留前10名
        localStorage.setItem('magneticTetrisScores', JSON.stringify(scores));
        
        // 更新统计数据
        this.updateStatistics();
    }
    
    // 更新统计数据
    updateStatistics() {
        const stats = JSON.parse(localStorage.getItem('magneticTetrisStats') || '{}');
        stats.totalGames = (stats.totalGames || 0) + 1;
        stats.totalLines = (stats.totalLines || 0) + this.lines;
        stats.totalTime = (stats.totalTime || 0) + this.gameTime;
        stats.totalScore = (stats.totalScore || 0) + this.score;
        localStorage.setItem('magneticTetrisStats', JSON.stringify(stats));
    }
    
    // 显示游戏结束界面
    showGameOverScreen() {
        document.getElementById('finalScore').textContent = this.score.toLocaleString();
        document.getElementById('finalLevel').textContent = this.level;
        document.getElementById('finalLines').textContent = this.lines;
        
        const minutes = Math.floor(this.gameTime / 60);
        const seconds = this.gameTime % 60;
        document.getElementById('finalTime').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // 检查是否是新纪录
        const scores = JSON.parse(localStorage.getItem('magneticTetrisScores') || '[]');
        if (scores.length === 0 || this.score > scores[0].score) {
            document.getElementById('newRecord').classList.remove('hidden');
        }
        
        showSection('gameover');
    }
}

// 全局游戏实例
let game = null;

// 游戏控制函数
function startGame() {
    if (!game) {
        game = new MagneticTetris();
    }
    game.startNewGame();
}

function restartGame() {
    if (game) {
        game.startNewGame();
    }
}

function pauseGame() {
    if (game) {
        game.togglePause();
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化游戏但不开始
    game = new MagneticTetris();
    
    // 加载设置（如果存在）
    if (typeof loadSettings === 'function') {
        loadSettings();
    }
    
    // 加载排行榜（如果存在）
    if (typeof loadLeaderboard === 'function') {
        loadLeaderboard();
    }
});