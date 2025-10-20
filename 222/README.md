# 磁性俄罗斯方块游戏 🧲🎮

一个创新的俄罗斯方块游戏，融入了磁性物理效果，让经典游戏焕发新的活力！

## 🎯 游戏特色

- **磁性效果**: 方块之间具有磁性吸引和排斥效果
- **形状保持**: 俄罗斯方块在磁性作用下保持完整形状
- **视觉效果**: 精美的磁性粒子效果和连接线
- **响应式设计**: 支持各种屏幕尺寸
- **现代UI**: 简洁美观的用户界面

## 🚀 在线体验

访问 [磁性俄罗斯方块游戏](https://magnetic-tetris.vercel.app) 立即开始游戏！

## 🎮 游戏操作

- **A/D 或 ←/→**: 左右移动方块
- **S 或 ↓**: 加速下落
- **W 或 ↑**: 旋转方块
- **空格键**: 硬降（瞬间落到底部）
- **P**: 暂停/继续游戏

## 🔧 磁性控制

- **磁性强度**: 可调节磁性效果的强弱
- **磁性类型**: 支持吸引和排斥两种模式
- **实时调节**: 游戏过程中可随时调整磁性参数

## 🛠️ 技术栈

- **前端**: HTML5 Canvas + JavaScript (ES6+)
- **物理引擎**: 自定义磁性物理系统
- **样式**: CSS3 + Flexbox
- **部署**: Vercel 静态部署

## 📁 项目结构

```
magnetic-tetris/
├── index.html          # 主页面
├── css/
│   └── styles.css      # 样式文件
├── js/
│   ├── game.js         # 游戏核心逻辑
│   ├── magnetic.js     # 磁性效果系统
│   ├── ui.js           # 用户界面
│   └── storage.js      # 数据存储
├── vercel.json         # Vercel部署配置
├── package.json        # 项目配置
└── README.md           # 项目说明
```

## 🚀 本地开发

1. **克隆项目**
   ```bash
   git clone https://github.com/yourusername/magnetic-tetris.git
   cd magnetic-tetris
   ```

2. **启动本地服务器**
   ```bash
   # 使用Python
   python -m http.server 8001
   
   # 或使用Node.js
   npx serve .
   ```

3. **访问游戏**
   打开浏览器访问 `http://localhost:8001`

## 📦 部署到Vercel

1. **安装Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **登录Vercel**
   ```bash
   vercel login
   ```

3. **部署项目**
   ```bash
   vercel --prod
   ```

## 🎨 游戏截图

![游戏主界面](https://via.placeholder.com/800x600/1a1a1a/ffffff?text=磁性俄罗斯方块游戏)

## 🔮 未来计划

- [ ] 多人对战模式
- [ ] 更多磁性效果类型
- [ ] 音效和背景音乐
- [ ] 移动端触控优化
- [ ] 排行榜系统

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者！

---

**享受磁性俄罗斯方块的乐趣吧！** 🎮✨