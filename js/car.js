export const DriveMode = {
    STANDARD: 'standard',
    CRAB: 'crab',
    TANK: 'tank',
    DRIFT: 'drift'
};

export const SpeedLevel = {
    LOW: { name: '低速', multiplier: 0.6, color: '#4ade80' },
    MEDIUM: { name: '中速', multiplier: 1.0, color: '#fbbf24' },
    HIGH: { name: '高速', multiplier: 1.8, color: '#f87171' }
};

export class Wheel {
    constructor(x, y, isFront) {
        this.x = x;
        this.y = y;
        this.isFront = isFront;
        this.angle = 0;
        this.power = 0;
        this.radius = 12;
    }

    setAngle(angle) {
        this.angle = angle;
    }

    setPower(power) {
        this.power = Math.max(-1, Math.min(1, power));
    }

    update(deltaTime) {
        // 轮子更新逻辑
    }
}

export class Car {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.rotation = 0;
        this.velocity = { x: 0, y: 0 };
        this.speed = 0;
        
        // 基础速度参数
        this.baseMaxSpeed = 400;
        this.baseAcceleration = 600;
        this.baseRotationSpeed = 3.5;
        this.friction = 0.95;
        
        // 当前速度档位
        this.speedLevel = SpeedLevel.MEDIUM;
        
        this.width = 28;   // 更窄，更流线
        this.length = 70;  // 更长，阿斯顿马丁风格
        
        this.mode = DriveMode.STANDARD;
        
        this.wheels = {
            frontLeft: new Wheel(-13, -22, true),
            frontRight: new Wheel(13, -22, true),
            rearLeft: new Wheel(-13, 22, false),
            rearRight: new Wheel(13, 22, false)
        };
        
