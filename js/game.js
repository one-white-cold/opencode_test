import { Car, DriveMode } from './car.js';
import { InputHandler } from './input.js';

export class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.car = new Car(400, 300);
        this.input = new InputHandler();
        
        this.lastTime = 0;
        this.isRunning = false;
        
        this.setupUI();
    }

    setupUI() {
        this.speedDisplay = document.getElementById('speed');
        this.angleDisplay = document.getElementById('angle');
        this.posXDisplay = document.getElementById('posX');
        this.posYDisplay = document.getElementById('posY');
        this.speedLevelDisplay = document.getElementById('speedLevel');
        
        this.modeIndicators = document.querySelectorAll('.mode');
    }

    start() {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.gameLoop();
    }

    gameLoop(currentTime = performance.now()) {
        if (!this.isRunning) return;
        
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.draw();
        this.updateUI();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(deltaTime) {
        const movementInput = this.input.getMovementInput();
        this.car.setInput(movementInput.forward, movementInput.right);
        
        const modeInput = this.input.getModeInput();
        if (modeInput) {
            this.car.setMode(DriveMode[modeInput.toUpperCase()]);
        }
        
        const speedInput = this.input.getSpeedLevelInput();
        if (speedInput === 'cycle') {
            this.car.cycleSpeedLevel();
        }
        
        this.car.update(deltaTime);
    }

    draw() {
        this.drawGround();
        this.drawVegetation();
        this.car.draw(this.ctx);
        this.drawDust();
    }

    drawGround() {
        // 黄土地背景 - 使用渐变模拟泥土质感
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#d4a574');
        gradient.addColorStop(0.5, '#c49464');
        gradient.addColorStop(1, '#b48454');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 添加泥土纹理（噪点效果）
        this.ctx.fillStyle = 'rgba(139, 90, 43, 0.15)';
        for (let i = 0; i < 300; i++) {
            const x = (Math.sin(i * 12.5) * 43758.5453 % 1 + 1) / 2 * this.canvas.width;
            const y = (Math.cos(i * 8.3) * 23421.678 % 1 + 1) / 2 * this.canvas.height;
            const size = 2 + Math.random() * 4;
            this.ctx.fillRect(x, y, size, size);
        }

        // 添加车辙痕迹（轮胎印）
        this.ctx.strokeStyle = 'rgba(101, 67, 33, 0.2)';
        this.ctx.lineWidth = 8;
        for (let i = 0; i < 5; i++) {
            const y = 100 + i * 120;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }

        // 边界标记（石头围栏）
        this.drawStoneBoundaries();
    }

    drawStoneBoundaries() {
        // 绘制石头围栏
        this.ctx.fillStyle = '#808080';
        const stoneSize = 15;
        
        // 上边界
        for (let x = 0; x < this.canvas.width; x += stoneSize * 2) {
            const offset = (x / (stoneSize * 2)) % 2 === 0 ? 0 : 5;
            this.drawStone(x, offset, stoneSize);
        }
        
        // 下边界
        for (let x = 0; x < this.canvas.width; x += stoneSize * 2) {
            const offset = (x / (stoneSize * 2)) % 2 === 0 ? 0 : 5;
            this.drawStone(x, this.canvas.height - stoneSize - offset, stoneSize);
        }
        
        // 左边界
        for (let y = stoneSize * 2; y < this.canvas.height - stoneSize * 2; y += stoneSize * 2) {
            const offset = (y / (stoneSize * 2)) % 2 === 0 ? 0 : 5;
            this.drawStone(offset, y, stoneSize);
        }
        
        // 右边界
        for (let y = stoneSize * 2; y < this.canvas.height - stoneSize * 2; y += stoneSize * 2) {
            const offset = (y / (stoneSize * 2)) % 2 === 0 ? 0 : 5;
            this.drawStone(this.canvas.width - stoneSize - offset, y, stoneSize);
        }
    }

    drawStone(x, y, size) {
        this.ctx.fillStyle = '#696969';
        this.ctx.fillRect(x, y, size, size);
        this.ctx.fillStyle = '#808080';
        this.ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
    }

    drawVegetation() {
        // 随机草丛
        for (let i = 0; i < 20; i++) {
            const x = 50 + (Math.sin(i * 7.3) * 43758.5453 % 1 + 1) / 2 * 700;
            const y = 50 + (Math.cos(i * 11.7) * 23421.678 % 1 + 1) / 2 * 500;
            this.drawGrass(x, y);
        }

        // 随机灌木
        for (let i = 0; i < 8; i++) {
            const x = 80 + (Math.sin(i * 15.2) * 43758.5453 % 1 + 1) / 2 * 640;
            const y = 80 + (Math.cos(i * 9.8) * 23421.678 % 1 + 1) / 2 * 440;
            this.drawBush(x, y);
        }

        // 偶尔的小石头
        for (let i = 0; i < 12; i++) {
            const x = 60 + (Math.sin(i * 5.6) * 43758.5453 % 1 + 1) / 2 * 680;
            const y = 60 + (Math.cos(i * 13.4) * 23421.678 % 1 + 1) / 2 * 480;
            this.drawSmallStone(x, y);
        }
    }

    drawGrass(x, y) {
        this.ctx.strokeStyle = '#228b22';
        this.ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
            const length = 8 + Math.random() * 6;
            this.ctx.beginPath();
            this.ctx.moveTo(x, y);
            this.ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
            this.ctx.stroke();
        }
    }

    drawBush(x, y) {
        this.ctx.fillStyle = '#2d5016';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 15, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#3d6b1e';
        this.ctx.beginPath();
        this.ctx.arc(x - 5, y - 5, 10, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(x + 8, y - 3, 8, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawSmallStone(x, y) {
        this.ctx.fillStyle = '#9c9c9c';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 4 + Math.random() * 3, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawDust() {
        // 根据车速绘制尘土效果
        if (this.car.speed > 50) {
            const dustCount = Math.floor(this.car.speed / 50);
            this.ctx.fillStyle = 'rgba(194, 178, 128, 0.4)';
            
            for (let i = 0; i < dustCount; i++) {
                const dustX = this.car.x - Math.cos(this.car.rotation) * 30 + (Math.random() - 0.5) * 20;
                const dustY = this.car.y - Math.sin(this.car.rotation) * 30 + (Math.random() - 0.5) * 20;
                const size = 5 + Math.random() * 10;
                
                this.ctx.beginPath();
                this.ctx.arc(dustX, dustY, size, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }

    updateUI() {
        const debugInfo = this.car.getDebugInfo();
        
        this.speedDisplay.textContent = debugInfo.speed;
        this.angleDisplay.textContent = debugInfo.angle;
        this.posXDisplay.textContent = debugInfo.x;
        this.posYDisplay.textContent = debugInfo.y;
        
        this.speedLevelDisplay.textContent = debugInfo.speedLevel;
        this.speedLevelDisplay.style.color = debugInfo.speedColor;
        
        this.modeIndicators.forEach(indicator => {
            indicator.classList.remove('active');
            if (indicator.dataset.mode === this.car.mode) {
                indicator.classList.add('active');
            }
        });
    }

    stop() {
        this.isRunning = false;
    }
}
