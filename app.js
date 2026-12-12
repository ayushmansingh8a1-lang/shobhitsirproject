/**
 * AMUL KOOL CAFÉ — 3D SCROLL ANIMATION & INTERACTIVE ENGINE
 * 
 * Features:
 * - 265 Frame high-DPI Canvas Preloader & Dynamic Renderer
 * - Smooth LERP (Linear Interpolation) Scroll Physics
 * - Timeline Scrubber & Auto-Play Loop Controller
 * - Contextual Narrative Step Switching & Stage Navigation
 * - Web Audio API Ambient Soundscape & Splash FX
 * - Custom Fluid Cursor & Micro-Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. CONFIGURATION & CONSTANTS
  // ==========================================
  const TOTAL_FRAMES = 265;
  const FRAME_PATH_PREFIX = 'frames/ezgif-frame-';
  const FRAME_EXT = '.jpg';
  
  // Elements
  const canvas = document.getElementById('animationCanvas');
  const ctx = canvas.getContext('2d');
  const heroSection = document.getElementById('hero');
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloaderBar');
  const loadPercent = document.getElementById('loadPercent');
  const liquidFill = document.getElementById('liquidFill');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  
  // Controls
  const frameRange = document.getElementById('frameRange');
  const frameCounter = document.getElementById('frameCounter');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playIcon = document.getElementById('playIcon');
  const resetFrameBtn = document.getElementById('resetFrameBtn');
  const quickTasteBtn = document.getElementById('quickTasteBtn');
  const startJourneyBtn = document.getElementById('startJourneyBtn');
  const replayExperienceBtn = document.getElementById('replayExperienceBtn');
  const endAutoRotateBtn = document.getElementById('endAutoRotateBtn');

  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const audioStatusText = document.getElementById('audioStatusText');
  const siteHeader = document.getElementById('siteHeader');
  const logoLink = document.getElementById('logoLink');
  
  // Story Cards
  const storyCards = [
    document.getElementById('step-0'),
    document.getElementById('step-1'),
    document.getElementById('step-2'),
    document.getElementById('step-3')
  ];

  const stageButtons = document.querySelectorAll('.nav-stage-btn');

  // State
  const images = [];
  let loadedCount = 0;
  let currentFrame = 1;
  let targetFrame = 1;
  let isPlaying = false;
  let isUserScrubbing = false;

  // ==========================================
  // 2. FRAME PRELOADING ENGINE
  // ==========================================
  function padZero(num, size = 3) {
    let s = num + '';
    while (s.length < size) s = '0' + s;
    return s;
  }

  function getFrameSrc(index) {
    return `${FRAME_PATH_PREFIX}${padZero(index)}${FRAME_EXT}`;
  }

  function preloadImages() {
    return new Promise((resolve) => {
      for (let i = 1; i <= TOTAL_FRAMES; i++) {
        const img = new Image();
        img.src = getFrameSrc(i);
        img.onload = () => {
          loadedCount++;
          const progress = Math.min(100, Math.round((loadedCount / TOTAL_FRAMES) * 100));
          
          if (preloaderBar) preloaderBar.style.width = `${progress}%`;
          if (loadPercent) loadPercent.textContent = `${progress}%`;
          if (liquidFill) liquidFill.style.height = `${progress}%`;

          // If first image loaded, immediately render to avoid blank canvas
          if (i === 1 && loadedCount === 1) {
            renderFrame(1);
          }

          if (loadedCount === TOTAL_FRAMES) {
            setTimeout(() => {
              if (preloader) preloader.classList.add('fade-out');
              resolve();
            }, 400);
          }
        };

        img.onerror = () => {
          loadedCount++;
          if (loadedCount === TOTAL_FRAMES) {
            if (preloader) preloader.classList.add('fade-out');
            resolve();
          }
        };

        images.push(img);
      }
    });
  }

  // ==========================================
  // 3. CANVAS HIGH-DPI RENDERING
  // ==========================================
  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform
    ctx.scale(dpr, dpr);

    renderFrame(Math.round(currentFrame));
  }

  function renderFrame(frameIndex) {
    const idx = Math.min(Math.max(1, Math.round(frameIndex)), TOTAL_FRAMES);
    const img = images[idx - 1];

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    ctx.clearRect(0, 0, width, height);

    // Calculate aspect ratio fit (Contain mode with centered focus)
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const screenAspect = width / height;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (screenAspect > imgAspect) {
      // Screen is wider than image
      drawHeight = height;
      drawWidth = height * imgAspect;
      offsetX = (width - drawWidth) / 2;
      offsetY = 0;
    } else {
      // Screen is taller than image
      drawWidth = width;
      drawHeight = width / imgAspect;
      offsetX = 0;
      offsetY = (height - drawHeight) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  // ==========================================
  // 4. LERP SCROLL ANIMATION LOOP
  // ==========================================
  function updateScrollTarget() {
    if (isPlaying || isUserScrubbing) return;

    const heroRect = heroSection.getBoundingClientRect();
    const heroHeight = heroSection.offsetHeight - window.innerHeight;
    const scrollOffset = -heroRect.top;

    let progress = scrollOffset / heroHeight;
    progress = Math.max(0, Math.min(1, progress));

    targetFrame = 1 + progress * (TOTAL_FRAMES - 1);

    if (scrollProgressBar) {
      scrollProgressBar.style.height = `${progress * 100}%`;
    }
  }

  function updateNarrativeSteps(frame) {
    let activeIndex = 0;

    if (frame < 35) {
      activeIndex = 0;
    } else if (frame >= 35 && frame < 110) {
      activeIndex = 1;
    } else if (frame >= 110 && frame < 190) {
      activeIndex = 2;
    } else {
      activeIndex = 3;
    }

    storyCards.forEach((card, idx) => {
      if (card) {
        if (idx === activeIndex) {
          card.classList.add('active');
        } else {
          card.classList.remove('active');
        }
      }
    });

    stageButtons.forEach((btn) => {
      const stage = parseInt(btn.getAttribute('data-stage'), 10);
      if (stage === activeIndex) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function animationLoop() {
    if (isPlaying) {
      currentFrame += 0.8;
      if (currentFrame > TOTAL_FRAMES) currentFrame = 1;
      targetFrame = currentFrame;
    } else {
      // Linear Interpolation for buttery smoothness
      currentFrame += (targetFrame - currentFrame) * 0.14;
    }

    const roundedFrame = Math.round(currentFrame);
    renderFrame(roundedFrame);
    updateNarrativeSteps(roundedFrame);

    // Sync Scrubber & Counter UI
    if (frameRange && !isUserScrubbing) {
      frameRange.value = roundedFrame;
    }
    if (frameCounter) {
      frameCounter.textContent = `${padZero(roundedFrame)} / ${TOTAL_FRAMES}`;
    }

    requestAnimationFrame(animationLoop);
  }

  // ==========================================
  // 5. TIMELINE SCRUBBER & CONTROLS
  // ==========================================
  function togglePlayState() {
    playAudioClick();
    isPlaying = !isPlaying;
    if (isPlaying) {
      if (playIcon) playIcon.className = 'fa-solid fa-pause';
      showToast('Auto-play 3D rotation started');
    } else {
      if (playIcon) playIcon.className = 'fa-solid fa-play';
    }
  }

  if (frameRange) {
    frameRange.addEventListener('input', (e) => {
      isUserScrubbing = true;
      targetFrame = parseInt(e.target.value, 10);
      currentFrame = targetFrame;
    });

    frameRange.addEventListener('change', () => {
      isUserScrubbing = false;
    });
  }

  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', togglePlayState);
  }



  if (resetFrameBtn) {
    resetFrameBtn.addEventListener('click', () => {
      playAudioClick();
      targetFrame = 1;
      currentFrame = 1;
      isPlaying = false;
      if (playIcon) playIcon.className = 'fa-solid fa-play';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Reset to starting frame');
    });
  }

  if (quickTasteBtn) {
    quickTasteBtn.addEventListener('click', () => {
      playAudioSplash();
      isPlaying = true;
      if (playIcon) playIcon.className = 'fa-solid fa-pause';
      showToast('Playing 3D Milk Splash Sequence!');
    });
  }

  if (startJourneyBtn) {
    startJourneyBtn.addEventListener('click', () => {
      playAudioClick();
      const heroHeight = heroSection.offsetHeight - window.innerHeight;
      window.scrollTo({ top: heroHeight * 0.28, behavior: 'smooth' });
    });
  }

  if (replayExperienceBtn) {
    replayExperienceBtn.addEventListener('click', () => {
      playAudioClick();
      isPlaying = false;
      if (playIcon) playIcon.className = 'fa-solid fa-play';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Replaying from beginning ↺');
    });
  }

  if (endAutoRotateBtn) {
    endAutoRotateBtn.addEventListener('click', togglePlayState);
  }

  if (logoLink) {
    logoLink.addEventListener('click', (e) => {
      e.preventDefault();
      playAudioClick();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Stage Navigation Buttons
  stageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      playAudioClick();
      isPlaying = false;
      if (playIcon) playIcon.className = 'fa-solid fa-play';

      const stage = parseInt(btn.getAttribute('data-stage'), 10);
      const heroHeight = heroSection.offsetHeight - window.innerHeight;

      let targetScroll = 0;
      if (stage === 0) targetScroll = 0;
      else if (stage === 1) targetScroll = heroHeight * 0.28;
      else if (stage === 2) targetScroll = heroHeight * 0.58;
      else if (stage === 3) targetScroll = heroHeight * 1.0;

      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    });
  });

  // ==========================================
  // 6. SYNTHESIZED WEB AUDIO SOUNDSCAPE
  // ==========================================
  let audioCtx = null;
  let ambientOsc1 = null;
  let ambientOsc2 = null;
  let ambientGain = null;
  let isAudioPlaying = false;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
  }

  function startAmbientSound() {
    initAudio();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    // Warm chord oscillators
    ambientGain = audioCtx.createGain();
    ambientGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    ambientGain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 2);

    // Filter for mellow cafe texture
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 450;

    ambientOsc1 = audioCtx.createOscillator();
    ambientOsc1.type = 'sine';
    ambientOsc1.frequency.setValueAtTime(220, audioCtx.currentTime); // A3

    ambientOsc2 = audioCtx.createOscillator();
    ambientOsc2.type = 'triangle';
    ambientOsc2.frequency.setValueAtTime(330, audioCtx.currentTime); // E4

    ambientOsc1.connect(filter);
    ambientOsc2.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(audioCtx.destination);

    ambientOsc1.start();
    ambientOsc2.start();
    isAudioPlaying = true;

    if (audioToggleBtn) audioToggleBtn.classList.add('playing');
    if (audioStatusText) audioStatusText.textContent = 'Sound ON';
  }

  function stopAmbientSound() {
    if (ambientGain && audioCtx) {
      ambientGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
      setTimeout(() => {
        if (ambientOsc1) ambientOsc1.stop();
        if (ambientOsc2) ambientOsc2.stop();
        isAudioPlaying = false;
        if (audioToggleBtn) audioToggleBtn.classList.remove('playing');
        if (audioStatusText) audioStatusText.textContent = 'Sound OFF';
      }, 500);
    }
  }

  function playAudioClick() {
    if (!isAudioPlaying) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch(e) {}
  }

  function playAudioSplash() {
    if (!isAudioPlaying) return;
    try {
      // Noise burst for liquid splash simulation
      const bufferSize = audioCtx.sampleRate * 0.4;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = audioCtx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.35);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.38);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      whiteNoise.start();
    } catch(e) {}
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      if (!isAudioPlaying) {
        startAmbientSound();
        showToast('Chill soundscape activated 🎧');
      } else {
        stopAmbientSound();
        showToast('Sound muted');
      }
    });
  }

  // ==========================================
  // 7. TOAST NOTIFICATIONS
  // ==========================================
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    if (toastMsg) toastMsg.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  // ==========================================
  // 8. CUSTOM FLUID CURSOR
  // ==========================================
  const cursor = document.getElementById('customCursor');
  const follower = document.getElementById('cursorFollower');

  if (cursor && follower && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let followerX = mouseX;
    let followerY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    function renderCursor() {
      followerX += (mouseX - followerX) * 0.18;
      followerY += (mouseY - followerY) * 0.18;
      follower.style.transform = `translate(${followerX}px, ${followerY}px)`;
      requestAnimationFrame(renderCursor);
    }
    renderCursor();

    // Hover effect on interactive elements
    document.querySelectorAll('a, button, input, .nav-stage-btn, .story-card, .glass-card').forEach(el => {
      el.addEventListener('mouseenter', () => {
        follower.style.width = '54px';
        follower.style.height = '54px';
        follower.style.borderColor = 'rgba(214, 152, 157, 0.9)';
        follower.style.background = 'rgba(214, 152, 157, 0.15)';
      });
      el.addEventListener('mouseleave', () => {
        follower.style.width = '38px';
        follower.style.height = '38px';
        follower.style.borderColor = 'rgba(255, 255, 255, 0.6)';
        follower.style.background = 'transparent';
      });
    });
  }

  // Header scroll state & scroll tracking
  window.addEventListener('scroll', () => {
    if (siteHeader) {
      if (window.scrollY > 50) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    }
    updateScrollTarget();
  }, { passive: true });

  window.addEventListener('resize', resizeCanvas);

  // ==========================================
  // 9. INTERSECTION OBSERVER FOR FADE-IN
  // ==========================================
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.12
  };

  const fadeObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in-up').forEach((elem) => {
    fadeObserver.observe(elem);
  });

  // ==========================================
  // 10. INITIALIZATION
  // ==========================================
  resizeCanvas();
  preloadImages().then(() => {
    console.log('✨ All 265 Amul Kool Café animation frames loaded successfully!');
  });
  animationLoop();
});

