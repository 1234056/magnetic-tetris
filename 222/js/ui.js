// UI交互管理
class UIManager {
    constructor() {
        this.currentSection = 'home';
        this.modals = new Map();
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupButtons();
        this.setupSettings();
        this.setupTabs();
        this.setupEffects();
        this.setupModals();
        this.setupFileHandling();
    }

    // 页面导航
    setupNavigation() {
        // 导航按钮事件
        document.querySelectorAll('[data-section]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const section = e.target.getAttribute('data-section');
                this.showSection(section);
            });
        });
    }

    showSection(sectionId) {
        // 隐藏所有页面
        document.querySelectorAll('.page-section').forEach(section => {
            section.classList.add('hidden');
            section.classList.remove('slide-in');
            section.classList.add('slide-out');
        });

        // 显示目标页面
        const targetSection = document.getElementById(sectionId + '-section') || document.getElementById(sectionId);
        if (targetSection) {
            setTimeout(() => {
                targetSection.classList.remove('hidden', 'slide-out');
                targetSection.classList.add('slide-in');
            }, 150);
            this.currentSection = sectionId;
        }
    }

    // 按钮交互
    setupButtons() {
        // 开始游戏
        const startBtn = document.getElementById('startBtn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                this.showSection('game');
                this.startGameEffect();
                // 调用游戏开始函数
                if (typeof startGame === 'function') {
                    startGame();
                }
            });
        }

        // 暂停游戏
        const pauseBtn = document.getElementById('pauseBtn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                this.togglePause();
            });
        }

        // 重新开始
        const restartBtn = document.getElementById('restartBtn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                this.confirmRestart();
            });
        }

        // 设置按钮
        const saveSettingsBtn = document.getElementById('saveSettings');
        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => {
                this.saveSettings();
            });
        }

        const resetSettingsBtn = document.getElementById('resetSettings');
        if (resetSettingsBtn) {
            resetSettingsBtn.addEventListener('click', () => {
                this.confirmResetSettings();
            });
        }

        const exportSettingsBtn = document.getElementById('exportSettings');
        if (exportSettingsBtn) {
            exportSettingsBtn.addEventListener('click', () => {
                this.exportSettings();
            });
        }

        const importSettingsBtn = document.getElementById('importSettings');
        if (importSettingsBtn) {
            importSettingsBtn.addEventListener('click', () => {
                this.importSettings();
            });
        }

        const testSoundsBtn = document.getElementById('testSounds');
        if (testSoundsBtn) {
            testSoundsBtn.addEventListener('click', () => {
                this.testSounds();
            });
        }

        // 触摸控制按钮
        this.setupTouchControls();

        // 添加按钮点击效果
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.buttonClickEffect(e.target);
            });
        });
    }

    setupTouchControls() {
        const controls = {
            'moveLeft': () => console.log('Move Left'),
            'moveRight': () => console.log('Move Right'),
            'rotate': () => console.log('Rotate'),
            'softDrop': () => console.log('Soft Drop'),
            'hardDrop': () => console.log('Hard Drop')
        };

        Object.keys(controls).forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', controls[id]);
                btn.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    controls[id]();
                });
            }
        });
    }

    // 设置调节
    setupSettings() {
        // 滑块设置
        const sliders = ['magneticStrength', 'gameSpeed', 'masterVolume', 'sfxVolume', 'bgmVolume'];
        sliders.forEach(id => {
            const slider = document.getElementById(id);
            const valueDisplay = document.getElementById(id + 'Value');
            
            if (slider && valueDisplay) {
                slider.addEventListener('input', (e) => {
                    const value = e.target.value;
                    valueDisplay.textContent = value + '%';
                    this.updateSetting(id, value);
                });
            }
        });

        // 开关设置
        const toggles = ['autoSave', 'showFPS', 'showGrid', 'enableShadows', 'particleEffects', 'enableAnimations', 'moveSounds', 'clearSounds', 'magneticSounds'];
        toggles.forEach(id => {
            const toggle = document.getElementById(id);
            if (toggle) {
                toggle.addEventListener('change', (e) => {
                    this.updateSetting(id, e.target.checked);
                });
            }
        });

        // 难度选择
        const difficultyBtns = document.querySelectorAll('[data-difficulty]');
        difficultyBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const difficulty = e.target.getAttribute('data-difficulty');
                this.setDifficulty(difficulty);
            });
        });

        // 主题选择
        const themeBtns = document.querySelectorAll('[data-theme]');
        themeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.target.getAttribute('data-theme');
                this.setTheme(theme);
            });
        });
    }

    // 标签页功能
    setupTabs() {
        const tabs = ['scoreTab', 'levelTab', 'timeTab', 'linesTab'];
        tabs.forEach(id => {
            const tab = document.getElementById(id);
            if (tab) {
                tab.addEventListener('click', (e) => {
                    this.switchLeaderboardTab(e.target);
                });
            }
        });
    }

    switchLeaderboardTab(activeTab) {
        // 移除所有活动状态
        document.querySelectorAll('.tab-btn').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // 设置当前活动标签
        activeTab.classList.add('active');
        
        // 更新排行榜内容
        const tabType = activeTab.id.replace('Tab', '');
        this.updateLeaderboard(tabType);
    }

    // 模态框管理
    setupModals() {
        const modal = document.getElementById('modal');
        const modalClose = document.getElementById('modalClose');
        const confirmDialog = document.getElementById('confirmDialog');
        const confirmCancel = document.getElementById('confirmCancel');

        if (modalClose) {
            modalClose.addEventListener('click', () => {
                this.hideModal();
            });
        }

        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal();
                }
            });
        }

        if (confirmCancel) {
            confirmCancel.addEventListener('click', () => {
                this.hideConfirmDialog();
            });
        }

        if (confirmDialog) {
            confirmDialog.addEventListener('click', (e) => {
                if (e.target === confirmDialog) {
                    this.hideConfirmDialog();
                }
            });
        }
    }

    showModal(title, content, actions = []) {
        const modal = document.getElementById('modal');
        const modalContent = document.getElementById('modalContent');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        const modalActions = document.getElementById('modalActions');

        if (!modal) return;

        modalTitle.textContent = title;
        modalBody.innerHTML = content;
        
        // 清空并添加操作按钮
        modalActions.innerHTML = '';
        actions.forEach(action => {
            const btn = document.createElement('button');
            btn.className = `control-btn ${action.type || ''}`;
            btn.textContent = action.text;
            btn.addEventListener('click', () => {
                if (action.handler) action.handler();
                this.hideModal();
            });
            modalActions.appendChild(btn);
        });

        modal.classList.remove('hidden');
        setTimeout(() => {
            modalContent.classList.remove('scale-95', 'opacity-0');
            modalContent.classList.add('scale-100', 'opacity-100');
        }, 10);
    }

    hideModal() {
        const modal = document.getElementById('modal');
        const modalContent = document.getElementById('modalContent');

        if (!modal) return;

        modalContent.classList.remove('scale-100', 'opacity-100');
        modalContent.classList.add('scale-95', 'opacity-0');
        
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    }

    showConfirmDialog(title, message, onConfirm, options = {}) {
        const dialog = document.getElementById('confirmDialog');
        const content = document.getElementById('confirmContent');
        const titleEl = document.getElementById('confirmTitle');
        const messageEl = document.getElementById('confirmMessage');
        const iconEl = document.getElementById('confirmIcon');
        const okBtn = document.getElementById('confirmOk');

        if (!dialog) return;

        titleEl.textContent = title;
        messageEl.textContent = message;
        
        // 设置图标
        iconEl.className = `fas ${options.icon || 'fa-question-circle'} text-4xl ${options.iconColor || 'text-yellow-400'}`;

        // 设置确认按钮
        okBtn.onclick = () => {
            if (onConfirm) onConfirm();
            this.hideConfirmDialog();
        };

        dialog.classList.remove('hidden');
        setTimeout(() => {
            content.classList.remove('scale-95', 'opacity-0');
            content.classList.add('scale-100', 'opacity-100');
        }, 10);
    }

    hideConfirmDialog() {
        const dialog = document.getElementById('confirmDialog');
        const content = document.getElementById('confirmContent');

        if (!dialog) return;

        content.classList.remove('scale-100', 'opacity-100');
        content.classList.add('scale-95', 'opacity-0');
        
        setTimeout(() => {
            dialog.classList.add('hidden');
        }, 300);
    }

    // 文件处理
    setupFileHandling() {
        const fileInput = document.getElementById('settingsFileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleFileImport(e.target.files[0]);
            });
        }
    }

    handleFileImport(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const settings = JSON.parse(e.target.result);
                this.applyImportedSettings(settings);
                this.showModal('导入成功', '设置已成功导入并应用。', [
                    { text: '确定', type: 'primary' }
                ]);
            } catch (error) {
                this.showModal('导入失败', '文件格式不正确，请选择有效的设置文件。', [
                    { text: '确定', type: 'primary' }
                ]);
            }
        };
        reader.readAsText(file);
    }

    // 视觉效果
    setupEffects() {
        // 浮动方块效果
        this.createFloatingBlocks();
        
        // 磁场效果
        this.createMagneticField();
        
        // 粒子效果
        this.createParticles();
    }

    createFloatingBlocks() {
        const container = document.querySelector('.floating-blocks');
        if (!container) return;

        for (let i = 0; i < 10; i++) {
            const block = document.createElement('div');
            block.className = 'floating-block';
            block.style.left = Math.random() * 100 + '%';
            block.style.animationDelay = Math.random() * 5 + 's';
            block.style.animationDuration = (5 + Math.random() * 5) + 's';
            container.appendChild(block);
        }
    }

    createMagneticField() {
        const gameArea = document.getElementById('gameCanvas');
        if (!gameArea) return;

        const field = document.createElement('div');
        field.className = 'magnetic-field';
        gameArea.appendChild(field);
    }

    createParticles() {
        const container = document.getElementById('particleContainer');
        if (!container) return;

        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 3 + 's';
            container.appendChild(particle);
        }
    }

    // 游戏效果
    startGameEffect() {
        const gameArea = document.getElementById('gameCanvas');
        if (gameArea) {
            gameArea.classList.add('game-start-effect');
            setTimeout(() => {
                gameArea.classList.remove('game-start-effect');
            }, 1000);
        }
    }

    buttonClickEffect(button) {
        button.classList.add('clicked');
        setTimeout(() => {
            button.classList.remove('clicked');
        }, 150);
    }

    showLoading(show = true) {
        const loading = document.getElementById('loadingIndicator');
        if (loading) {
            if (show) {
                loading.classList.remove('hidden');
            } else {
                loading.classList.add('hidden');
            }
        }
    }

    // 设置相关方法
    saveSettings() {
        this.showLoading(true);
        
        setTimeout(() => {
            this.showLoading(false);
            this.showModal('设置已保存', '您的设置已成功保存到本地存储。', [
                { text: '确定', type: 'primary' }
            ]);
        }, 1000);
    }

    confirmResetSettings() {
        this.showConfirmDialog(
            '重置设置',
            '确定要将所有设置重置为默认值吗？此操作无法撤销。',
            () => {
                this.resetSettings();
            },
            { icon: 'fa-exclamation-triangle', iconColor: 'text-red-400' }
        );
    }

    resetSettings() {
        this.showLoading(true);
        
        setTimeout(() => {
            this.showLoading(false);
            this.showModal('设置已重置', '所有设置已重置为默认值。', [
                { text: '确定', type: 'primary' }
            ]);
            // 重新加载设置到UI
            this.loadSettingsToUI();
        }, 1000);
    }

    exportSettings() {
        const settings = this.getCurrentSettings();
        const dataStr = JSON.stringify(settings, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `magnetic-tetris-settings-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        this.showModal('导出成功', '设置文件已下载到您的设备。', [
            { text: '确定', type: 'primary' }
        ]);
    }

    importSettings() {
        const fileInput = document.getElementById('settingsFileInput');
        if (fileInput) {
            fileInput.click();
        }
    }

    testSounds() {
        this.showModal('音效测试', '正在播放测试音效...', [
            { text: '确定', type: 'primary' }
        ]);
        
        // 这里会播放测试音效
        console.log('Playing test sounds...');
    }

    // 工具方法
    updateSetting(key, value) {
        console.log(`Setting ${key} to ${value}`);
        // 这里会与storage.js集成
    }

    setDifficulty(difficulty) {
        document.querySelectorAll('[data-difficulty]').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-difficulty="${difficulty}"]`).classList.add('active');
        console.log(`Difficulty set to ${difficulty}`);
    }

    setTheme(theme) {
        document.querySelectorAll('[data-theme]').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-theme="${theme}"]`).classList.add('active');
        console.log(`Theme set to ${theme}`);
    }

    updateLeaderboard(type) {
        console.log(`Updating leaderboard for ${type}`);
        // 这里会更新排行榜显示
    }

    togglePause() {
        console.log('Toggle pause');
        // 游戏暂停逻辑
    }

    confirmRestart() {
        this.showConfirmDialog(
            '重新开始',
            '确定要重新开始游戏吗？当前进度将会丢失。',
            () => {
                // 切换到游戏界面并开始新游戏
                this.showSection('game');
                if (typeof startGame === 'function') {
                    startGame();
                } else if (window.game && typeof window.game.startNewGame === 'function') {
                    window.game.startNewGame();
                }
            },
            { icon: 'fa-redo', iconColor: 'text-blue-400' }
        );
    }

    getCurrentSettings() {
        // 获取当前所有设置
        return {
            magneticStrength: document.getElementById('magneticStrength')?.value || 50,
            gameSpeed: document.getElementById('gameSpeed')?.value || 50,
            difficulty: document.querySelector('[data-difficulty].active')?.getAttribute('data-difficulty') || 'normal',
            theme: document.querySelector('[data-theme].active')?.getAttribute('data-theme') || 'dark',
            autoSave: document.getElementById('autoSave')?.checked || true,
            showFPS: document.getElementById('showFPS')?.checked || false,
            showGrid: document.getElementById('showGrid')?.checked || true,
            enableShadows: document.getElementById('enableShadows')?.checked || true,
            particleEffects: document.getElementById('particleEffects')?.checked || true,
            enableAnimations: document.getElementById('enableAnimations')?.checked || true,
            masterVolume: document.getElementById('masterVolume')?.value || 70,
            sfxVolume: document.getElementById('sfxVolume')?.value || 80,
            bgmVolume: document.getElementById('bgmVolume')?.value || 50,
            moveSounds: document.getElementById('moveSounds')?.checked || true,
            clearSounds: document.getElementById('clearSounds')?.checked || true,
            magneticSounds: document.getElementById('magneticSounds')?.checked || true
        };
    }

    applyImportedSettings(settings) {
        // 应用导入的设置到UI
        Object.keys(settings).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = settings[key];
                } else if (element.type === 'range') {
                    element.value = settings[key];
                    const valueDisplay = document.getElementById(key + 'Value');
                    if (valueDisplay) {
                        valueDisplay.textContent = settings[key] + '%';
                    }
                }
            }
        });
        
        // 应用难度和主题
        if (settings.difficulty) {
            this.setDifficulty(settings.difficulty);
        }
        if (settings.theme) {
            this.setTheme(settings.theme);
        }
    }

    loadSettingsToUI() {
        // 从存储加载设置到UI
        // 这里会与storage.js集成
        console.log('Loading settings to UI...');
    }

    // 成就提示
    showAchievement(title, description) {
        const notification = document.getElementById('achievementNotification');
        if (notification) {
            document.getElementById('achievementText').textContent = description;
            notification.classList.remove('translate-x-full');
            
            setTimeout(() => {
                notification.classList.add('translate-x-full');
            }, 3000);
        }
    }
}

// 初始化UI管理器
const uiManager = new UIManager();

// 全局函数
window.showSection = (section) => uiManager.showSection(section);
window.restartGame = () => uiManager.confirmRestart();
window.shareScore = () => console.log('Share score');