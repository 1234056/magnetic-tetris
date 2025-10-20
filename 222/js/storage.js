// 本地存储管理器
class StorageManager {
    constructor() {
        this.storageKey = 'magneticTetris';
        this.defaultData = {
            settings: {
                magneticStrength: 50,
                gameSpeed: 50,
                difficulty: 'normal',
                autoSave: true,
                theme: 'dark',
                particleEffects: true,
                animations: true,
                showFPS: false,
                showGrid: true,
                showShadow: true,
                masterVolume: 70,
                sfxVolume: 80,
                bgmVolume: 60,
                soundMove: true,
                soundClear: true,
                soundMagnetic: true
            },
            scores: {
                highScore: 0,
                bestLevel: 1,
                totalLines: 0,
                totalTime: 0,
                gamesPlayed: 0
            },
            statistics: {
                totalScore: 0,
                averageScore: 0,
                bestCombo: 0,
                magneticCombos: 0,
                perfectClears: 0
            },
            achievements: {
                firstGame: false,
                score1000: false,
                score5000: false,
                score10000: false,
                level5: false,
                level10: false,
                combo5: false,
                magneticMaster: false,
                speedDemon: false,
                perfectionist: false
            },
            leaderboard: {
                score: [],
                level: [],
                time: [],
                lines: []
            }
        };
        this.init();
    }

    init() {
        this.loadData();
        this.applySettings();
    }

