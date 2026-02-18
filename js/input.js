export class InputHandler {
    constructor() {
        this.keys = {};
        this.setupEventListeners();
    }

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            this.keys[e.code] = false;
        });
    }

    isPressed(key) {
        return !!this.keys[key.toLowerCase()] || !!this.keys[key];
    }

    getMovementInput() {
        let forward = 0;
        let right = 0;

        if (this.isPressed('w') || this.isPressed('arrowup')) {
            forward = 1;
        } else if (this.isPressed('s') || this.isPressed('arrowdown')) {
            forward = -1;
        }

        if (this.isPressed('d') || this.isPressed('arrowright')) {
            right = 1;
        } else if (this.isPressed('a') || this.isPressed('arrowleft')) {
            right = -1;
        }

        return { forward, right };
    }

    getModeInput() {
        if (this.isPressed('1')) return 'standard';
        if (this.isPressed('2')) return 'crab';
        if (this.isPressed('3')) return 'tank';
        if (this.isPressed(' ') || this.isPressed('space')) return 'drift';
        return null;
    }

    getSpeedLevelInput() {
        if (this.isPressed('q')) return 'cycle';
        if (this.isPressed('e')) return 'cycle';
        return null;
    }
}
