// 磁性物理引擎 - 处理N极S极方块的磁性机制
class MagneticEngine {
    constructor(game) {
        this.game = game;
        this.magneticStrength = 7; // 磁性强度 (1-10)
        this.attractionRange = 3; // 吸引范围
        this.repulsionRange = 2; // 排斥范围
    }
    
    // 设置磁性强度
    setMagneticStrength(strength) {
        this.magneticStrength = Math.max(1, Math.min(10, strength));
        this.attractionRange = Math.floor(this.magneticStrength / 2) + 2;
        this.repulsionRange = Math.floor(this.magneticStrength / 3) + 1;
    }
    
    // 计算磁性效果
    calculateMagneticEffect(piece, targetX, targetY) {
        if (!piece || piece.magnetic === 'neutral') {
            return { x: 0, y: 0 };
        }
        
        let totalForceX = 0;
        let totalForceY = 0;
        
        // 遍历方块的每个单元格
        for (let py = 0; py < piece.matrix.length; py++) {
            for (let px = 0; px < piece.matrix[py].length; px++) {
                if (piece.matrix[py][px]) {
                    const blockX = targetX + px;
                    const blockY = targetY + py;
                    
                    // 计算与网格中其他方块的磁性作用
                    const force = this.calculateBlockForces(piece.magnetic, blockX, blockY);
                    totalForceX += force.x;
                    totalForceY += force.y;
                }
            }
        }
        
        // 限制力的大小
        const maxForce = 2;
        totalForceX = Math.max(-maxForce, Math.min(maxForce, totalForceX));
        totalForceY = Math.max(-maxForce, Math.min(maxForce, totalForceY));
        
        return {
            x: Math.round(totalForceX),
            y: Math.round(totalForceY)
        };
    }
    
    // 计算单个方块单元格受到的磁性力
    calculateBlockForces(magnetic, blockX, blockY) {
        let forceX = 0;
        let forceY = 0;
        
        // 检查周围的方块
        for (let y = Math.max(0, blockY - this.attractionRange); 
             y < Math.min(this.game.gridHeight, blockY + this.attractionRange + 1); y++) {
            for (let x = Math.max(0, blockX - this.attractionRange); 
                 x < Math.min(this.game.gridWidth, blockX + this.attractionRange + 1); x++) {
                
                if (x === blockX && y === blockY) continue;
                if (!this.game.grid[y][x].filled) continue;
                
                const otherMagnetic = this.game.grid[y][x].magnetic;
                if (otherMagnetic === 'neutral') continue;
                
                const distance = Math.sqrt((x - blockX) ** 2 + (y - blockY) ** 2);
                if (distance === 0) continue;
                
                // 计算磁性作用力
                const force = this.calculateMagneticForce(magnetic, otherMagnetic, distance);
                
                if (force !== 0) {
                    // 计算力的方向
                    const directionX = (x - blockX) / distance;
                    const directionY = (y - blockY) / distance;
                    
                    forceX += force * directionX;
                    forceY += force * directionY;
                }
            }
        }
        
        return { x: forceX, y: forceY };
    }
    
    // 计算两个磁性方块之间的作用力
    calculateMagneticForce(magnetic1, magnetic2, distance) {
        if (magnetic1 === 'neutral' || magnetic2 === 'neutral') {
            return 0;
        }
        
        // 力的强度与距离成反比
        const baseForce = this.magneticStrength / 10;
        const distanceForce = baseForce / (distance * distance);
        
        if (magnetic1 === magnetic2) {
            // 同极相斥
            if (distance <= this.repulsionRange) {
                return -distanceForce * 2; // 负值表示排斥
            }
        } else {
            // 异极相吸
            if (distance <= this.attractionRange) {
                return distanceForce; // 正值表示吸引
            }
        }
        
        return 0;
    }
    
