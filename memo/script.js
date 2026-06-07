/**
 * memo/script.js  |  Production Ready
 * No session guards — memo loads directly after flowers redirect.
 * ─────────────────────────────────────────────────────────────────
 * 1. Smooth body fade-in (arrives from flowers redirect)
 * 2. Photo setup — random offset, rotation, parallax speed
 * 3. IntersectionObserver — scroll reveal animations
 * 4. RAF Parallax — 60fps translateY on .photo-frame elements
 * 5. Canvas petals — ambient floating background
 * 6. Lightbox — tap/click to enlarge photos
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {

    /* ── 1. SMOOTH FADE-IN ──────────────────────────────────────── */
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 1.2s ease';
    // Double rAF ensures the transition actually fires after paint
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.body.style.opacity = '1';
      });
    });

    /* ── 2. PHOTO SETUP ─────────────────────────────────────────── */
    var photos = document.querySelectorAll('.photo-block');

    photos.forEach(function (block, i) {
      var side    = i % 2 === 0 ? -1 : 1;
      var offsetX = side * (Math.random() * 18 + 4);  // 4–22vw, alternating
      var rot     = side * (Math.random() * 5 + 1);   // 1–6deg
      var speed   = Math.random() * 0.10 + 0.04;      // parallax speed factor

      block.style.setProperty('--offsetX', offsetX + 'vw');
      block.style.setProperty('--rot',     rot     + 'deg');
      block.dataset.speed = speed;
      block._frame = block.querySelector('.photo-frame');
    });

    /* ── 3. SCROLL REVEAL (IntersectionObserver) ────────────────── */
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          if (!entry.target.classList.contains('photo-block')) {
            revealObs.unobserve(entry.target); // story blocks only need one reveal
          }
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.fade-element').forEach(function (el) {
      revealObs.observe(el);
    });

    /* ── 4. RAF PARALLAX ────────────────────────────────────────── 
       Applies translateY to .photo-frame (inner element) so it
       doesn't conflict with the entry transform on .photo-block.
    ─────────────────────────────────────────────────────────────── */
    var rafPending = false;

    function runParallax() {
      var vh     = window.innerHeight;
      var midY   = window.scrollY + vh / 2;

      photos.forEach(function (block) {
        if (!block._frame || !block.classList.contains('visible')) return;
        var rect   = block.getBoundingClientRect();
        var elMid  = window.scrollY + rect.top + rect.height / 2;
        var dist   = midY - elMid;
        var offset = Math.max(-55, Math.min(55, dist * parseFloat(block.dataset.speed)));
        block._frame.style.transform = 'translateY(' + offset.toFixed(1) + 'px)';
      });

      rafPending = false;
    }

    window.addEventListener('scroll', function () {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(runParallax);
      }
    }, { passive: true });

    runParallax(); // initial call

    /* ── 5. CANVAS PETALS ───────────────────────────────────────── */
    var canvas = document.getElementById('particle-canvas');
    if (canvas) {
      var ctx   = canvas.getContext('2d');
      var count = 35;
      var pts   = [];

      function resize() {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      resize();
      window.addEventListener('resize', resize, { passive: true });

      function Petal() { this.init(true); }
      Petal.prototype.init = function (spread) {
        this.x    = Math.random() * canvas.width;
        this.y    = spread ? Math.random() * canvas.height : -20;
        this.r    = Math.random() * 3 + 2;
        this.vy   = Math.random() * 1.2 + 0.4;
        this.vx   = Math.random() * 0.6 - 0.3;
        this.ang  = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.025;
        this.a    = Math.random() * 0.28 + 0.08;
        this.wt   = Math.random() * 100;
        var cols  = ['255,210,225', '255,245,248', '255,228,180'];
        this.col  = cols[Math.floor(Math.random() * 3)];
      };
      Petal.prototype.update = function () {
        this.wt += 0.012;
        this.x  += this.vx + Math.sin(this.wt) * 0.65;
        this.y  += this.vy;
        this.ang += this.spin;
        if (this.y > canvas.height + 30 || this.x < -30 || this.x > canvas.width + 30) {
          this.init(false);
        }
      };
      Petal.prototype.draw = function () {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.ang);
        ctx.fillStyle = 'rgba(' + this.col + ',' + this.a + ')';
        ctx.beginPath();
        ctx.moveTo(0, -this.r);
        ctx.bezierCurveTo( this.r, -this.r,  this.r * 1.5,  this.r, 0,  this.r * 1.5);
        ctx.bezierCurveTo(-this.r * 1.5, this.r, -this.r, -this.r, 0, -this.r);
        ctx.fill();
        ctx.restore();
      };

      for (var i = 0; i < count; i++) pts.push(new Petal());

      (function loop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pts.forEach(function (p) { p.update(); p.draw(); });
        requestAnimationFrame(loop);
      })();
    }

    /* ── 6. LIGHTBOX ────────────────────────────────────────────── */
    var lb      = document.getElementById('lightbox');
    var lbImg   = document.getElementById('lightbox-img');
    var lbClose = document.querySelector('.close-btn');

    function openLb(src) {
      if (!lb || !lbImg) return;
      lbImg.src = src;
      lb.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
    function closeLb() {
      if (!lb) return;
      lb.classList.remove('active');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('.photo-frame img').forEach(function (img) {
      img.addEventListener('click', function (e) {
        e.stopPropagation();
        openLb(img.src);
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lb)      lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLb();
    });

    // Swipe to close
    var tx = 0;
    if (lb) {
      lb.addEventListener('touchstart', function (e) {
        tx = e.changedTouches[0].screenX;
      }, { passive: true });
      lb.addEventListener('touchend', function (e) {
        if (Math.abs(tx - e.changedTouches[0].screenX) > 60) closeLb();
      }, { passive: true });
    }

  }); // end DOMContentLoaded

})(); // end IIFE
