/**
 * Fluid free-steering controller (Baper-Rasta-inspired responsiveness):
 * - Hold Left/Right keys OR hold Left/Right touch pads for silky analog swerving!
 * - Direct 1:1 horizontal thumb-drag steering anywhere on the road canvas!
 * - Hold Boost (↑ / W / Shift / "টান!" pad) for exhilarating rickshaw speed surge!
 * - Hold Slow (↓ / S) to ease speed through tight Dhaka traffic gaps!
 * - Single tap Left/Right still gives a crisp nimble nudge!
 */
export class ControlsManager {
  constructor(canvas, settings, handlers) {
    this.canvas = canvas;
    this.settings = settings;
    this.handlers = handlers;

    this.leftBtn = document.getElementById('btn-touch-left');
    this.rightBtn = document.getElementById('btn-touch-right');
    this.bellBtn = document.getElementById('btn-touch-bell');
    this.hornBtn = document.getElementById('btn-touch-horn');
    this.boostBtn = document.getElementById('btn-touch-boost');

    this.keysDown = new Set();
    this.touchLeft = false;
    this.touchRight = false;
    this.touchBoost = false;

    this.dragActive = false;
    this.dragPointerId = null;
    this.dragStartX = 0;
    this.dragStartLane = 1;

    this.bindEvents();
  }

  syncSteerState() {
    const left = this.touchLeft || this.keysDown.has('ArrowLeft') || this.keysDown.has('a') || this.keysDown.has('A');
    const right = this.touchRight || this.keysDown.has('ArrowRight') || this.keysDown.has('d') || this.keysDown.has('D');
    const steer = (right ? 1 : 0) - (left ? 1 : 0);
    if (this.handlers.onSteer) this.handlers.onSteer(steer);

    const boost = this.touchBoost || this.keysDown.has('ArrowUp') || this.keysDown.has('w') || this.keysDown.has('W') || this.keysDown.has('Shift');
    if (this.handlers.onBoost) this.handlers.onBoost(boost);

    const brake = this.keysDown.has('ArrowDown') || this.keysDown.has('s') || this.keysDown.has('S');
    if (this.handlers.onBrake) this.handlers.onBrake(brake);
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
    window.addEventListener('blur', () => {
      this.keysDown.clear();
      this.touchLeft = false;
      this.touchRight = false;
      this.touchBoost = false;
      this.syncSteerState();
    });

    const bindContinuousPad = (btn, onSet, onTap = null) => {
      if (!btn) return;
      let activePid = null;
      const press = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (activePid !== null) return;
        activePid = e.pointerId;
        document.body.classList.remove('using-keyboard');
        this.handlers.onFirstInteract();
        btn.classList.add('pressed');
        try { btn.setPointerCapture(e.pointerId); } catch {}
        onSet(true);
        if (onTap) onTap();
      };
      const release = (e) => {
        if (e && activePid !== null && e.pointerId !== undefined && e.pointerId !== activePid) return;
        activePid = null;
        btn.classList.remove('pressed');
        onSet(false);
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    };

    bindContinuousPad(this.leftBtn, (down) => {
      this.touchLeft = down;
      this.syncSteerState();
    }, () => this.handlers.onLeft());

    bindContinuousPad(this.rightBtn, (down) => {
      this.touchRight = down;
      this.syncSteerState();
    }, () => this.handlers.onRight());

    bindContinuousPad(this.boostBtn, (down) => {
      this.touchBoost = down;
      this.syncSteerState();
    });

    const bindTapBtn = (btn, action) => {
      if (!btn) return;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.handlers.onFirstInteract();
        btn.classList.add('pressed');
        action();
      });
      const release = () => btn.classList.remove('pressed');
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    };

    bindTapBtn(this.bellBtn, () => this.handlers.onBell());
    bindTapBtn(this.hornBtn, () => this.handlers.onHorn && this.handlers.onHorn());

    // Direct silky 1:1 thumb/pointer dragging anywhere on the road canvas!
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.handlers.isPlaying()) return;
      this.handlers.onFirstInteract();
      if (e.pointerType === 'touch') {
        document.body.classList.remove('using-keyboard');
      }
      this.dragActive = true;
      this.dragPointerId = e.pointerId;
      this.dragStartX = e.clientX;
      this.dragStartLane = this.handlers.getLanePos ? this.handlers.getLanePos() : 1;
      try { this.canvas.setPointerCapture(e.pointerId); } catch {}
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragActive || e.pointerId !== this.dragPointerId || !this.handlers.isPlaying()) return;
      const dx = e.clientX - this.dragStartX;
      const rect = this.canvas.getBoundingClientRect();
      const sens = this.settings.settings.sensitivity;
      const dragSpan = (rect.width * (sens === 'high' ? 0.34 : sens === 'low' ? 0.54 : 0.43)) || 180;
      const nextLane = this.dragStartLane + (dx / dragSpan) * 2.2;
      if (this.handlers.onDrag) this.handlers.onDrag(nextLane);
    });

    const endDrag = (e) => {
      if (e.pointerId === this.dragPointerId) {
        this.dragActive = false;
        this.dragPointerId = null;
        if (this.handlers.onDrag) this.handlers.onDrag(null);
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  handleKeyDown(e) {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

    const key = e.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Shift', ' ', 'a', 'A', 'd', 'D', 'w', 'W', 's', 'S', 'Escape', 'b', 'B', 'h', 'H'].includes(key)) {
      this.handlers.onFirstInteract();
    }

    if (key === 'Escape') {
      if (this.handlers.onEscape) this.handlers.onEscape();
      return;
    }

    if (key === ' ' && this.handlers.onSpace) {
      if (this.handlers.isPlayingOrPaused()) {
        e.preventDefault();
        this.handlers.onSpace();
      }
      return;
    }

    if (!this.handlers.isPlaying()) return;

    const wasDown = this.keysDown.has(key);
    this.keysDown.add(key);

    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'A', 'd', 'D', 'w', 'W', 's', 'S'].includes(key)) {
      e.preventDefault();
      document.body.classList.add('using-keyboard');
      if (!wasDown && (key === 'ArrowLeft' || key === 'a' || key === 'A')) this.handlers.onLeft();
      if (!wasDown && (key === 'ArrowRight' || key === 'd' || key === 'D')) this.handlers.onRight();
      this.syncSteerState();
    } else if (key === 'Shift') {
      this.syncSteerState();
    } else if (!wasDown && (key === 'b' || key === 'B')) {
      e.preventDefault();
      this.handlers.onBell();
    } else if (!wasDown && (key === 'h' || key === 'H')) {
      e.preventDefault();
      if (this.handlers.onHorn) this.handlers.onHorn();
    }
  }

  handleKeyUp(e) {
    if (this.keysDown.delete(e.key)) {
      this.syncSteerState();
    }
  }
}
