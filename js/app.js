class ChaosMixer {
    constructor() {
        this.isFrozen = false;
        this.frozenClickCount = 0;
        this.numbers = Array.from({ length: 101 }, (_, i) => i);
        this.audioBase = "https://raw.githubusercontent.com/bartekl1/windows-ui-assets/main/Sounds/Windows%2010/";

        this.ui = {
            container: document.getElementById('grid-container'),
            display: document.getElementById('volume-display'),
            volumeBar: document.getElementById('volume-bar'),
            volumeKnob: document.getElementById('volume-knob'),
            mainWindow: document.getElementById('main-window'),
            titleSpan: document.getElementById('window-title'),
            clickOverlay: document.getElementById('click-overlay'),
            anrDialog: document.getElementById('anr-dialog')
        };

        this.initAudio();
        this.initEvents();
        this.renderGrid();
    }

    initAudio() {
        this.sounds = {
            success: new Howl({ src: [this.audioBase + "Windows%20Notify.wav"], volume: 1.0 }),
            critical: new Howl({ src: [this.audioBase + "Windows%20Critical%20Stop.wav"], volume: 1.0 }),
            bonk: new Howl({ src: [this.audioBase + "Windows%20Background.wav"], volume: 1.0 })
        };
    }

    initEvents() {
        document.body.addEventListener('click', (e) => {
            const action = e.target.dataset.action;
            if (!action) return;

            switch (action) {
                case 'reload': window.location.reload(); break;
                case 'close-win': window.close(); break;
                case 'close-anr': this.closeAnr(); break;
            }
        });

        this.ui.clickOverlay.addEventListener('click', () => this.handleFrozenClick());
    }

    renderGrid() {
        this.ui.container.innerHTML = '';
        this.shuffleNumbers();

        this.numbers.forEach(num => {
            const btn = document.createElement('button');
            btn.innerText = num;
            const width = Math.floor(Math.random() * 30) + 40;

            btn.className = "tile-btn text-sm w-full h-8";
            btn.style.width = `${width}px`;

            btn.onclick = () => this.handleNumberClick(num);
            this.ui.container.appendChild(btn);
        });
    }

    handleNumberClick(num) {
        if (this.isFrozen) {
            this.handleFrozenClick();
            return;
        }

        if (Math.random() > 0.7) {
            this.triggerFreeze(num);
        } else {
            this.updateSuccess(num);
        }
    }

    updateSuccess(num) {
        this.sounds.success.play();
        this.updateVisuals(num);
        this.triggerShake();
        this.renderGrid();
    }

    updateVisuals(val) {
        this.ui.display.innerText = val + "%";
        this.ui.volumeBar.style.width = val + "%";
        this.ui.volumeKnob.style.left = `calc(${val}% - 4px)`;
    }

    triggerShake() {
        this.ui.mainWindow.classList.add('animate__animated', 'animate__headShake');
        this.ui.mainWindow.addEventListener('animationend', () => {
            this.ui.mainWindow.classList.remove('animate__animated', 'animate__headShake');
        }, { once: true });
    }

    triggerFreeze(targetNum) {
        let delay = Math.random() * 4000 + 3000;
        if (Math.random() > 0.8) delay = 12000;

        this.isFrozen = true;
        this.frozenClickCount = 0;
        this.toggleFreezeVisuals(true);

        setTimeout(() => {
            if (this.isFrozen) this.ui.titleSpan.innerText = "Ses Düzeyi Karıştırıcı (Yanıt Vermiyor)";
        }, 1000);

        setTimeout(() => {
            this.isFrozen = false;
            this.toggleFreezeVisuals(false);
            this.closeAnr();
            this.ui.titleSpan.innerText = "Ses Düzeyi Karıştırıcı";
            this.updateSuccess(targetNum);
        }, delay);
    }

    toggleFreezeVisuals(active) {
        if (active) {
            this.ui.clickOverlay.classList.remove('hidden');
            this.ui.clickOverlay.classList.add('cursor-wait');
            document.body.classList.add('cursor-wait');
            this.ui.mainWindow.classList.add('not-responding');
        } else {
            this.ui.clickOverlay.classList.add('hidden');
            this.ui.clickOverlay.classList.remove('cursor-wait');
            document.body.classList.remove('cursor-wait');
            this.ui.mainWindow.classList.remove('not-responding');
        }
    }

    handleFrozenClick() {
        if (!this.isFrozen) return;
        this.frozenClickCount++;

        if (this.frozenClickCount === 2) {
            this.sounds.critical.play();
            this.ui.anrDialog.classList.remove('hidden');
            document.body.classList.remove('cursor-wait');
            this.ui.clickOverlay.classList.remove('cursor-wait');
            this.ui.clickOverlay.classList.add('cursor-default');
        } else {
            this.sounds.bonk.play();
        }
    }

    closeAnr() {
        this.ui.anrDialog.classList.add('hidden');
        if (this.isFrozen) {
            document.body.classList.add('cursor-wait');
            this.ui.clickOverlay.classList.remove('cursor-default');
            this.ui.clickOverlay.classList.add('cursor-wait');
        }
    }

    shuffleNumbers() {
        for (let i = this.numbers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.numbers[i], this.numbers[j]] = [this.numbers[j], this.numbers[i]];
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ChaosMixer();
});