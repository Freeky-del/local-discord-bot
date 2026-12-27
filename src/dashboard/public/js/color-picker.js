(function () {
    const el = window.App.el;

    function hsvToHex(h, s, v) {
        s /= 100; v /= 100;
        const f = (n, k = (n + h / 60) % 6) => v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
        const toHex = x => Math.round(x * 255).toString(16).padStart(2, '0');
        return `#${toHex(f(5))}${toHex(f(3))}${toHex(f(1))}`.toUpperCase();
    }

    function hexToHsv(hex) {
        hex = hex.replace('#', '');
        if (hex.length !== 6) return { h: 235, s: 64, v: 95 };
        const r = parseInt(hex.slice(0, 2), 16) / 255;
        const g = parseInt(hex.slice(2, 4), 16) / 255;
        const b = parseInt(hex.slice(4, 6), 16) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        let h = 0;
        if (d !== 0) {
            if (max === r) h = ((g - b) / d) % 6;
            else if (max === g) h = (b - r) / d + 2;
            else h = (r - g) / d + 4;
            h = Math.round(h * 60);
            if (h < 0) h += 360;
        }
        const s = max === 0 ? 0 : Math.round((d / max) * 100);
        const v = Math.round(max * 100);
        return { h, s, v };
    }

    function initColorPicker(wrapperId, hiddenInput, onChange) {
        const cpWrapper = document.getElementById(wrapperId);
        if (!cpWrapper) return null;

        const cpTrigger = cpWrapper.querySelector('.color-trigger');
        const cpPreview = cpWrapper.querySelector('.color-preview');
        const cpHexLabel = cpWrapper.querySelector('.color-hex-label');
        const cpSvArea = cpWrapper.querySelector('.cp-sv-area');
        const cpSvThumb = cpWrapper.querySelector('.cp-sv-thumb');
        const cpHueSlider = cpWrapper.querySelector('.cp-hue-slider');
        const cpHexInput = cpWrapper.querySelector('.cp-hex-group input');
        const cpPresets = cpWrapper.querySelectorAll('.cp-presets button');

        let cpHue = 235, cpSat = 64, cpVal = 95;
        let isDraggingSv = false;
        let rafPending = false;
        let lastDragEvent = null;

        function updateColorPickerUI(updateInput = true) {
            const hex = hsvToHex(cpHue, cpSat, cpVal);
            cpSvArea.style.background = `hsl(${cpHue}, 100%, 50%)`;
            cpSvThumb.style.left = `${cpSat}%`;
            cpSvThumb.style.top = `${100 - cpVal}%`;
            cpHueSlider.value = cpHue;
            cpPreview.style.background = hex;
            cpHexLabel.textContent = hex;
            if (updateInput) cpHexInput.value = hex;
            if (hiddenInput) hiddenInput.value = hex;
            if (onChange) onChange(hex);
        }

        function setColorFromHex(hex) {
            if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return;
            const hsv = hexToHsv(hex);
            cpHue = hsv.h; cpSat = hsv.s; cpVal = hsv.v;
            updateColorPickerUI(true);
        }

        function pickSv(e) {
            const rect = cpSvArea.getBoundingClientRect();
            const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
            const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
            cpSat = Math.round((x / rect.width) * 100);
            cpVal = Math.round((1 - y / rect.height) * 100);
            updateColorPickerUI(true);
        }

        cpTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.color-picker-wrapper.open').forEach(w => {
                if (w !== cpWrapper) w.classList.remove('open');
            });
            cpWrapper.classList.toggle('open');
        });

        function stopDragging() {
            if (!isDraggingSv) return;
            isDraggingSv = false;
            lastDragEvent = null;
            window.removeEventListener('mousemove', onDragMove);
            window.removeEventListener('mouseup', stopDragging);
            window.removeEventListener('blur', stopDragging);
        }

        function onDragMove(e) {
            if (!isDraggingSv) return;
            lastDragEvent = e;
            if (rafPending) return;
            rafPending = true;
            requestAnimationFrame(() => {
                rafPending = false;
                if (lastDragEvent) pickSv(lastDragEvent);
            });
        }

        cpSvArea.addEventListener('mousedown', (e) => {
            isDraggingSv = true;
            pickSv(e);
            window.addEventListener('mousemove', onDragMove, { passive: true });
            window.addEventListener('mouseup', stopDragging);
            window.addEventListener('blur', stopDragging);
        });

        cpHueSlider.addEventListener('input', () => {
            cpHue = Number(cpHueSlider.value);
            updateColorPickerUI(true);
        });

        cpHexInput.addEventListener('input', () => {
            const val = cpHexInput.value.trim();
            if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                const hsv = hexToHsv(val);
                cpHue = hsv.h; cpSat = hsv.s; cpVal = hsv.v;
                updateColorPickerUI(false);
            }
        });

        cpPresets.forEach(btn => {
            btn.addEventListener('click', () => setColorFromHex(btn.dataset.color));
        });

        document.addEventListener('click', (e) => {
            if (!cpWrapper.contains(e.target)) cpWrapper.classList.remove('open');
        });

        if (hiddenInput && /^#[0-9A-Fa-f]{6}$/.test(hiddenInput.value.trim())) {
            setColorFromHex(hiddenInput.value.trim());
        } else {
            updateColorPickerUI(true);
        }

        return { setColorFromHex };
    }

    const welcomePicker = initColorPicker('welcomeColorPicker', el.welcomeCardColorEl, () => {
        if (window.App.updateDiscordPreview) window.App.updateDiscordPreview();
    });

    window.App.initColorPicker = initColorPicker;
    window.App.setColorFromHex = welcomePicker ? welcomePicker.setColorFromHex : () => {};
})();