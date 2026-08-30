/**
 * ==========================================================================
 * SUJAN KUMAR - ADVANCED SCROLL-BASED ANIMATION CONTROLLER
 * Powered by Lenis Smooth Scroll & GSAP ScrollTrigger
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons Safely
  if (window.lucide) {
    lucide.createIcons();
  }

  // Register GSAP Plugins
  gsap.registerPlugin(ScrollTrigger);

  // --------------------------------------------------------------------------
  // 2. LENIS MOMENTUM SMOOTH SCROLL INTEGRATION
  // --------------------------------------------------------------------------
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
    infinite: false,
  });

  // Sync Lenis with GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || !targetId) return;
      
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        
        // Close mobile menu if open
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
        }

        lenis.scrollTo(targetEl, {
          offset: targetId === '#hero' ? 0 : -80,
          duration: 1.4,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
    });
  });

  // --------------------------------------------------------------------------
  // 3. SCROLL PROGRESS BAR & HEADER TUNING
  // --------------------------------------------------------------------------
  const progressBar = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');
  const progressCircle = document.getElementById('scroll-progress-circle');
  const mainHeader = document.getElementById('main-header');

  const updateScrollProgress = () => {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (scrollY / maxScroll) : 0;
    const progressPercent = Math.min(100, Math.max(0, progress * 100));

    // Update top progress bar
    if (progressBar) {
      progressBar.style.width = `${progressPercent}%`;
    }

    // Update circular progress ring safely if exists
    if (progressCircle) {
      const offset = 100 - progressPercent;
      progressCircle.style.strokeDashoffset = offset;
    }

    // Back to top button visibility handle safely if exists
    if (backToTopBtn) {
      if (scrollY > 350) {
        backToTopBtn.classList.remove('opacity-0', 'pointer-events-none');
        backToTopBtn.classList.add('opacity-100', 'pointer-events-auto');
      } else {
        backToTopBtn.classList.add('opacity-0', 'pointer-events-none');
        backToTopBtn.classList.remove('opacity-100', 'pointer-events-auto');
      }
    }

    // Dynamic Header padding optimization on scroll
    if (mainHeader) {
      if (scrollY > 60) {
        mainHeader.classList.add('py-2');
        mainHeader.classList.remove('py-4');
      } else {
        mainHeader.classList.add('py-4');
        mainHeader.classList.remove('py-2');
      }
    }
  };

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      lenis.scrollTo(0, { duration: 1.5 });
    });
  }

  // --------------------------------------------------------------------------
  // 4. HERO SECTION ENTRANCE & SCROLL PARALLAX
  // --------------------------------------------------------------------------
  // Entrance Stagger Timeline
  const heroTL = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } });
  
  heroTL.fromTo(
    '.hero-anim',
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, stagger: 0.15, delay: 0.2 }
  );

  // Parallax floating badges & orbs on scroll
  const parallaxBadges = document.querySelectorAll('.parallax-badge, .parallax-orb');
  parallaxBadges.forEach((el) => {
    const speed = parseFloat(el.getAttribute('data-speed')) || 0.2;
    gsap.to(el, {
      y: () => `${speed * 400}px`,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });
  });

  // Hero main content fade-out and blur on scroll
  gsap.to('.hero-content', {
    opacity: 0,
    y: -80,
    filter: 'blur(10px)',
    ease: 'power2.in',
    scrollTrigger: {
      trigger: '#hero',
      start: '30% top',
      end: 'bottom top',
      scrub: 1,
    },
  });

  // --------------------------------------------------------------------------
  // 5. SCROLL-DRIVEN FRAME-BY-FRAME VIDEO SCRUBBING (FIXED AND ARMORED)
  // --------------------------------------------------------------------------
  const video = document.getElementById('scroll-scrub-video');
  const videoTimeDisplay = document.getElementById('video-time-display');
  const videoScrubBar = document.getElementById('video-scrub-bar');
  const videoProgressPercent = document.getElementById('video-progress-percent');

  const caption1 = document.getElementById('video-caption-1');
  const caption2 = document.getElementById('video-caption-2');
  const caption3 = document.getElementById('video-caption-3');

  if (video) {
    // Force pause so scroll controller controls playback exclusively
    video.pause();

    const setupVideoScroller = () => {
      let videoDuration = video.duration;
      
      // Fallback condition if browser delays duration parsing
      if (isNaN(videoDuration) || videoDuration === 0) {
        videoDuration = 10; 
      }

      if (videoTimeDisplay) {
        videoTimeDisplay.textContent = `0.00s / ${videoDuration.toFixed(2)}s`;
      }

      // Kill any previous ScrollTrigger instance on hot reload to avoid leaks
      if (window.videoScrollTrigger) {
        window.videoScrollTrigger.kill();
      }

      window.videoScrollTrigger = ScrollTrigger.create({
        trigger: '#video-showcase',
        pin: true,
        scrub: 0.5,
        start: 'top top',
        end: '+=2000', // 2000px scroll length for silky smooth scrubbing
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const targetTime = progress * videoDuration;

          // Smoothly seek video timeline frame if track data is available
          if (video.readyState >= 2) {
            video.currentTime = targetTime;
          }

          // Real-time timeline bar styling updates
          if (videoScrubBar) {
            videoScrubBar.style.width = `${progress * 100}%`;
          }
          if (videoProgressPercent) {
            videoProgressPercent.textContent = `${Math.round(progress * 100)}%`;
          }
          if (videoTimeDisplay) {
            videoTimeDisplay.textContent = `${targetTime.toFixed(2)}s / ${videoDuration.toFixed(2)}s`;
          }

          // Orchestrate synchronized dynamic story captions flawlessly
          if (caption1 && caption2 && caption3) {
            if (progress < 0.33) {
              caption1.classList.add('active');
              caption2.classList.remove('active');
              caption3.classList.remove('active');
            } else if (progress >= 0.33 && progress < 0.66) {
              caption1.classList.remove('active');
              caption2.classList.add('active');
              caption3.classList.remove('active');
            } else {
              caption1.classList.remove('active');
              caption2.classList.remove('active');
              caption3.classList.add('active');
            }
          }
        }
      });
    };

    // Prevent freezing by handling loading async states perfectly
    video.addEventListener('loadedmetadata', setupVideoScroller);
    if (video.readyState >= 1) {
      setupVideoScroller();
    }
  }
});
