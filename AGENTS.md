# AGENTS.md - QuadDrive 变形机甲战车

本文件用于指导 AI 编码助手在本项目中遵循的规范和命令。

## 项目结构

```
opencode_test/
├── index.html          # 游戏主页面
├── css/
│   └── style.css       # 游戏样式
├── js/
│   ├── main.js         # 游戏入口
│   ├── game.js         # 核心游戏逻辑
│   ├── car.js          # 战车物理和渲染
│   └── input.js        # 输入处理
└── assets/             # 资源目录（占位）
```

## 游戏特性

### 四种驾驶模式

1. **标准模式** (按 1 键)
   - 前轮转向，后轮驱动
   - 传统赛车操控方式
   - 适合高速直线和正常弯道

2. **蟹行模式** (按 2 键)
   - 四轮同向 45° 转向
   - 车辆可以斜向平移
   - 适合通过狭窄通道

3. **坦克模式** (按 3 键)
   - 左右轮反向转动
   - 车辆可以原地旋转
   - 适合快速调头

4. **漂移模式** (按空格键)
   - 前后轮反向转向
   - 可以实现超小半径漂移
   - 适合急弯和炫技

### 操作说明

- **WASD** - 移动
- **1** - 切换到标准模式
- **2** - 切换到蟹行模式
- **3** - 切换到坦克模式
- **空格** - 切换到漂移模式

## 命令速查

### 开发命令

```bash
# 启动本地服务器（推荐 Live Server）
# 或使用 Python 简单服务器
python -m http.server 8080

# 或使用 Node.js 的 npx
npx serve .
```

### 直接打开

在浏览器中直接打开 `index.html` 文件即可运行游戏（使用 file:// 协议）。

## 代码风格规范

### JavaScript

- **缩进**: 4 空格
- **引号**: 单引号
- **分号**: 使用
- **命名**:
  - 变量/函数: camelCase
  - 类: PascalCase
  - 常量: UPPER_SNAKE_CASE
- **导入**: 使用 ES6 模块语法
- **导出**: 显式导出需要的类和函数

### 文件组织

- 每个类独立一个文件
- 使用 ES6 模块进行导入导出
- 游戏逻辑、渲染、输入处理分离

## 核心类说明

### Car 类 (car.js)

战车的核心物理和渲染类。

```javascript
const car = new Car(x, y);
car.setMode(DriveMode.STANDARD);
car.setInput(forward, right);
car.update(deltaTime);
car.draw(ctx);
```

### Game 类 (game.js)

游戏主循环和场景管理。

```javascript
const game = new Game();
game.start();
```

### InputHandler 类 (input.js)

键盘输入处理。

```javascript
const input = new InputHandler();
const movement = input.getMovementInput();
const mode = input.getModeInput();
```

## 调试功能

游戏界面包含调试信息面板，显示：
- 当前速度
- 车辆角度
- X/Y 坐标
- 当前驾驶模式（高亮显示）

## 扩展建议

如需添加新功能：

1. **新驾驶模式**: 在 `DriveMode` 枚举中添加，在 `Car.update()` 中实现逻辑
2. **障碍物**: 在 `Game.draw()` 和 `Car.update()` 中添加碰撞检测
3. **粒子效果**: 添加 Particle 类用于轮胎痕迹、烟雾等
4. **音效**: 在输入处理和模式切换时添加音频播放

## 浏览器兼容性

- Chrome 80+
- Firefox 75+
- Safari 13.1+
- Edge 80+

需要支持 ES6 模块和 Canvas API。
