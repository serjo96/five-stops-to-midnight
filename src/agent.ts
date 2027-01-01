import { fadeSound, playAgentTheme } from "./wheel-sound";

export const poster = "The Living Daylights (1987)";
export const posterX = 740;
export const posterY = 193;
export const posterReach = 180;
const turn = 5.85;
const turnFrames = 14;
const turnDuration = 0.72;
const fire = 7.24;
const duration = 13.4;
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
    this.elapsed =
      audioTime > 0 && Math.abs(audioTime - time) < 0.45 ? audioTime : time;
    if (time >= duration) {
      this.started = 0;
      this.theme?.pause();
      this.theme = undefined;
      document.body.classList.remove("agent");
      fadeSound(1, 700);
    }
  }

  private sprite(g: CanvasRenderingContext2D, frame: number, height: number) {
    const width = (height * 134) / 206;
    g.drawImage(
      this.suit,
      frame * 134,
      0,
      134,
      206,
      -width / 2,
      -height,
      width,
      height,
    );
  }

  private transform(
    g: CanvasRenderingContext2D,
    portrait: HTMLCanvasElement,
    t: number,
  ) {
    const rotation = ease((t - 0.12) / 1.2);
    const angle = rotation * Math.PI * 2;
    const lift = Math.sin(rotation * Math.PI);
    if (rotation === 0 || t >= duration - 0.45) {
      g.drawImage(portrait, -33, -102, 66, 102);
      return;
    }
    if (rotation === 1) {
      this.sprite(g, 0, 102);
      return;
    }

    // Each pose shares the same pivot at the toe of the supporting shoe.
    const pose = Math.round(rotation * 12) % 12;
    g.save();
    g.scale(1 + lift * 0.14, 1 + lift * 0.14);
    const seam = -102 * clamp((rotation - 0.08) / 0.45);
    if (rotation < 0.53) {
      this.sprite(g, 22 + pose, 102);
      g.save();
      g.beginPath();
      g.rect(-36, seam, 72, -seam);
      g.clip();
      this.sprite(g, 10 + pose, 102);
      g.restore();
    } else this.sprite(g, 10 + pose, 102);
    g.restore();

    // A single ribbon follows the turn, sweeping up from the shoes to the collar.
    const height = seam + 8;
    g.globalAlpha = Math.min(1, lift * 2.4);
    g.shadowColor = "#ffbd63";
    g.shadowBlur = 10;
    g.strokeStyle = "#ffe7a0";
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(0, height, 30 + lift * 11, 6, -0.22, angle - Math.PI, angle);
    g.stroke();
    g.fillStyle = "#fff9e4";
    for (let i = 0; i < 7; i++) {
      const a = angle - i * 0.48;
      const x = Math.round(Math.cos(a) * (30 + lift * 11));
      const y = Math.round(height + Math.sin(a) * 6 - x * 0.22);
      g.fillRect(x - 2, y, 5, 1);
      g.fillRect(x, y - 2, 1, 5);
    }
  }

  draw(
    g: CanvasRenderingContext2D,
    portrait: HTMLCanvasElement,
    x: number,
    y: number,
    face: number,
    W: number,
  ) {
    const t = this.elapsed;
    g.save();
    if (t < 2.1 || t > duration - 0.75) {
      g.translate(x, y);
      g.scale(face, 1);
      this.transform(g, portrait, t);
      g.restore();
      g.save();
      g.fillStyle = "#080913";
      g.globalAlpha =
        t < 2.1 ? ease((t - 1.55) / 0.55) : ease((duration - t) / 0.75);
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
    const shot = t - fire;
    const closing = ease((shot - 0.28) / 2.25);
    const size = radius * (0.18 + 0.82 * entry);
    g.fillStyle = "#070811";
    g.fillRect(0, 0, W, 450);
    if (closing < 1) {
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
      // Close the aperture around the muzzle while the barrel stays in place.
      const height = radius * 1.46;
      const muzzleX = (-height * 23) / 206;
      const muzzleY = height / 2 - (height * 150) / 206;
      g.arc(muzzleX * closing, muzzleY * closing, size * (1 - closing), 0, Math.PI * 2);
      g.fillStyle = "#fff5db";
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = "#0c0d19";
      g.stroke();
      g.clip();

      const walk = clamp((t - 2.65) / (turn - 2.65));
      const heroX = Math.round((walk - 1) * radius * 1.25);
      const progress = clamp((t - turn) / turnDuration);
      const frame = t < turn
        ? [1, 2, 3, 4, 5, 6, 7, 4][Math.floor((t - turn) * 10 + 57) % 8]
        : 30 + Math.round(progress * (turnFrames - 1));
      g.translate(heroX, Math.round(height / 2));
      g.fillStyle = "#c6bfae";
      g.fillRect(-height * 0.2, -2, height * 0.45, 5);
      const recoil = shot >= 0 ? 1 - ease(shot / 0.19) : 0;
      g.translate(-recoil * 3, -recoil * 4);
      this.sprite(g, frame, height);
      if (shot >= 0 && shot < 0.18) {
        // The muzzle is at (44, 56) in the 134 × 206 aiming frame.
        g.translate(muzzleX, muzzleY - height / 2);
        g.globalAlpha = 1 - shot / 0.18;
        g.fillStyle = "#ffc457";
        g.shadowColor = "#ff9a3c";
        g.shadowBlur = 18;
        g.beginPath();
        for (let i = 0; i < 16; i++) {
          const angle = (i * Math.PI) / 8;
          const length = height * (i % 2 ? 0.035 : 0.14);
          g.lineTo(Math.cos(angle) * length, Math.sin(angle) * length);
        }
        g.fill();
        g.fillStyle = "#fff9db";
        g.fillRect(
          -height * 0.04,
          -height * 0.04,
          height * 0.08,
          height * 0.08,
        );
      }
      g.restore();
      if (shot >= 0) {
        g.fillStyle = "#05050b";
        g.globalAlpha = 0.42 * ease((shot - 0.08) / 0.28) + 0.58 * closing;
        g.fillRect(0, 0, W, 450);
      }
    }
    if (closing === 1) {
      g.fillStyle = "#fff5db";
      g.globalAlpha =
        ease((shot - 2.53) / 0.4) * ease((duration - 0.75 - t) / 0.4);
      g.textAlign = "center";
      g.font = Math.min(19, W / 20) + "px 'IBM Plex Mono', monospace";
      g.fillText("My name is Dasha. Just Dasha.", center, 214, W * 0.9);
      g.fillText("007. Licensed to travel.", center, 246, W * 0.9);
    }
  }
}
