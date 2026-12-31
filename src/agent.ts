import { fadeSound, playAgentTheme } from "./wheel-sound";

export const poster = "The Living Daylights (1987)";
export const posterX = 740;
export const posterY = 193;
export const posterReach = 180;
const turn = 6.32;
const duration = 10.4;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

export class Agent {
  private suit = new Image();
  private posterArt = new Image();
  private started = 0;
  private theme?: HTMLAudioElement;
  private elapsed = 0;

  load() {
    if (this.suit.src) return;
    this.suit.src = "./art/agent.png";
    this.posterArt.src = "./art/agent-poster.png";
  }

  drawPoster(g: CanvasRenderingContext2D, x: number, heroX: number) {
    if (!this.posterArt.naturalWidth) return;
    g.save();
    if (Math.abs(x - heroX) < posterReach) {
      g.shadowColor = "#ffe4a1";
      g.shadowBlur = 18;
    }
    g.drawImage(this.posterArt, Math.round(x) - 18, posterY - 26, 36, 52);
    g.restore();
  }

  get active() {
    return this.started !== 0;
  }

  start() {
    if (this.active) return;
    this.started = performance.now();
    this.elapsed = 0;
    fadeSound(0, 370);
    this.theme = playAgentTheme();
    document.body.classList.add("agent");
  }

  update(now: number) {
    if (!this.active) return;
    const time = (now - this.started) / 1000;
    // Follow the recording when available. A missing or blocked file leaves the clock running.
    const audioTime = this.theme?.currentTime ?? 0;
    this.elapsed = audioTime > 0 && Math.abs(audioTime - time) < 0.45 ? audioTime : time;
    if (time >= duration) {
      this.started = 0;
      this.theme?.pause();
      this.theme = undefined;
      document.body.classList.remove("agent");
      fadeSound(1, 700);
    }
  }

  private sprite(g: CanvasRenderingContext2D, frame: number, height: number) {
    const width = height * 67 / 103;
    g.drawImage(this.suit, frame * 67, 0, 67, 103, -width / 2, -height, width, height);
  }

  draw(g: CanvasRenderingContext2D, portrait: HTMLCanvasElement, x: number, y: number, face: number, W: number) {
    const t = this.elapsed;
    g.save();
    if (t < 2.1 || t > 9.65) {
      g.translate(x, y);
      const spin = ease((t - 0.12) / 1.2);
      const angle = spin * Math.PI * 2;
      const dressed = spin >= 0.25 && t < 9.95;
      const width = Math.cos(angle);
      g.scale(face * width, 1);
      if (dressed) this.sprite(g, spin < 0.75 ? 8 : 0, 102);
      else g.drawImage(portrait, -33, -102, 66, 102);
      g.restore();
      g.save();
      g.fillStyle = "#080913";
      g.globalAlpha = t < 2.1 ? ease((t - 1.55) / 0.55) : 1 - ease((t - 9.65) / 0.75);
      g.fillRect(0, 0, W, 450);
    } else this.barrel(g, W, t);
    g.restore();
  }

  private barrel(g: CanvasRenderingContext2D, W: number, t: number) {
    const radius = Math.min(W * 0.43, 174);
    const center = W / 2;
    const cy = 203;
    const entry = ease((t - 2.1) / 1.25);
    const cx = center - (1 - entry) * (center + radius);
    const size = radius * (0.18 + 0.82 * entry);
    const flash = clamp(1 - Math.abs(t - turn) / 0.12);
    g.fillStyle = "#070811";
    g.fillRect(0, 0, W, 450);
    g.save();
    g.translate(Math.round(cx), cy);
    g.save();
    g.rotate(entry * 0.9);
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4);
      g.beginPath();
      g.moveTo(size, 0);
      g.quadraticCurveTo(size * 1.4, -size * 0.16, size * 2.4, -size * 1.8);
      g.lineTo(size * 3.4, -size * 1.3);
      g.quadraticCurveTo(size * 1.4, size * 0.1, size, size * 0.5);
      g.fillStyle = "#24263a";
      g.fill();
      g.strokeStyle = "#66687a";
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
    g.beginPath();
    g.arc(0, 0, size, 0, Math.PI * 2);
    g.fillStyle = "#fff5db";
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = "#0c0d19";
    g.stroke();
    g.clip();

    const walk = clamp((t - 2.65) / (turn - 2.85));
    const height = radius * 1.46;
    const heroX = Math.round((walk - 1) * radius * 1.25);
    const facing = t >= turn - 0.2;
    const frame = facing ? (t < turn ? 8 : 9) : [1, 2, 3, 4, 5, 6, 7, 4][Math.floor(t * 10) % 8];
    g.translate(heroX, Math.round(height / 2));
    g.fillStyle = "#c6bfae";
    g.fillRect(-height * 0.2, -2, height * 0.45, 5);
    this.sprite(g, frame, height);
    if (flash) {
      g.fillStyle = "#fff";
      g.globalAlpha = flash * 0.8;
      g.fillRect(-radius, -radius * 2, radius * 2, radius * 3);
    }
    g.restore();
    if (t > turn + 0.25) {
      g.fillStyle = "#fff5db";
      g.globalAlpha = ease((t - turn - 0.25) / 0.4) * (1 - ease((t - 9.25) / 0.4));
      g.textAlign = "center";
      g.font = Math.min(19, W / 20) + "px 'IBM Plex Mono', monospace";
      g.fillText("My name is Dasha. Just Dasha.", center, 411, W * 0.9);
    }
  }
}