    // 检查磁性排斥是否阻止方块放置
    checkMagneticRepulsion(piece, targetX, targetY) {
        if (!piece || piece.magnetic === 'neutral') {
            return false;
        }
        
        for (let py = 0; py < piece.matrix.length; py++) {
            for (let px = 0; px < piece.matrix[py].length; px++) {
                if (piece.matrix[py][px]) {
                    const blockX = targetX + px;
                    const blockY = targetY + py;
                    
                    if (this.hasStrongRepulsion(piece.magnetic, blockX, blockY)) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    // 检查是否有强烈的磁性排斥
    hasStrongRepulsion(magnetic, blockX, blockY) {
        // 检查紧邻的方块
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1], // 上下左右
            [-1, -1], [-1, 1], [1, -1], [1, 1] // 对角线
        ];
        
        for (const [dx, dy] of directions) {
            const x = blockX + dx;
            const y = blockY + dy;
            
            if (x >= 0 && x < this.game.gridWidth && y >= 0 && y < this.game.gridHeight) {
                if (this.game.grid[y][x].filled && this.game.grid[y][x].magnetic === magnetic) {
                    // 同极方块紧邻，产生强烈排斥
                    return true;
                }
            }
        }
        
        return false;
    }
    
    // 应用磁性重排 - 保持俄罗斯方块形状的整体移动
    applyMagneticRearrangement() {
        const maxIterations = 3;
        
        for (let iteration = 0; iteration < maxIterations; iteration++) {
            // 1. 识别所有连通的方块组合
            const blockGroups = this.findConnectedBlockGroups();
            
            if (blockGroups.length === 0) break;
            
            // 2. 按重心Y坐标排序，优先处理下方的组合
            blockGroups.sort((a, b) => {
                const centroidA = this.calculateGroupCentroid(a);
                const centroidB = this.calculateGroupCentroid(b);
                return centroidB.y - centroidA.y;
            });
            
            let groupMoved = false;
            
            // 3. 对每个组合计算净磁力并尝试移动
            for (const group of blockGroups) {
                const netForce = this.calculateGroupNetMagneticForce(group);
                
                // 优先垂直移动，再考虑水平移动
                let moved = false;
                
                // 垂直移动
                if (Math.abs(netForce.y) > 0.5) {
                    const dy = netForce.y > 0 ? 1 : -1;
                    if (this.canMoveGroupSafely(group, 0, dy)) {
                        this.moveGroupBlocks(group, 0, dy);
                        moved = true;
                        groupMoved = true;
                    }
                }
                
                // 水平移动（如果没有垂直移动）
                if (!moved && Math.abs(netForce.x) > 0.5) {
                    const dx = netForce.x > 0 ? 1 : -1;
                    if (this.canMoveGroupSafely(group, dx, 0)) {
                        this.moveGroupBlocks(group, dx, 0);
                        groupMoved = true;
                    }
                }
            }
            
            // 如果没有任何组合移动，停止迭代
            if (!groupMoved) break;
        }
    }
    
    // 计算方块的最优位置
    calculateOptimalPosition(x, y) {
        const block = this.game.grid[y][x];
        if (!block.filled || block.magnetic === 'neutral') {
            return { x, y };
        }
        
        let bestX = x;
        let bestY = y;
        let minEnergy = this.calculatePositionEnergy(x, y, block.magnetic);
        
        // 检查周围的位置
        const searchRange = 2;
        for (let dy = -searchRange; dy <= searchRange; dy++) {
            for (let dx = -searchRange; dx <= searchRange; dx++) {
                if (dx === 0 && dy === 0) continue;
                
                const newX = x + dx;
                const newY = y + dy;
                
                if (this.isValidPosition(newX, newY) && !this.game.grid[newY][newX].filled) {
                    const energy = this.calculatePositionEnergy(newX, newY, block.magnetic);
                    
                    if (energy < minEnergy) {
                        minEnergy = energy;
                        bestX = newX;
                        bestY = newY;
                    }
                }
            }
        }
        
        return { x: bestX, y: bestY };
    }
    
    // 计算位置的磁性能量
    calculatePositionEnergy(x, y, magnetic) {
        let energy = 0;
        
        for (let gy = 0; gy < this.game.gridHeight; gy++) {
            for (let gx = 0; gx < this.game.gridWidth; gx++) {
                if (gx === x && gy === y) continue;
                if (!this.game.grid[gy][gx].filled) continue;
                
                const otherMagnetic = this.game.grid[gy][gx].magnetic;
                if (otherMagnetic === 'neutral') continue;
                
                const distance = Math.sqrt((gx - x) ** 2 + (gy - y) ** 2);
                if (distance === 0) continue;
                
                if (magnetic === otherMagnetic) {
                    // 同极相斥 - 距离越近能量越高
                    energy += 1 / distance;
                } else {
                    // 异极相吸 - 距离越远能量越高
                    energy += distance / 10;
                }
            }
        }
        
        return energy;
    }
    
    // 检查位置是否有效
    isValidPosition(x, y) {
        return x >= 0 && x < this.game.gridWidth && y >= 0 && y < this.game.gridHeight;
    }
    
    // 检查是否可以移动到指定位置
    canMoveTo(fromX, fromY, toX, toY) {
        if (!this.isValidPosition(toX, toY)) return false;
        if (this.game.grid[toY][toX].filled) return false;
        
        // 检查移动路径是否被阻挡
        const dx = Math.sign(toX - fromX);
        const dy = Math.sign(toY - fromY);
        
        let currentX = fromX + dx;
        let currentY = fromY + dy;
        
        while (currentX !== toX || currentY !== toY) {
            if (this.game.grid[currentY][currentX].filled) {
                return false;
            }
            
            if (currentX !== toX) currentX += dx;
            if (currentY !== toY) currentY += dy;
        }
        
        return true;
    }
    
    // 移动方块
    moveBlock(fromX, fromY, toX, toY) {
        const block = this.game.grid[fromY][fromX];
        this.game.grid[toY][toX] = { ...block };
        this.game.grid[fromY][fromX] = {
            filled: false,
            color: null,
            magnetic: 'neutral'
        };
    }
    
    // 识别所有连通的方块组合
    findConnectedBlockGroups() {
        const visited = new Set();
        const groups = [];
        
        for (let y = 0; y < this.game.gridHeight; y++) {
            for (let x = 0; x < this.game.gridWidth; x++) {
                const key = `${x},${y}`;
                if (!visited.has(key) && this.game.grid[y][x].filled && this.game.grid[y][x].magnetic !== 'neutral') {
                    const group = this.exploreConnectedGroup(x, y, visited);
                    if (group.length > 0) {
                        groups.push(group);
                    }
                }
            }
        }
        
        return groups;
    }
    
    // 深度优先搜索连通的方块组合
    exploreConnectedGroup(startX, startY, visited) {
        const group = [];
        const stack = [{x: startX, y: startY}];
        
        while (stack.length > 0) {
            const {x, y} = stack.pop();
            const key = `${x},${y}`;
            
            if (visited.has(key)) continue;
            if (x < 0 || x >= this.game.gridWidth || y < 0 || y >= this.game.gridHeight) continue;
            if (!this.game.grid[y][x].filled || this.game.grid[y][x].magnetic === 'neutral') continue;
            
            visited.add(key);
            group.push({x, y, magnetic: this.game.grid[y][x].magnetic});
            
            // 检查四个方向的相邻方块
            const directions = [
                {x: x-1, y: y}, {x: x+1, y: y},
                {x: x, y: y-1}, {x: x, y: y+1}
            ];
            
            for (const dir of directions) {
                const dirKey = `${dir.x},${dir.y}`;
                if (!visited.has(dirKey) && 
                    dir.x >= 0 && dir.x < this.game.gridWidth && 
                    dir.y >= 0 && dir.y < this.game.gridHeight &&
                    this.game.grid[dir.y][dir.x].filled &&
                    this.game.grid[dir.y][dir.x].magnetic !== 'neutral') {
                    stack.push(dir);
                }
            }
        }
        
        return group;
    }
    
    // 计算组合的重心
    calculateGroupCentroid(group) {
        if (group.length === 0) return {x: 0, y: 0};
        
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
    
    // 计算组合受到的净磁力
    calculateGroupNetMagneticForce(group) {
        let totalForceX = 0;
        let totalForceY = 0;
        
        for (const block of group) {
            const force = this.calculateBlockExternalForces(block.x, block.y, block.magnetic, group);
            totalForceX += force.x;
            totalForceY += force.y;
        }
        
        // 归一化力的大小
        const magnitude = Math.sqrt(totalForceX * totalForceX + totalForceY * totalForceY);
        if (magnitude > 0) {
            const maxForce = 2;
            if (magnitude > maxForce) {
                totalForceX = (totalForceX / magnitude) * maxForce;
                totalForceY = (totalForceY / magnitude) * maxForce;
            }
        }
        
        return {x: totalForceX, y: totalForceY};
    }
    
    // 计算方块受到的外部磁力（排除组合内部的作用力）
    calculateBlockExternalForces(blockX, blockY, magnetic, group) {
        let forceX = 0;
        let forceY = 0;
        
        // 创建组合内方块位置的集合，用于快速查找
        const groupPositions = new Set();
        for (const block of group) {
            groupPositions.add(`${block.x},${block.y}`);
        }
        
        // 检查周围的方块
        for (let y = Math.max(0, blockY - this.attractionRange); 
             y < Math.min(this.game.gridHeight, blockY + this.attractionRange + 1); y++) {
            for (let x = Math.max(0, blockX - this.attractionRange); 
                 x < Math.min(this.game.gridWidth, blockX + this.attractionRange + 1); x++) {
                
                if (x === blockX && y === blockY) continue;
                if (!this.game.grid[y][x].filled) continue;
                
                // 跳过组合内部的方块
                if (groupPositions.has(`${x},${y}`)) continue;
                
                const otherMagnetic = this.game.grid[y][x].magnetic;
                if (otherMagnetic === 'neutral') continue;
                
                const distance = Math.sqrt((x - blockX) ** 2 + (y - blockY) ** 2);
                if (distance === 0) continue;
                
                // 计算磁性作用力
                const force = this.calculateMagneticForce(magnetic, otherMagnetic, distance);
                
                if (force !== 0) {
                    // 计算力的方向
                    const directionX = (x - blockX) / distance;
                    const directionY = (y - blockY) / distance;
                    
                    forceX += force * directionX;
                    forceY += force * directionY;
                }
            }
        }
        
        return { x: forceX, y: forceY };
    }
    
    // 检查组合是否可以安全移动
    canMoveGroupSafely(group, dx, dy) {
        for (const block of group) {
            const newX = block.x + dx;
            const newY = block.y + dy;
            
            // 检查边界
            if (newX < 0 || newX >= this.game.gridWidth || newY < 0 || newY >= this.game.gridHeight) {
                return false;
            }
            
            // 检查目标位置是否被其他方块占用（排除组合内的方块）
            if (this.game.grid[newY][newX].filled) {
                // 检查这个位置是否是组合内的另一个方块
                let isInGroup = false;
                for (const otherBlock of group) {
                    if (otherBlock.x === newX && otherBlock.y === newY) {
                        isInGroup = true;
                        break;
                    }
                }
                if (!isInGroup) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    // 移动整个组合
    moveGroupBlocks(group, dx, dy) {
        // 先清空原位置
        for (const block of group) {
            this.game.grid[block.y][block.x] = {
                filled: false,
                color: null,
                magnetic: 'neutral'
            };
        }
        
        // 再在新位置放置方块
        for (const block of group) {
            const newX = block.x + dx;
            const newY = block.y + dy;
            this.game.grid[newY][newX] = {
                filled: true,
                color: this.game.getMagneticColor(block.magnetic),
                magnetic: block.magnetic
            };
            
            // 更新组合中的坐标
            block.x = newX;
            block.y = newY;
        }
    }
    
    // 获取磁性状态描述
    getMagneticStatusDescription(piece) {
        if (!piece || piece.magnetic === 'neutral') {
            return {
                type: '普通方块',
                description: '不受磁性影响',
                color: '#9E9E9E'
            };
        }
        
        const effect = this.calculateMagneticEffect(piece, piece.x, piece.y);
        let description = '';
        
        if (effect.x !== 0 || effect.y !== 0) {
            const directions = [];
            if (effect.x > 0) directions.push('右');
            if (effect.x < 0) directions.push('左');
            if (effect.y > 0) directions.push('下');
            if (effect.y < 0) directions.push('上');
            description = `受磁性影响向${directions.join('')}`;
        } else {
            description = '磁性平衡状态';
        }
        
        return {
            type: piece.magnetic === 'north' ? 'N极方块' : 'S极方块',
            description: description,
            color: piece.magnetic === 'north' ? '#64B5F6' : '#EF5350'
        };
    }
    
    // 检查是否有悬浮方块（同极相斥导致的）
    checkFloatingBlocks() {
        const floatingBlocks = [];
        
        for (let y = this.game.gridHeight - 2; y >= 0; y--) {
            for (let x = 0; x < this.game.gridWidth; x++) {
                if (this.game.grid[y][x].filled) {
                    // 检查下方是否有空间但被磁性排斥阻止下落
                    if (!this.game.grid[y + 1][x].filled) {
                        const magnetic = this.game.grid[y][x].magnetic;
                        if (magnetic !== 'neutral' && this.hasStrongRepulsion(magnetic, x, y + 1)) {
                            floatingBlocks.push({ x, y, magnetic });
                        }
                    }
                }
            }
        }
        
        return floatingBlocks;
    }
    
    // 模拟磁性粒子效果
    createMagneticParticles(x, y, magnetic) {
        const particles = [];
        const particleCount = 5;
        
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: x * this.game.blockSize + Math.random() * this.game.blockSize,
                y: y * this.game.blockSize + Math.random() * this.game.blockSize,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 1.0,
                magnetic: magnetic,
                size: Math.random() * 3 + 1
            });
        }
        
        return particles;
    }
    
    // 更新磁性粒子
    updateMagneticParticles(particles) {
        for (let i = particles.length - 1; i >= 0; i--) {
            const particle = particles[i];
            
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.02;
            particle.size *= 0.98;
            
            if (particle.life <= 0 || particle.size <= 0.1) {
                particles.splice(i, 1);
            }
        }
    }
    
    // 绘制磁性粒子
    drawMagneticParticles(ctx, particles) {
        particles.forEach(particle => {
            ctx.save();
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.magnetic === 'north' ? '#64B5F6' : '#EF5350';
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }
}

// 将磁性引擎集成到主游戏类中
MagneticTetris.prototype.calculateMagneticEffect = function(piece, targetX, targetY) {
    if (!this.magneticEngine) {
        this.magneticEngine = new MagneticEngine(this);
    }
    return this.magneticEngine.calculateMagneticEffect(piece, targetX, targetY);
};

MagneticTetris.prototype.applyMagneticRearrangement = function() {
    if (!this.magneticEngine) {
        this.magneticEngine = new MagneticEngine(this);
    }    this.magneticEngine.applyMagneticRearrangement();

};

MagneticTetris.prototype.checkMagneticRepulsion = function(piece, targetX, targetY) {
    if (!this.magneticEngine) {
        this.magneticEngine = new MagneticEngine(this);
    }
    return this.magneticEngine.checkMagneticRepulsion(piece, targetX, targetY);
};

MagneticTetris.prototype.setMagneticStrength = function(strength) {
    if (!this.magneticEngine) {
        this.magneticEngine = new MagneticEngine(this);
    }
    this.magneticEngine.setMagneticStrength(strength);
    this.magneticStrength = strength;
};

// 增强碰撞检测以包含磁性排斥
const originalCheckCollision = MagneticTetris.prototype.checkCollision;
MagneticTetris.prototype.checkCollision = function(piece, dx, dy) {
    // 首先进行常规碰撞检测
    const hasCollision = originalCheckCollision.call(this, piece, dx, dy);
    if (hasCollision) return true;
    
    // 然后检查磁性排斥
    const newX = piece.x + dx;
    const newY = piece.y + dy;
    return this.checkMagneticRepulsion(piece, newX, newY);
};