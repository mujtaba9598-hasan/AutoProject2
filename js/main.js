/* ============================================
   AUTO PROJECT GARAGE - Main JS
   Landing Page 2 - Exploded Car Frame Sequence
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ===================== PRELOADER & FRAME PRELOADING =====================
  const preloader = document.getElementById('preloader');
  document.body.style.overflow = 'hidden';

  const TOTAL_FRAMES = 240;
  const frames = [];
  let loadedCount = 0;

  // Preload all 240 frames
  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const img = new Image();
    const num = String(i).padStart(3, '0');
    img.src = `ezgif-46a6e30458160a6f-jpg/ezgif-frame-${num}.jpg`;
    img.onload = () => {
      loadedCount++;
      // Show progress in preloader
      const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
      const textEl = document.querySelector('.preloader-text');
      if (textEl) textEl.textContent = `Loading ${pct}%`;

      if (loadedCount === TOTAL_FRAMES) {
        // All frames loaded, draw first frame and reveal
        drawFrame(heroCtx, heroCanvas, 0);
        drawFrame(explodedCtx, explodedCanvas, 0);
        setTimeout(() => {
          preloader.classList.add('hidden');
          document.body.style.overflow = 'auto';
          startTyping();
        }, 500);
      }
    };
    img.onerror = () => { loadedCount++; };
    frames.push(img);
  }

  // Hero typing - title then tagline
  function startTyping() {
    const titleEl = document.getElementById('hero-corner-title');
    const taglineEl = document.getElementById('hero-corner-tagline');
    const titleText = 'YOU DRIVE\nWE CARE';
    const taglineText = 'Complete 360° Car Care Under One Roof';
    let i = 0;

    // Type title first
    setTimeout(() => {
      const interval = setInterval(() => {
        const typed = titleText.slice(0, i + 1);
        titleEl.innerHTML = typed.replace('WE CARE', 'WE <span class="text-red">CARE</span>').replace('\n', '<br>');
        i++;
        if (i >= titleText.length) {
          clearInterval(interval);
          // Then type tagline
          let j = 0;
          setTimeout(() => {
            const tagInterval = setInterval(() => {
              taglineEl.textContent = taglineText.slice(0, j + 1);
              j++;
              if (j >= taglineText.length) {
                clearInterval(tagInterval);
                taglineEl.style.borderRight = 'none';
              }
            }, 50);
          }, 500);
        }
      }, 80);
    }, 2000);
  }

  // Fallback timeout
  setTimeout(() => {
    preloader.classList.add('hidden');
    document.body.style.overflow = 'auto';
    startTyping();
  }, 15000);

  // Setup canvases
  const heroCanvas = document.getElementById('hero-canvas');
  const heroCtx = heroCanvas.getContext('2d');
  const explodedCanvas = document.getElementById('exploded-canvas');
  const explodedCtx = explodedCanvas.getContext('2d');

  function resizeCanvas(canvas, isHero) {
    if (isHero) {
      // Hero canvas is inside 55% width container
      const container = canvas.parentElement;
      canvas.width = container.offsetWidth;
      canvas.height = container.offsetHeight;
    } else {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  }

  resizeCanvas(heroCanvas, true);
  resizeCanvas(explodedCanvas, false);

  window.addEventListener('resize', () => {
    resizeCanvas(heroCanvas, true);
    resizeCanvas(explodedCanvas, false);
    drawFrame(heroCtx, heroCanvas, 0);
  });

  function drawFrame(ctx, canvas, index) {
    const img = frames[index];
    if (!img || !img.complete) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Fit image to canvas maintaining aspect ratio
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = canvas.width / canvas.height;
    let drawW, drawH, drawX, drawY;

    if (canvasRatio > imgRatio) {
      drawH = canvas.height;
      drawW = drawH * imgRatio;
    } else {
      drawW = canvas.width;
      drawH = drawW / imgRatio;
    }

    drawX = (canvas.width - drawW) / 2;
    drawY = (canvas.height - drawH) / 2;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }

  // ===================== NAVBAR =====================
  const navbar = document.getElementById('navbar');
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 80);
  });

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
  });

  document.querySelectorAll('#mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      mobileMenu.classList.remove('active');
    });
  });

  // ===================== SCROLL PROGRESS =====================
  const scrollProgress = document.getElementById('scroll-progress');
  const fuelFill = document.querySelector('.fuel-fill');
  const floatingBar = document.getElementById('floating-bar');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    fuelFill.style.height = scrollPercent + '%';
    scrollProgress.classList.toggle('visible', scrollTop > 300);
    floatingBar.classList.toggle('visible', scrollTop > 500);
  });

  // ===================== CANVAS SCROLL FRAME SEQUENCE =====================
  const partLabels = document.querySelectorAll('.part-label');
  let currentFrame = -1;

  gsap.registerPlugin(ScrollTrigger);

  ScrollTrigger.create({
    trigger: '#exploded-section',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.1,
    onUpdate: (self) => {
      const progress = self.progress;

      // Map scroll progress to frame index
      const frameIndex = Math.min(Math.floor(progress * TOTAL_FRAMES), TOTAL_FRAMES - 1);

      // Only redraw if frame changed
      if (frameIndex !== currentFrame) {
        currentFrame = frameIndex;
        drawFrame(explodedCtx, explodedCanvas, frameIndex);
      }

      // Show/hide part labels
      partLabels.forEach(label => {
        const showAt = parseFloat(label.dataset.show);
        const hideAt = parseFloat(label.dataset.hide);
        label.classList.toggle('visible', progress >= showAt && progress <= hideAt);
      });
    }
  });

  // ===================== GSAP SCROLL ANIMATIONS =====================

  // About bars
  document.querySelectorAll('.bar-fill').forEach(bar => {
    ScrollTrigger.create({
      trigger: bar, start: 'top 85%',
      onEnter: () => { bar.style.width = bar.dataset.width + '%'; }
    });
  });

  // Stats gauges
  document.querySelectorAll('.rpm-gauge').forEach(gauge => {
    const fill = gauge.querySelector('.gauge-fill');
    ScrollTrigger.create({
      trigger: gauge, start: 'top 85%',
      onEnter: () => { fill.style.strokeDashoffset = 339 * 0.15; }
    });
  });

  // Counter animation
  document.querySelectorAll('.counter').forEach(counter => {
    ScrollTrigger.create({
      trigger: counter, start: 'top 85%',
      onEnter: () => {
        const target = parseInt(counter.dataset.target);
        const start = performance.now();
        function update(now) {
          const progress = Math.min((now - start) / 2000, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.floor(eased * target);
          if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
      },
      once: true
    });
  });

  // Reveal on scroll
  document.querySelectorAll('.service-card, .vision-card, .gallery-item, .contact-item, .more-service-item').forEach(el => {
    el.classList.add('reveal-up');
    ScrollTrigger.create({
      trigger: el, start: 'top 90%',
      onEnter: () => el.classList.add('revealed'),
    });
  });

  // ===================== SYMPTOM CHECKER =====================
  const selectedSymptoms = [];
  const symptomBtns = document.querySelectorAll('.symptom-btn');
  const step1 = document.getElementById('step-1');
  const step2 = document.getElementById('step-2');
  const selectedContainer = document.getElementById('selected-symptoms');
  const recommendedBox = document.getElementById('recommended-service');
  const checkerBack = document.getElementById('checker-back');
  const checkerWA = document.getElementById('checker-whatsapp');

  const symptomServiceMap = {
    'Strange noise while driving': { service: 'Suspension & Shock Absorber Check', desc: 'Noises often indicate worn suspension components, loose parts, or exhaust issues.' },
    'AC not cooling properly': { service: 'AC Repair & Gas Refilling', desc: 'Could be low refrigerant, a faulty compressor, or blocked condenser.' },
    'Car vibrating or shaking': { service: 'Suspension & Wheel Alignment', desc: 'Vibrations may stem from unbalanced wheels, worn shocks, or brake issues.' },
    'Engine overheating': { service: 'Cooling System Repair', desc: 'Check radiator, thermostat, water pump, and coolant levels immediately.' },
    'Brakes feel soft or noisy': { service: 'Brake Pads Replacement', desc: 'Worn pads, low fluid, or warped rotors. Needs immediate attention.' },
    'Oil leak under the car': { service: 'Oil Leak & Gasket Repair', desc: 'Leaks from valve cover, oil pan, or rear main seal need prompt repair.' },
    'Check engine light is on': { service: 'Computer Diagnostics', desc: 'OBD scan to identify fault codes and pinpoint the exact issue.' },
    'Steering feels heavy or loose': { service: 'Steering Rack & Power Steering Repair', desc: 'Could be low fluid, a failing pump, or worn steering components.' },
    "Car won't start": { service: 'Battery & Electrical Diagnostics', desc: 'Test battery, alternator, starter motor, and ignition system.' },
    'Gear shifting problems': { service: 'Transmission & Gearbox Repair', desc: 'Fluid check, solenoid test, or full gearbox inspection needed.' },
    'General service/checkup needed': { service: 'Full Car Service', desc: 'Oil change, filters, fluid top-up, brake check, and multi-point inspection.' },
    'Pre-purchase inspection needed': { service: 'Pre-Purchase Inspection', desc: 'Comprehensive mechanical, electrical, and body check before buying.' }
  };

  symptomBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('selected');
      const symptom = btn.dataset.symptom;
      if (btn.classList.contains('selected')) {
        if (selectedSymptoms.indexOf(symptom) === -1) selectedSymptoms.push(symptom);
      } else {
        const idx = selectedSymptoms.indexOf(symptom);
        if (idx > -1) selectedSymptoms.splice(idx, 1);
      }
    });
  });

  const nextBtn = document.createElement('button');
  nextBtn.className = 'btn btn-primary';
  nextBtn.style.marginTop = '20px';
  nextBtn.innerHTML = 'Get Recommendation <i class="fas fa-arrow-right"></i>';
  nextBtn.addEventListener('click', () => {
    if (selectedSymptoms.length === 0) {
      nextBtn.textContent = 'Please select at least one symptom';
      setTimeout(() => { nextBtn.innerHTML = 'Get Recommendation <i class="fas fa-arrow-right"></i>'; }, 2000);
      return;
    }
    showStep2();
  });
  step1.appendChild(nextBtn);

  function showStep2() {
    step1.classList.remove('active');
    step2.classList.add('active');
    selectedContainer.innerHTML = selectedSymptoms.map(s => `<span>${s}</span>`).join('');
    const primary = symptomServiceMap[selectedSymptoms[0]];
    recommendedBox.innerHTML = `<strong>${primary.service}</strong><p>${primary.desc}</p>`;
    const msg = `Hi, I'm contacting from your website.\n\nMy car has the following issues:\n${selectedSymptoms.map(s => '- ' + s).join('\n')}\n\nPlease advise on the next steps.`;
    const waUrl = `https://wa.me/971556449127?text=${encodeURIComponent(msg)}`;
    checkerWA.href = waUrl;
    checkerWA.onclick = function(e) { e.preventDefault(); window.open(waUrl, '_blank'); };
  }

  checkerBack.addEventListener('click', () => {
    step2.classList.remove('active');
    step1.classList.add('active');
  });

  // ===================== LIGHTBOX =====================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const galleryItems = document.querySelectorAll('.gallery-item img');
  let currentLightboxIndex = 0;
  const gallerySrcs = Array.from(galleryItems).map(img => img.src);

  galleryItems.forEach((img, i) => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => {
      currentLightboxIndex = i;
      lightboxImg.src = gallerySrcs[i];
      lightbox.classList.add('active');
    });
  });

  document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.classList.remove('active'));
  document.querySelector('.lightbox-prev').addEventListener('click', () => {
    currentLightboxIndex = (currentLightboxIndex - 1 + gallerySrcs.length) % gallerySrcs.length;
    lightboxImg.src = gallerySrcs[currentLightboxIndex];
  });
  document.querySelector('.lightbox-next').addEventListener('click', () => {
    currentLightboxIndex = (currentLightboxIndex + 1) % gallerySrcs.length;
    lightboxImg.src = gallerySrcs[currentLightboxIndex];
  });
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('active'); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') lightbox.classList.remove('active');
    if (e.key === 'ArrowLeft') document.querySelector('.lightbox-prev').click();
    if (e.key === 'ArrowRight') document.querySelector('.lightbox-next').click();
  });

  // ===================== SMOOTH SCROLL =====================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

});
