import { Game } from './game.js';

document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    game.start();
    
    console.log('QuadDrive 游戏已启动!');
    console.log('操作说明:');
    console.log('- WASD: 移动');
    console.log('- 1: 标准模式');
    console.log('- 2: 蟹行模式');
    console.log('- 3: 坦克模式');
    console.log('- 空格: 漂移模式');
});
