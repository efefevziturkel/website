'use client';

import React, { useEffect, useRef, useState } from 'react';

export function CanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    if (reduceMotion) {
      setShowIntro(false);
      return;
    }
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, isMobile ? 1150 : 3800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const progressBar = progressBarRef.current;
    if (!progressBar) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = Math.max(
          1,
          document.documentElement.scrollHeight - document.documentElement.clientHeight
        );
        progressBar.style.width = `${(scrollTop / scrollHeight) * 100}%`;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const IS_MOBILE = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse: { x: number | null; y: number | null; radius: number } = {
      x: null,
      y: null,
      radius: 150,
    };
    const mouseRadiusSq = mouse.radius * mouse.radius;

    interface Ripple {
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      alpha: number;
    }
    const ripples: Ripple[] = [];

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };
    const onClick = (e: MouseEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 5,
        maxRadius: Math.min(width, height) * 0.28,
        alpha: 0.75,
      });
    };

    if (!IS_MOBILE) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
      window.addEventListener('mouseleave', onMouseLeave);
      window.addEventListener('click', onClick);
    }

    const formulasData = [
      'R² = 0.984',
      'ROC-AUC: 0.942',
      'SELECT * FROM risk_portfolio',
      'f(x) = σ(Wᵀx + b)',
      'NPL Ratio: 1.84%',
      'p-value < 0.001',
      'Σ(xᵢ - μ)² / N',
      'df.groupby("segment").agg()',
      'VaR (99% Conf: -1.4%)',
      'Gaussian N(μ, σ²)',
      'Loss: 0.0162 ↓',
      'K-Means (k=3 Optimal)',
      'β₁ = Cov(X,Y) / Var(X)',
      'INNER JOIN loans ON id',
      'ConfusionMatrix: 96.8% Acc',
      'RandomForest(estimators=150)',
      'F1-Score: 0.91',
      'P(Y|X) = P(X|Y)P(Y)/P(X)',
    ];

    interface FloatingChip {
      text: string;
      x: number;
      y: number;
      vy: number;
      vx: number;
      alpha: number;
      size: number;
    }
    let floatingChips: FloatingChip[] = [];

    function initDataStreamFormulas() {
      floatingChips = [];
      const count = IS_MOBILE ? 4 : Math.min(Math.max(Math.floor(width / 130), 8), 15);
      for (let i = 0; i < count; i++) {
        floatingChips.push({
          text: formulasData[i % formulasData.length],
          x: Math.random() * (width - 160) + 20,
          y: Math.random() * height,
          vy: -(Math.random() * 0.35 + 0.2),
          vx: (Math.random() - 0.5) * 0.15,
          alpha: Math.random() * 0.35 + 0.22,
          size: Math.random() > 0.5 ? 11 : 12,
        });
      }
    }
    initDataStreamFormulas();

    let resizeTimeout: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (IS_MOBILE && window.innerWidth === width) return;
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initDataStreamFormulas();
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const nodeCount = IS_MOBILE
      ? 16
      : Math.min(Math.max(Math.floor((width * height) / 32000), 32), 52);
    const maxDistance = 135;
    const maxDistSq = maxDistance * maxDistance;

    class DataNode {
      id: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      isHub: boolean;
      baseRadius: number;
      pulse: number;

      constructor(id: number) {
        this.id = id;
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.55;
        this.vy = (Math.random() - 0.5) * 0.55;
        this.isHub = id % 7 === 0;
        this.baseRadius = this.isHub ? 3.8 : Math.random() * 1.5 + 1.8;
        this.pulse = Math.random() * Math.PI * 2;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.pulse += 0.04;

        if (this.x < 15 || this.x > width - 15) this.vx = -this.vx;
        if (this.y < 15 || this.y > height - 15) this.vy = -this.vy;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < mouseRadiusSq && distSq > 0) {
            const dist = Math.sqrt(distSq);
            const force = (mouse.radius - dist) / mouse.radius;
            this.x -= (dx / dist) * force * 1.8;
            this.y -= (dy / dist) * force * 1.8;
          }
        }
      }

      draw(context: CanvasRenderingContext2D, isDark: boolean) {
        const pulseSize = this.isHub ? Math.sin(this.pulse) * 1.2 : 0;
        const currentRadius = this.baseRadius + pulseSize;

        if (this.isHub) {
          const ringAlpha = (Math.sin(this.pulse) + 1) * 0.22;
          context.beginPath();
          context.arc(this.x, this.y, currentRadius + 10, 0, Math.PI * 2);
          context.strokeStyle = isDark
            ? `rgba(0, 242, 254, ${ringAlpha})`
            : `rgba(2, 132, 199, ${ringAlpha})`;
          context.lineWidth = 1;
          context.setLineDash([4, 4]);
          context.stroke();
          context.setLineDash([]);

          context.font = '9px monospace';
          context.fillStyle = isDark
            ? `rgba(0, 242, 254, ${ringAlpha * 2.5})`
            : `rgba(2, 132, 199, ${ringAlpha * 2.5})`;
          context.fillText(`CLUSTER [ID:${this.id}]`, this.x + 12, this.y + 3);
        }

        context.beginPath();
        context.arc(this.x, this.y, currentRadius, 0, Math.PI * 2);
        context.fillStyle = this.isHub
          ? isDark
            ? 'rgba(0, 242, 254, 0.95)'
            : 'rgba(2, 132, 199, 0.95)'
          : isDark
          ? 'rgba(157, 78, 221, 0.75)'
          : 'rgba(124, 58, 237, 0.75)';
        context.fill();
      }
    }

    const nodes: DataNode[] = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push(new DataNode(i));
    }

    const packetCount = IS_MOBILE ? 4 : 14;
    class DataPacket {
      fromNode!: DataNode;
      toNode: DataNode | null = null;
      progress = 0;
      speed = 0.01;

      constructor() {
        this.reset();
      }

      reset() {
        this.fromNode = nodes[Math.floor(Math.random() * nodes.length)];
        this.toNode = null;
        this.progress = 0;
        this.speed = Math.random() * 0.015 + 0.008;

        const neighbors = nodes.filter((n) => {
          if (n === this.fromNode) return false;
          const dx = n.x - this.fromNode.x;
          const dy = n.y - this.fromNode.y;
          return dx * dx + dy * dy < maxDistSq;
        });

        if (neighbors.length > 0) {
          this.toNode = neighbors[Math.floor(Math.random() * neighbors.length)];
        } else {
          this.fromNode = nodes[Math.floor(Math.random() * nodes.length)];
        }
      }

      update() {
        if (!this.toNode) {
          this.reset();
          return;
        }
        this.progress += this.speed;
        if (this.progress >= 1) {
          this.reset();
        }
      }

      draw(context: CanvasRenderingContext2D, isDark: boolean) {
        if (!this.toNode) return;
        const curX = this.fromNode.x + (this.toNode.x - this.fromNode.x) * this.progress;
        const curY = this.fromNode.y + (this.toNode.y - this.fromNode.y) * this.progress;

        context.beginPath();
        context.arc(curX, curY, 2.4, 0, Math.PI * 2);
        context.fillStyle = isDark ? '#00f2fe' : '#0284c7';
        if (!IS_MOBILE) {
          context.shadowColor = isDark ? '#00f2fe' : '#0284c7';
          context.shadowBlur = 8;
        }
        context.fill();
        if (!IS_MOBILE) context.shadowBlur = 0;
      }
    }

    const packets: DataPacket[] = [];
    for (let i = 0; i < packetCount; i++) {
      packets.push(new DataPacket());
    }

    let time = 0;
    function animate() {
      if (!ctx) return;
      time += 0.018;
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';

      ctx.clearRect(0, 0, width, height);

      if (!IS_MOBILE) {
        // 1. Coordinate Grid with Crosshairs & Scanning Sensor Beam (Desktop only)
        const gridStep = 95;
        const scanX = ((time * 75) % (width + 600)) - 300;

        ctx.lineWidth = 0.6;
        for (let x = 30; x < width; x += gridStep) {
          for (let y = 30; y < height; y += gridStep) {
            const distToScan = Math.abs(x - scanX);
            let alpha = isDark ? 0.08 : 0.06;
            if (distToScan < 120) {
              alpha += (1 - distToScan / 120) * 0.28;
            }
            ctx.strokeStyle = isDark ? `rgba(0, 242, 254, ${alpha})` : `rgba(2, 132, 199, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(x - 4, y);
            ctx.lineTo(x + 4, y);
            ctx.moveTo(x, y - 4);
            ctx.lineTo(x, y + 4);
            ctx.stroke();
          }
        }
      }

      // 2. Live Continuous Financial / Risk Regression Trend Waves
      const waveY = height * 0.56;
      const waveY2 = waveY + 45;
      const waveStep = IS_MOBILE ? 32 : 18;

      ctx.beginPath();
      for (let x = 0; x <= width; x += waveStep) {
        const y1 =
          waveY + Math.sin(x * 0.0032 + time * 0.9) * 45 + Math.cos(x * 0.0016 - time * 0.5) * 22;
        if (x === 0) ctx.moveTo(x, y1);
        else ctx.lineTo(x, y1);
      }
      for (let x = width; x >= 0; x -= waveStep) {
        const y2 =
          waveY2 + Math.sin(x * 0.0035 + time * 0.75) * 40 + Math.cos(x * 0.002 + time * 0.4) * 25;
        ctx.lineTo(x, y2);
      }
      ctx.closePath();
      ctx.fillStyle = isDark ? 'rgba(0, 242, 254, 0.035)' : 'rgba(2, 132, 199, 0.025)';
      ctx.fill();

      ctx.beginPath();
      for (let x = 0; x <= width; x += IS_MOBILE ? 24 : 12) {
        const y =
          waveY + Math.sin(x * 0.0032 + time * 0.9) * 45 + Math.cos(x * 0.0016 - time * 0.5) * 22;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isDark ? 'rgba(0, 242, 254, 0.38)' : 'rgba(2, 132, 199, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (!IS_MOBILE) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 12) {
          const y =
            waveY2 + Math.sin(x * 0.0035 + time * 0.75) * 40 + Math.cos(x * 0.002 + time * 0.4) * 25;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isDark ? 'rgba(157, 78, 221, 0.28)' : 'rgba(124, 58, 237, 0.25)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        const sampleX = (time * 48) % width;
        const sampleY =
          waveY +
          Math.sin(sampleX * 0.0032 + time * 0.9) * 45 +
          Math.cos(sampleX * 0.0016 - time * 0.5) * 22;

        ctx.beginPath();
        ctx.arc(sampleX, sampleY, 4, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#00f2fe' : '#0284c7';
        ctx.fill();

        ctx.font = '10px monospace';
        ctx.fillStyle = isDark ? 'rgba(0, 242, 254, 0.65)' : 'rgba(2, 132, 199, 0.75)';
        ctx.fillText(`[μ: ${Math.round(sampleY)}]`, sampleX + 8, sampleY - 6);

        // 2.1 Gaussian Normal Distribution Bell Curve (Desktop only)
        const bellCenterX = width * 0.74;
        const bellCenterY = height * 0.28;
        const bellSigma = 52;
        const bellHeight = 56;

        ctx.beginPath();
        for (let x = bellCenterX - 150; x <= bellCenterX + 150; x += 4) {
          const diff = (x - bellCenterX) / bellSigma;
          const y = bellCenterY - Math.exp(-0.5 * diff * diff) * bellHeight;
          if (x === bellCenterX - 150) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.45)' : 'rgba(5, 150, 105, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.lineTo(bellCenterX + 150, bellCenterY);
        ctx.lineTo(bellCenterX - 150, bellCenterY);
        ctx.closePath();
        ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.05)' : 'rgba(5, 150, 105, 0.03)';
        ctx.fill();

        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.28)' : 'rgba(5, 150, 105, 0.28)';
        [-bellSigma, 0, bellSigma].forEach((offset) => {
          const x = bellCenterX + offset;
          const diff = offset / bellSigma;
          const y = bellCenterY - Math.exp(-0.5 * diff * diff) * bellHeight;
          ctx.beginPath();
          ctx.moveTo(x, bellCenterY);
          ctx.lineTo(x, y);
          ctx.stroke();
        });
        ctx.setLineDash([]);

        ctx.font = '10px monospace';
        ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.65)' : 'rgba(5, 150, 105, 0.7)';
        ctx.fillText('N(μ, σ²) [GAUSSIAN RISK CI: 95%]', bellCenterX - 65, bellCenterY + 16);

        // 2.2 Live Financial Candlestick & Volume Stream (Desktop only)
        const candleY = height * 0.84;
        const candleSpacing = 36;
        const candleCount = Math.floor(width / candleSpacing) + 2;

        for (let i = 0; i < candleCount; i++) {
          const cx = i * candleSpacing;
          const seed = Math.sin(i * 1.35 + time * 1.15);
          const isUp = seed > 0;
          const bodyHeight = Math.abs(seed) * 24 + 6;
          const wickTop = bodyHeight + Math.abs(Math.cos(i * 2.1 + time)) * 12;
          const wickBottom = bodyHeight + Math.abs(Math.sin(i * 1.8 - time)) * 10;

          const candleColor = isUp
            ? isDark
              ? 'rgba(0, 242, 254, 0.45)'
              : 'rgba(2, 132, 199, 0.45)'
            : isDark
            ? 'rgba(244, 63, 94, 0.42)'
            : 'rgba(225, 29, 72, 0.42)';

          ctx.strokeStyle = candleColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx, candleY - wickTop);
          ctx.lineTo(cx, candleY + wickBottom);
          ctx.stroke();

          ctx.fillStyle = candleColor;
          const topY = isUp ? candleY - bodyHeight : candleY;
          ctx.fillRect(cx - 4.5, topY, 9, bodyHeight);
        }

        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, candleY);
        ctx.lineTo(width, candleY);
        ctx.stroke();

        ctx.font = '10px monospace';
        ctx.fillStyle = isDark ? 'rgba(0, 242, 254, 0.55)' : 'rgba(2, 132, 199, 0.65)';
        ctx.fillText('FINANCIAL CANDLESTICK & RISK STREAM [LIVE]', 25, candleY - 38);

        // 2.3 Data Matrix Ticker Columns (Desktop only)
        const streamCols = 7;
        for (let c = 0; c < streamCols; c++) {
          const colX = (width / (streamCols + 1)) * (c + 1);
          const offset = c * 45;
          const colY = ((time * 35 + offset) % (height + 200)) - 100;

          ctx.font = '10px monospace';
          ctx.fillStyle = isDark ? 'rgba(0, 242, 254, 0.22)' : 'rgba(2, 132, 199, 0.22)';
          ctx.fillText(
            `0.${Math.floor(Math.abs(Math.sin(c + time)) * 9000 + 1000)}`,
            colX,
            colY
          );
          ctx.fillText(
            `+${(Math.abs(Math.cos(c * 2 + time)) * 4.2).toFixed(2)}%`,
            colX,
            colY + 16
          );
        }
      }

      // 3. Neural Data Node Network
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq);
            const lineAlpha = (1 - dist / maxDistance) * (isDark ? 0.22 : 0.16);
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = isDark
              ? `rgba(0, 242, 254, ${lineAlpha})`
              : `rgba(2, 132, 199, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n) => {
        n.update();
        n.draw(ctx, isDark);
      });

      packets.forEach((p) => {
        p.update();
        p.draw(ctx, isDark);
      });

      // 4. Floating Data Science & Financial Formulas
      floatingChips.forEach((chip) => {
        chip.y += chip.vy;
        chip.x += chip.vx;

        if (chip.y < -20) {
          chip.y = height + 20;
          chip.x = Math.random() * (width - 160) + 20;
          chip.text = formulasData[Math.floor(Math.random() * formulasData.length)];
        }

        ctx.font = `${chip.size}px 'Space Grotesk', 'Courier New', monospace`;
        ctx.fillStyle = isDark
          ? `rgba(0, 242, 254, ${chip.alpha})`
          : `rgba(14, 116, 144, ${chip.alpha * 0.9})`;
        ctx.fillText(chip.text, chip.x, chip.y);
      });

      // 5. Interactive Mouse HUD & Inspection Ring
      if (mouse.x !== null && mouse.y !== null) {
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 28, 0, Math.PI * 2);
        ctx.strokeStyle = isDark ? 'rgba(0, 242, 254, 0.45)' : 'rgba(2, 132, 199, 0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(mouse.x - 38, mouse.y);
        ctx.lineTo(mouse.x - 28, mouse.y);
        ctx.moveTo(mouse.x + 28, mouse.y);
        ctx.lineTo(mouse.x + 38, mouse.y);
        ctx.moveTo(mouse.x, mouse.y - 38);
        ctx.lineTo(mouse.x, mouse.y - 28);
        ctx.moveTo(mouse.x, mouse.y + 28);
        ctx.lineTo(mouse.x, mouse.y + 38);
        ctx.stroke();

        ctx.font = '10px monospace';
        ctx.fillStyle = isDark ? 'rgba(0, 242, 254, 0.75)' : 'rgba(2, 132, 199, 0.85)';
        ctx.fillText(
          `X:${Math.round(mouse.x)} Y:${Math.round(mouse.y)} [DATA:ACTIVE]`,
          mouse.x + 36,
          mouse.y + 4
        );

        const connectedNodes: DataNode[] = [];
        for (let i = 0; i < nodes.length && connectedNodes.length < 4; i++) {
          const dx = mouse.x - nodes[i].x;
          const dy = mouse.y - nodes[i].y;
          const distSq = dx * dx + dy * dy;

          if (distSq < mouseRadiusSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / mouse.radius) * 0.45;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(nodes[i].x, nodes[i].y);
            ctx.strokeStyle = isDark
              ? `rgba(157, 78, 221, ${alpha})`
              : `rgba(124, 58, 237, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
            connectedNodes.push(nodes[i]);
          }
        }

        if (connectedNodes.length >= 2) {
          ctx.beginPath();
          ctx.moveTo(connectedNodes[0].x, connectedNodes[0].y);
          ctx.lineTo(connectedNodes[1].x, connectedNodes[1].y);
          ctx.strokeStyle = isDark ? 'rgba(0, 242, 254, 0.75)' : 'rgba(2, 132, 199, 0.75)';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 5]);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.font = '10px monospace';
          ctx.fillStyle = isDark ? '#00f2fe' : '#0284c7';
          ctx.fillText(
            'OLS REGRESSION [R²=0.984]',
            (connectedNodes[0].x + connectedNodes[1].x) / 2 + 10,
            (connectedNodes[0].y + connectedNodes[1].y) / 2
          );
        }
      }

      // 6. Click Shockwave Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 5.5;
        r.alpha -= 0.022;

        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = isDark ? `rgba(0, 242, 254, ${r.alpha})` : `rgba(2, 132, 199, ${r.alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    const frameInterval = IS_MOBILE ? 1000 / 30 : 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastFrame = 0;
    let lastScrollAt = 0;
    let animId = 0;

    const onMobileScroll = () => {
      lastScrollAt = performance.now();
    };
    if (IS_MOBILE) {
      window.addEventListener('scroll', onMobileScroll, { passive: true });
    }

    function loop(ts: number) {
      if (reduceMotion) {
        animate();
        return;
      }
      animId = requestAnimationFrame(loop);
      if (document.hidden) return;
      if (IS_MOBILE && ts - lastScrollAt < 120) return;
      if (frameInterval && ts - lastFrame < frameInterval) return;
      lastFrame = ts;
      animate();
    }

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(resizeTimeout);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      if (IS_MOBILE) {
        window.removeEventListener('scroll', onMobileScroll);
      }
    };
  }, []);

  return (
    <>
      {/* Açılış perdesi */}
      {showIntro && (
        <div className="fx-intro" id="fx-intro" aria-hidden="true">
          <div className="fx-intro-inner">
            <div className="fx-intro-name" id="fx-intro-name">
              <span className="fx-word">
                <span className="fx-letter" style={{ '--d': 0 } as React.CSSProperties}>E</span>
                <span className="fx-letter" style={{ '--d': 1 } as React.CSSProperties}>F</span>
                <span className="fx-letter" style={{ '--d': 2 } as React.CSSProperties}>E</span>
              </span>
              <span className="fx-word">
                <span className="fx-letter" style={{ '--d': 4 } as React.CSSProperties}>F</span>
                <span className="fx-letter" style={{ '--d': 5 } as React.CSSProperties}>E</span>
                <span className="fx-letter" style={{ '--d': 6 } as React.CSSProperties}>V</span>
                <span className="fx-letter" style={{ '--d': 7 } as React.CSSProperties}>Z</span>
                <span className="fx-letter" style={{ '--d': 8 } as React.CSSProperties}>İ</span>
              </span>
              <span className="fx-word">
                <span className="fx-letter" style={{ '--d': 10 } as React.CSSProperties}>T</span>
                <span className="fx-letter" style={{ '--d': 11 } as React.CSSProperties}>Ü</span>
                <span className="fx-letter" style={{ '--d': 12 } as React.CSSProperties}>R</span>
                <span className="fx-letter" style={{ '--d': 13 } as React.CSSProperties}>K</span>
                <span className="fx-letter" style={{ '--d': 14 } as React.CSSProperties}>E</span>
                <span className="fx-letter" style={{ '--d': 15 } as React.CSSProperties}>L</span>
              </span>
            </div>
            <div className="fx-intro-line"></div>
            <div className="fx-intro-sub">
              <span className="fx-sub-tr">Veri Bilimi</span>
              <span className="fx-sub-en">Data Science</span>
            </div>
          </div>
        </div>
      )}

      {/* Scroll Progress Indicator */}
      <div id="scroll-progress-container">
        <div id="scroll-progress-bar" ref={progressBarRef}></div>
      </div>

      {/* Dynamic Interactive Particle Canvas Background */}
      <canvas id="bg-canvas" ref={canvasRef}></canvas>

      {/* Glowing Aurora Ambient Glows */}
      <div className="aurora-glow aurora-1"></div>
      <div className="aurora-glow aurora-2"></div>
      <div className="aurora-glow aurora-3"></div>
    </>
  );
}