    // 加载数据
    loadData() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.data = { ...this.defaultData, ...JSON.parse(stored) };
            } else {
                this.data = { ...this.defaultData };
                this.saveData();
            }
        } catch (error) {
            console.error('加载数据失败:', error);
            this.data = { ...this.defaultData };
        }
    }

    // 保存数据
    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
        } catch (error) {
            console.error('保存数据失败:', error);
        }
    }

    // 应用设置
    applySettings() {
        const settings = this.data.settings;
        
        // 更新UI元素
        this.updateSettingsUI(settings);
        
        // 应用主题
        this.applyTheme(settings.theme);
        
        // 应用音量设置
        this.applyVolumeSettings(settings);
    }

    // 更新设置UI
    updateSettingsUI(settings) {
        // 磁性强度
        const magneticSlider = document.getElementById('magneticStrengthSetting');
        const magneticValue = document.getElementById('magneticStrengthValue');
        if (magneticSlider && magneticValue) {
            magneticSlider.value = settings.magneticStrength;
            magneticValue.textContent = settings.magneticStrength;
        }

        // 游戏速度
        const speedSlider = document.getElementById('gameSpeedSetting');
        const speedValue = document.getElementById('gameSpeedValue');
        if (speedSlider && speedValue) {
            speedSlider.value = settings.gameSpeed;
            speedValue.textContent = settings.gameSpeed;
        }

        // 难度选择
        const difficultySelect = document.getElementById('difficultyLevel');
        if (difficultySelect) {
            difficultySelect.value = settings.difficulty;
        }

        // 开关设置
        const toggles = [
            'autoSave', 'particleEffects', 'animations', 
            'showFPS', 'showGrid', 'showShadow',
            'soundMove', 'soundClear', 'soundMagnetic'
        ];
        
        toggles.forEach(toggle => {
            const element = document.getElementById(toggle);
            if (element) {
                element.checked = settings[toggle];
            }
        });

        // 音量滑块
        const volumeSliders = ['masterVolume', 'sfxVolume', 'bgmVolume'];
        volumeSliders.forEach(slider => {
            const element = document.getElementById(slider);
            const valueElement = document.getElementById(slider + 'Value');
            if (element && valueElement) {
                element.value = settings[slider];
                valueElement.textContent = settings[slider];
            }
        });
    }

    // 应用主题
    applyTheme(theme) {
        document.body.className = theme === 'light' ? 'light-theme' : 'dark-theme';
    }

    // 应用音量设置
    applyVolumeSettings(settings) {
        // 这里可以连接到音频系统
        console.log('音量设置已应用:', settings);
    }

    // 更新设置
    updateSetting(key, value) {
        this.data.settings[key] = value;
        this.saveData();
        
        // 立即应用某些设置
        if (key === 'theme') {
            this.applyTheme(value);
        }
    }

    // 保存游戏成绩
    saveScore(scoreData) {
        const { score, level, lines, time } = scoreData;
        
        // 更新最高分
        if (score > this.data.scores.highScore) {
            this.data.scores.highScore = score;
        }
        
        // 更新最高等级
        if (level > this.data.scores.bestLevel) {
            this.data.scores.bestLevel = level;
        }
        
        // 更新统计数据
        this.data.scores.totalLines += lines;
        this.data.scores.totalTime += time;
        this.data.scores.gamesPlayed += 1;
        
        this.data.statistics.totalScore += score;
        this.data.statistics.averageScore = Math.round(
            this.data.statistics.totalScore / this.data.scores.gamesPlayed
        );
        
        // 添加到排行榜
        this.addToLeaderboard('score', { score, level, lines, time, date: new Date().toISOString() });
        this.addToLeaderboard('level', { score, level, lines, time, date: new Date().toISOString() });
        this.addToLeaderboard('time', { score, level, lines, time, date: new Date().toISOString() });
        this.addToLeaderboard('lines', { score, level, lines, time, date: new Date().toISOString() });
        
        // 检查成就
        this.checkAchievements(scoreData);
        
        this.saveData();
    }

    // 添加到排行榜
    addToLeaderboard(type, data) {
        const leaderboard = this.data.leaderboard[type];
        leaderboard.push(data);
        
        // 根据类型排序
        switch (type) {
            case 'score':
                leaderboard.sort((a, b) => b.score - a.score);
                break;
            case 'level':
                leaderboard.sort((a, b) => b.level - a.level);
                break;
            case 'time':
                leaderboard.sort((a, b) => b.time - a.time);
                break;
            case 'lines':
                leaderboard.sort((a, b) => b.lines - a.lines);
                break;
        }
        
        // 保持前10名
        if (leaderboard.length > 10) {
            leaderboard.splice(10);
        }
    }

    // 检查成就
    checkAchievements(scoreData) {
        const { score, level, combo } = scoreData;
        const achievements = this.data.achievements;
        
        // 首次游戏
        if (!achievements.firstGame) {
            achievements.firstGame = true;
            this.showAchievement('首次游戏', '欢迎来到磁性俄罗斯方块！');
        }
        
        // 分数成就
        if (score >= 1000 && !achievements.score1000) {
            achievements.score1000 = true;
            this.showAchievement('千分达成', '获得1000分！');
        }
        
        if (score >= 5000 && !achievements.score5000) {
            achievements.score5000 = true;
            this.showAchievement('五千分达成', '获得5000分！');
        }
        
        if (score >= 10000 && !achievements.score10000) {
            achievements.score10000 = true;
            this.showAchievement('万分达成', '获得10000分！');
        }
        
        // 等级成就
        if (level >= 5 && !achievements.level5) {
            achievements.level5 = true;
            this.showAchievement('等级5', '达到等级5！');
        }
        
        if (level >= 10 && !achievements.level10) {
            achievements.level10 = true;
            this.showAchievement('等级10', '达到等级10！');
        }
        
        // 连击成就
        if (combo >= 5 && !achievements.combo5) {
            achievements.combo5 = true;
            this.showAchievement('连击大师', '达成5连击！');
        }
    }

    // 显示成就通知
    showAchievement(title, description) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-content">
                <i class="fas fa-trophy text-yellow-400 text-2xl mb-2"></i>
                <div class="text-white font-bold">${title}</div>
                <div class="text-gray-300 text-sm">${description}</div>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 165, 0, 0.2));
            border: 2px solid #ffd700;
            border-radius: 12px;
            padding: 16px;
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.5s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        // 动画显示
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // 自动隐藏
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 500);
        }, 3000);
    }

    // 获取排行榜数据
    getLeaderboard(type) {
        return this.data.leaderboard[type] || [];
    }

    // 获取统计数据
    getStatistics() {
        return this.data.statistics;
    }

    // 获取成就数据
    getAchievements() {
        return this.data.achievements;
    }

    // 导出数据
    exportData() {
        const dataStr = JSON.stringify(this.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'magnetic-tetris-data.json';
        link.click();
        
        URL.revokeObjectURL(url);
    }

    // 导入数据
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                this.data = { ...this.defaultData, ...importedData };
                this.saveData();
                this.applySettings();
                alert('数据导入成功！');
            } catch (error) {
                alert('数据导入失败：文件格式错误');
            }
        };
        reader.readAsText(file);
    }

    // 重置数据
    resetData() {
        if (confirm('确定要重置所有数据吗？此操作不可撤销！')) {
            this.data = { ...this.defaultData };
            this.saveData();
            this.applySettings();
            alert('数据已重置！');
        }
    }

    // 清除排行榜
    clearLeaderboard() {
        if (confirm('确定要清除排行榜吗？')) {
            this.data.leaderboard = {
                score: [],
                level: [],
                time: [],
                lines: []
            };
            this.saveData();
            alert('排行榜已清除！');
        }
    }
}

// 初始化存储管理器
document.addEventListener('DOMContentLoaded', () => {
    window.storageManager = new StorageManager();
});

// 全局函数供其他模块调用
function saveGameScore(scoreData) {
    if (window.storageManager) {
        window.storageManager.saveScore(scoreData);
    }
}

function updateGameSetting(key, value) {
    if (window.storageManager) {
        window.storageManager.updateSetting(key, value);
    }
}

function exportGameData() {
    if (window.storageManager) {
        window.storageManager.exportData();
    }
}

function importGameData(file) {
    if (window.storageManager) {
        window.storageManager.importData(file);
    }
}

function resetGameData() {
    if (window.storageManager) {
        window.storageManager.resetData();
    }
}

function clearGameLeaderboard() {
    if (window.storageManager) {
        window.storageManager.clearLeaderboard();
    }
}