        this.input = { forward: 0, right: 0 };
    }

    get maxSpeed() {
        return this.baseMaxSpeed * this.speedLevel.multiplier;
    }

    get acceleration() {
        return this.baseAcceleration * this.speedLevel.multiplier;
    }

    get rotationSpeed() {
        return this.baseRotationSpeed * (this.speedLevel === SpeedLevel.HIGH ? 0.8 : 1.0);
    }

    setSpeedLevel(level) {
        this.speedLevel = level;
    }

    cycleSpeedLevel() {
        const levels = [SpeedLevel.LOW, SpeedLevel.MEDIUM, SpeedLevel.HIGH];
        const currentIndex = levels.indexOf(this.speedLevel);
        const nextIndex = (currentIndex + 1) % levels.length;
        this.speedLevel = levels[nextIndex];
    }

    setMode(mode) {
        this.mode = mode;
        this.updateWheelConfiguration();
    }

    updateWheelConfiguration() {
        switch (this.mode) {
            case DriveMode.STANDARD:
                this.wheels.frontLeft.setAngle(0);
                this.wheels.frontRight.setAngle(0);
                this.wheels.rearLeft.setAngle(0);
                this.wheels.rearRight.setAngle(0);
                break;
            case DriveMode.CRAB:
                this.wheels.frontLeft.setAngle(45);
                this.wheels.frontRight.setAngle(45);
                this.wheels.rearLeft.setAngle(45);
                this.wheels.rearRight.setAngle(45);
                break;
            case DriveMode.TANK:
                this.wheels.frontLeft.setAngle(-90);
                this.wheels.frontRight.setAngle(90);
                this.wheels.rearLeft.setAngle(-90);
                this.wheels.rearRight.setAngle(90);
                break;
            case DriveMode.DRIFT:
                this.wheels.frontLeft.setAngle(30);
                this.wheels.frontRight.setAngle(30);
                this.wheels.rearLeft.setAngle(-30);
                this.wheels.rearRight.setAngle(-30);
                break;
        }
    }

    setInput(forward, right) {
        this.input.forward = Math.max(-1, Math.min(1, forward));
        this.input.right = Math.max(-1, Math.min(1, right));
    }

    update(deltaTime) {
        const dt = deltaTime / 1000;
        
        switch (this.mode) {
            case DriveMode.STANDARD:
                this.updateStandard(dt);
                break;
            case DriveMode.CRAB:
                this.updateCrab(dt);
                break;
            case DriveMode.TANK:
                this.updateTank(dt);
                break;
            case DriveMode.DRIFT:
                this.updateDrift(dt);
                break;
        }
        
        this.velocity.x *= this.friction;
        this.velocity.y *= this.friction;
        
        this.x += this.velocity.x * dt;
        this.y += this.velocity.y * dt;
        
        this.speed = Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
        
        this.x = Math.max(30, Math.min(770, this.x));
        this.y = Math.max(30, Math.min(570, this.y));
    }

    updateStandard(dt) {
        // 标准模式：WASD直接控制移动方向，车头始终指向移动方向
        let moveX = 0;
        let moveY = 0;
        
        // 根据输入计算移动向量
        if (this.input.forward !== 0) {
            moveY = -this.input.forward; // W向上（负Y），S向下（正Y）
        }
        
        if (this.input.right !== 0) {
            moveX = this.input.right; // D向右（正X），A向左（负X）
        }
        
        // 如果有移动输入，计算目标角度并移动
        if (moveX !== 0 || moveY !== 0) {
            // 计算目标旋转角度（车头指向移动方向）
            const targetRotation = Math.atan2(moveY, moveX);
            
            // 平滑过渡到目标角度
            let rotationDiff = targetRotation - this.rotation;
            while (rotationDiff > Math.PI) rotationDiff -= Math.PI * 2;
            while (rotationDiff < -Math.PI) rotationDiff += Math.PI * 2;
            
            this.rotation += rotationDiff * 10 * dt; // 快速转向
            
            // 向车头方向加速
            const accelAngle = this.rotation;
            this.velocity.x += Math.cos(accelAngle) * this.acceleration * dt;
            this.velocity.y += Math.sin(accelAngle) * this.acceleration * dt;
        }
    }

    updateCrab(dt) {
        // 蟹行模式：车头始终指向主要移动方向
        
        // 计算移动向量
        let moveX = 0;
        let moveY = 0;
        
        if (this.input.forward !== 0) {
            moveY = this.input.forward;
        }
        
        if (this.input.right !== 0) {
            moveX = this.input.right;
        }
        
        // 如果有移动输入，计算目标角度并让车头指向该方向
        if (moveX !== 0 || moveY !== 0) {
            const targetRotation = Math.atan2(moveY, moveX) + Math.PI / 2;
            
            let rotationDiff = targetRotation - this.rotation;
            while (rotationDiff > Math.PI) rotationDiff -= Math.PI * 2;
            while (rotationDiff < -Math.PI) rotationDiff += Math.PI * 2;
            
            this.rotation += rotationDiff * 8 * dt; // 蟹行模式转向更快
            
            // 向车头方向移动
            const moveAngle = this.rotation + Math.PI / 2;
            const speed = this.acceleration * 0.7;
            this.velocity.x += Math.cos(moveAngle) * speed * dt;
            this.velocity.y += Math.sin(moveAngle) * speed * dt;
        }
    }

    updateTank(dt) {
        // 坦克模式：车头指向移动方向，但可以原地旋转
        
        // 先处理旋转（原地转）
        if (this.input.right !== 0) {
            this.rotation += this.input.right * this.rotationSpeed * 2 * dt;
        }
        
        // 然后根据速度调整车头（如果正在移动）
        if (this.speed > 5 && this.input.forward !== 0) {
            const targetRotation = Math.atan2(this.velocity.y, this.velocity.x) + Math.PI / 2;
            
            let rotationDiff = targetRotation - this.rotation;
            while (rotationDiff > Math.PI) rotationDiff -= Math.PI * 2;
            while (rotationDiff < -Math.PI) rotationDiff += Math.PI * 2;
            
            // 坦克模式车头跟随较慢
            this.rotation += rotationDiff * 2 * dt;
        }
        
        // 向车头方向移动
        if (this.input.forward !== 0) {
            const moveAngle = this.rotation + Math.PI / 2;
            this.velocity.x += Math.cos(moveAngle) * this.input.forward * this.acceleration * dt;
            this.velocity.y += Math.sin(moveAngle) * this.input.forward * this.acceleration * dt;
        }
    }

    updateDrift(dt) {
        // 漂移模式：车头快速跟随移动方向，但有漂移感
        
        // 根据输入加速
        if (this.input.forward !== 0) {
            const moveAngle = this.rotation + Math.PI / 2;
            this.velocity.x += Math.cos(moveAngle) * this.input.forward * this.acceleration * 0.9 * dt;
            this.velocity.y += Math.sin(moveAngle) * this.input.forward * this.acceleration * 0.9 * dt;
        }
        
        // 根据速度方向调整车头（漂移效果：延迟跟随）
        if (this.speed > 10) {
            const targetRotation = Math.atan2(this.velocity.y, this.velocity.x) + Math.PI / 2;
            
            let rotationDiff = targetRotation - this.rotation;
            while (rotationDiff > Math.PI) rotationDiff -= Math.PI * 2;
            while (rotationDiff < -Math.PI) rotationDiff += Math.PI * 2;
            
            // 漂移模式车头跟随较慢，产生漂移感
            const followSpeed = this.input.right !== 0 ? 1.5 : 3;
            this.rotation += rotationDiff * followSpeed * dt;
        }
        
        // 手动转向
        if (this.input.right !== 0 && this.speed > 5) {
            this.rotation += this.input.right * this.rotationSpeed * 0.5 * dt;
        }
        
        this.friction = 0.92;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        this.drawBody(ctx);
        this.drawWheels(ctx);
        this.drawDirectionIndicator(ctx);
        
        ctx.restore();
    }

    drawBody(ctx) {
        // 阿斯顿马丁风格 - 经典GT跑车外观
        
        const bodyColor = '#0d3328';      // 深英国赛车绿
        const highlightColor = '#1a5c45'; // 高光绿
        const shadowColor = '#051a14';    // 阴影
        
        // 保存位置用于阴影
        ctx.save();
        
        // 绘制阴影（车辆投影）
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.ellipse(0, this.length / 2 + 8, this.width * 0.9, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // 主体车身 - 流畅的GT跑车轮廓
        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        
        // 从车头开始（长而低的引擎盖）
        ctx.moveTo(0, -this.length / 2 - 15); // 车头尖端
        
        // 引擎盖右侧曲线
        ctx.quadraticCurveTo(this.width / 2 + 2, -this.length / 2 - 10, this.width / 2, -this.length / 2 + 5);
        
        // A柱到车顶
        ctx.quadraticCurveTo(this.width / 2 - 2, -this.length / 6, this.width / 2 - 3, 0);
        
        // 车顶到C柱（流畅的溜背）
        ctx.quadraticCurveTo(this.width / 2 - 4, this.length / 4, this.width / 2 - 2, this.length / 2);
        
        // 车尾（短而上翘）
        ctx.quadraticCurveTo(this.width / 2, this.length / 2 + 5, 0, this.length / 2 + 8);
        
        // 左侧对称
        ctx.quadraticCurveTo(-this.width / 2, this.length / 2 + 5, -this.width / 2 + 2, this.length / 2);
        ctx.quadraticCurveTo(-this.width / 2 + 4, this.length / 4, -this.width / 2 + 3, 0);
        ctx.quadraticCurveTo(-this.width / 2 + 2, -this.length / 6, -this.width / 2, -this.length / 2 + 5);
        ctx.quadraticCurveTo(-this.width / 2 - 2, -this.length / 2 - 10, 0, -this.length / 2 - 15);
        
        ctx.closePath();
        ctx.fill();
        
        // 车身立体感 - 高光部分（引擎盖和车顶）
        const gradient = ctx.createLinearGradient(-this.width / 3, -this.length / 2, this.width / 3, -this.length / 2);
        gradient.addColorStop(0, 'rgba(45, 107, 82, 0.3)');
        gradient.addColorStop(0.5, 'rgba(45, 107, 82, 0.6)');
        gradient.addColorStop(1, 'rgba(45, 107, 82, 0.3)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-this.width / 4, -this.length / 2 - 5);
        ctx.quadraticCurveTo(0, -this.length / 2 - 8, this.width / 4, -this.length / 2 - 5);
        ctx.lineTo(this.width / 3, 0);
        ctx.quadraticCurveTo(0, -5, -this.width / 3, 0);
        ctx.closePath();
        ctx.fill();
        
        // 驾驶舱/车窗
        ctx.fillStyle = '#080808';
        ctx.beginPath();
        // 挡风玻璃
        ctx.moveTo(-this.width / 3 + 1, -this.length / 5);
        ctx.quadraticCurveTo(0, -this.length / 4, this.width / 3 - 1, -this.length / 5);
        ctx.lineTo(this.width / 3 - 2, this.length / 12);
        ctx.quadraticCurveTo(0, 0, -this.width / 3 + 2, this.length / 12);
        ctx.closePath();
        ctx.fill();
        
        // 车窗高光（玻璃反光）
        ctx.strokeStyle = 'rgba(200, 200, 200, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-this.width / 4, -this.length / 6);
        ctx.quadraticCurveTo(0, -this.length / 5, this.width / 4, -this.length / 6);
        ctx.stroke();
        
        // 阿斯顿马丁标志性大嘴格栅
        ctx.fillStyle = '#111';
        ctx.beginPath();
        // 宽大的梯形格栅
        ctx.moveTo(-10, -this.length / 2 - 5);
        ctx.quadraticCurveTo(0, -this.length / 2 - 12, 10, -this.length / 2 - 5);
        ctx.lineTo(8, -this.length / 2 + 2);
        ctx.quadraticCurveTo(0, -this.length / 2 + 5, -8, -this.length / 2 + 2);
        ctx.closePath();
        ctx.fill();
        
        // 格栅镀铬边框
        ctx.strokeStyle = '#d4af37'; // 金色镀铬
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        // 格栅内部横条
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
            const y = -this.length / 2 - 8 + i * 3;
            ctx.beginPath();
            ctx.moveTo(-7 + i * 0.5, y);
            ctx.quadraticCurveTo(0, y - 0.5, 7 - i * 0.5, y);
            ctx.stroke();
        }
        
        // 前大灯（狭长锐利）
        ctx.fillStyle = '#e8f4f8';
        ctx.beginPath();
        // 左大灯
        ctx.ellipse(-this.width / 2 + 3, -this.length / 2 - 1, 7, 3, -0.2, 0, Math.PI * 2);
        ctx.fill();
        // 右大灯
        ctx.beginPath();
        ctx.ellipse(this.width / 2 - 3, -this.length / 2 - 1, 7, 3, 0.2, 0, Math.PI * 2);
        ctx.fill();
        
        // 大灯内发光效果
        ctx.fillStyle = 'rgba(200, 230, 255, 0.6)';
        ctx.beginPath();
        ctx.ellipse(-this.width / 2 + 3, -this.length / 2 - 1, 5, 2, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(this.width / 2 - 3, -this.length / 2 - 1, 5, 2, 0.2, 0, Math.PI * 2);
        ctx.fill();
        
        // 尾灯（LED灯条样式）
        ctx.fillStyle = '#cc0000';
        // 左尾灯
        ctx.beginPath();
        ctx.moveTo(-this.width / 2 + 1, this.length / 2 + 3);
        ctx.quadraticCurveTo(-this.width / 2 - 3, this.length / 2 + 6, -this.width / 2 - 1, this.length / 2 + 1);
        ctx.closePath();
        ctx.fill();
        // 右尾灯
        ctx.beginPath();
        ctx.moveTo(this.width / 2 - 1, this.length / 2 + 3);
        ctx.quadraticCurveTo(this.width / 2 + 3, this.length / 2 + 6, this.width / 2 + 1, this.length / 2 + 1);
        ctx.closePath();
        ctx.fill();
        
        // 尾灯发光
        ctx.fillStyle = 'rgba(255, 50, 50, 0.8)';
        ctx.beginPath();
        ctx.ellipse(-this.width / 2 + 1, this.length / 2 + 3, 4, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(this.width / 2 - 1, this.length / 2 + 3, 4, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 车身线条（镀铬装饰线）
        ctx.strokeStyle = '#c0c0c0';
        ctx.lineWidth = 1;
        // 腰线
        ctx.beginPath();
        ctx.moveTo(-this.width / 2 + 1, -this.length / 8);
        ctx.quadraticCurveTo(-this.width / 2 + 2, this.length / 4, -this.width / 2 + 1, this.length / 2 - 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(this.width / 2 - 1, -this.length / 8);
        ctx.quadraticCurveTo(this.width / 2 - 2, this.length / 4, this.width / 2 - 1, this.length / 2 - 2);
        ctx.stroke();
        
        // 驾驶模式指示灯（引擎盖上的小灯）
        ctx.fillStyle = this.getModeColor();
        ctx.beginPath();
        ctx.arc(0, -this.length / 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
        // 发光效果
        ctx.fillStyle = this.getModeColor() + '66'; // 添加透明度
        ctx.beginPath();
        ctx.arc(0, -this.length / 3, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    drawWheels(ctx) {
        // 阿斯顿马丁风格轮胎 - 更大更运动
        for (const wheel of Object.values(this.wheels)) {
            ctx.save();
            ctx.translate(wheel.x, wheel.y);
            ctx.rotate((wheel.angle * Math.PI) / 180);
            
            // 轮胎外圈（黑色橡胶）- 更厚
            ctx.fillStyle = '#0d0d0d';
            ctx.beginPath();
            ctx.roundRect(-7, -wheel.radius - 1, 14, (wheel.radius + 1) * 2, 3);
            ctx.fill();
            
            // 轮胎纹理
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(-6, -wheel.radius, 12, wheel.radius * 2);
            
            // 轮毂（运动银色）- 更大
            ctx.fillStyle = '#d0d0d0';
            ctx.beginPath();
            ctx.arc(0, 0, wheel.radius - 3, 0, Math.PI * 2);
            ctx.fill();
            
            // 轮毂内圈（深色）
            ctx.fillStyle = '#404040';
            ctx.beginPath();
            ctx.arc(0, 0, wheel.radius - 5, 0, Math.PI * 2);
            ctx.fill();
            
            // 轮毂辐条（5辐设计）
            ctx.strokeStyle = '#c0c0c0';
            ctx.lineWidth = 2;
            for (let i = 0; i < 5; i++) {
                const angle = (i * Math.PI * 2) / 5;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.cos(angle) * (wheel.radius - 4), Math.sin(angle) * (wheel.radius - 4));
                ctx.stroke();
            }
            
            // 轮毂中心盖
            ctx.fillStyle = '#666';
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
            
            // 转向模式指示（外圈发光）
            if (wheel.angle !== 0) {
                ctx.strokeStyle = this.getModeColor();
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, wheel.radius - 1, 0, Math.PI * 2);
                ctx.stroke();
            }
            
            ctx.restore();
        }
    }

    drawDirectionIndicator(ctx) {
        // 简化的方向指示器
        const indicatorLength = 45;
        
        // 只在移动时显示
        if (this.speed > 10) {
            ctx.strokeStyle = this.getModeColor();
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.globalAlpha = 0.5;
            
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(indicatorLength, 0);
            ctx.stroke();
            
            ctx.setLineDash([]);
            ctx.globalAlpha = 1.0;
            
            // 小箭头
            ctx.fillStyle = this.getModeColor();
            ctx.beginPath();
            ctx.moveTo(indicatorLength, 0);
            ctx.lineTo(indicatorLength - 7, -3);
            ctx.lineTo(indicatorLength - 7, 3);
            ctx.fill();
        }
    }

    getModeColor() {
        switch (this.mode) {
            case DriveMode.STANDARD: return '#00ff88';
            case DriveMode.CRAB: return '#ff6b6b';
            case DriveMode.TANK: return '#ffd93d';
            case DriveMode.DRIFT: return '#a855f7';
            default: return '#667eea';
        }
    }

    getDebugInfo() {
        return {
            speed: Math.round(this.speed),
            angle: Math.round((this.rotation * 180) / Math.PI % 360),
            x: Math.round(this.x),
            y: Math.round(this.y),
            speedLevel: this.speedLevel.name,
            speedColor: this.speedLevel.color
        };
    }
}
