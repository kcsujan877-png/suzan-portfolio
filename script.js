/**
 * ==========================================================================
 * SUJAN KUMAR - ADVANCED SCROLL-BASED ANIMATION CONTROLLER
 * Powered by Lenis Smooth Scroll & GSAP ScrollTrigger
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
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
  // 3. SCROLL PROGRESS BAR & FLOATING BACK-TO-TOP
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

    // Update circular progress ring
    if (progressCircle) {
      const offset = 100 - progressPercent;
      progressCircle.style.strokeDashoffset = offset;
    }

    // Back to top button visibility
    if (backToTopBtn) {
      if (scrollY > 350) {
        backToTopBtn.classList.remove('opacity-0', 'pointer-events-none');
        backToTopBtn.classList.add('opacity-100', 'pointer-events-auto');
      } else {
        backToTopBtn.classList.add('opacity-0', 'pointer-events-none');
        backToTopBtn.classList.remove('opacity-100', 'pointer-events-auto');
      }
    }

    // Dynamic Header styling on scroll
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
  // 4.5 SCROLL-DRIVEN FRAME-BY-FRAME VIDEO SCRUBBING
  // --------------------------------------------------------------------------
  const video = document.getElementById('scroll-scrub-video');
  const videoTimeDisplay = document.getElementById('video-time-display');
  const videoScrubBar = document.getElementById('video-scrub-bar');
  const videoProgressPercent = document.getElementById('video-progress-percent');
  const videoFileInput = document.getElementById('video-file-input');
  const videoPlayerBox = document.getElementById('video-player-box');

  const caption1 = document.getElementById('video-caption-1');
  const caption2 = document.getElementById('video-caption-2');
  const caption3 = document.getElementById('video-caption-3');

  if (video) {
    // Ensure video is paused so scroll gesture controls playback exclusively
    video.pause();

    let videoDuration = 0;

    const setupVideoScroller = () => {
      videoDuration = video.duration || 10;
      if (isNaN(videoDuration) || videoDuration === 0) {
        videoDuration = 10; // default estimate
      }

      if (videoTimeDisplay) {
        videoTimeDisplay.textContent = `0.00s / ${videoDuration.toFixed(2)}s`;
      }

      // Kill any previous instance if re-initializing
      if (window.videoScrollTrigger) {
        window.videoScrollTrigger.kill();
      }

      window.videoScrollTrigger = ScrollTrigger.create({
        trigger: '#video-showcase',
        pin: true,
        scrub: 0.5,
        start: 'top top',
        end: '+=2000', // 2000px scroll duration for smooth scrubbing
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const targetTime = progress * videoDuration;

          // Smoothly seek video to target time if ready
          if (video.readyState >= 2) {
            video.currentTime = targetTime;
          }

          // Update timeline bar & labels
          if (videoScrubBar) {
            videoScrubBar.style.width = `${progress * 100}%`;
          }
          if (videoProgressPercent) {
            videoProgressPercent.textContent = `${Math.round(progress * 100)}%`;
          }
          if (videoTimeDisplay) {
            videoTimeDisplay.textContent = `${targetTime.toFixed(2)}s / ${videoDuration.toFixed(2)}s`;
          }

          // Orchestrate synchronized dynamic story captions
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
        },
      });
    };

    // If metadata already loaded
    if (video.readyState >= 1) {
      setupVideoScroller();
    } else {
      video.addEventListener('loadedmetadata', setupVideoScroller);
      video.addEventListener('canplaythrough', setupVideoScroller);
    }

    // Handle User Custom Video Upload
    if (videoFileInput) {
      videoFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          const fileURL = URL.createObjectURL(file);
          video.src = fileURL;
          video.load();
          video.addEventListener('loadedmetadata', () => {
            setupVideoScroller();
            ScrollTrigger.refresh();
          }, { once: true });
        }
      });
    }

    // Drag & Drop local video files directly onto the video player
    if (videoPlayerBox) {
      videoPlayerBox.addEventListener('dragover', (e) => {
        e.preventDefault();
        videoPlayerBox.classList.add('border-indigo-500', 'ring-4', 'ring-indigo-500/20');
      });

      videoPlayerBox.addEventListener('dragleave', () => {
        videoPlayerBox.classList.remove('border-indigo-500', 'ring-4', 'ring-indigo-500/20');
      });

      videoPlayerBox.addEventListener('drop', (e) => {
        e.preventDefault();
        videoPlayerBox.classList.remove('border-indigo-500', 'ring-4', 'ring-indigo-500/20');
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (file && file.type.startsWith('video/')) {
          const fileURL = URL.createObjectURL(file);
          video.src = fileURL;
          video.load();
          video.addEventListener('loadedmetadata', () => {
            setupVideoScroller();
            ScrollTrigger.refresh();
          }, { once: true });
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // 5. BENTO GRID SCROLL ENTRANCE ANIMATION
  // --------------------------------------------------------------------------
  const bentoCards = document.querySelectorAll('.bento-card');
  bentoCards.forEach((card, index) => {
    gsap.fromTo(
      card,
      { opacity: 0, y: 50, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // --------------------------------------------------------------------------
  // 6. SKILLS CATEGORIES & PROGRESS BARS ANIMATION
  // --------------------------------------------------------------------------
  const skillCards = document.querySelectorAll('.skill-category-card');
  skillCards.forEach((card, index) => {
    gsap.fromTo(
      card,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        delay: index * 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#skills',
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // Animate skill progress bars on scroll
  ScrollTrigger.create({
    trigger: '#skills',
    start: 'top 70%',
    onEnter: () => {
      document.querySelectorAll('.skill-progress').forEach((bar) => {
        const targetProgress = bar.getAttribute('data-progress') || '80%';
        bar.style.width = targetProgress;
      });
    },
    onLeaveBack: () => {
      document.querySelectorAll('.skill-progress').forEach((bar) => {
        bar.style.width = '0%';
      });
    },
  });

  // --------------------------------------------------------------------------
  // 7. PINNED HORIZONTAL SCROLL FOR FEATURED PROJECTS
  // --------------------------------------------------------------------------
  const projectsTrack = document.getElementById('projects-track');
  const projectCounter = document.getElementById('project-counter');
  const projectCards = document.querySelectorAll('.project-slide-card');
  const totalCards = projectCards.length;

  if (projectsTrack && projectCards.length > 0) {
    const getScrollDistance = () => {
      return -(projectsTrack.scrollWidth - window.innerWidth + 120);
    };

    const horizontalTween = gsap.to(projectsTrack, {
      x: getScrollDistance,
      ease: 'none',
      scrollTrigger: {
        trigger: '.projects-pin-section',
        pin: true,
        scrub: 1,
        start: 'top top',
        end: () => `+=${projectsTrack.scrollWidth - window.innerWidth + 300}`,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          // Update project indicator counter (e.g. 01 / 04, 02 / 04)
          const currentIndex = Math.min(
            totalCards,
            Math.max(1, Math.ceil(self.progress * totalCards))
          );
          if (projectCounter) {
            projectCounter.textContent = `0${currentIndex} / 0${totalCards}`;
          }
        },
      },
    });

    // Parallax tilt on hover for project art preview
    projectCards.forEach((card) => {
      const art = card.querySelector('.project-card-inner');
      if (art) {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          gsap.to(art, {
            rotationY: x * 0.03,
            rotationX: -y * 0.03,
            transformPerspective: 1000,
            ease: 'power1.out',
            duration: 0.4,
          });
        });

        card.addEventListener('mouseleave', () => {
          gsap.to(art, {
            rotationY: 0,
            rotationX: 0,
            ease: 'power2.out',
            duration: 0.6,
          });
        });
      }
    });
  }

  // --------------------------------------------------------------------------
  // 8. EXPERIENCE TIMELINE SVG LINE DRAWING ON SCROLL
  // --------------------------------------------------------------------------
  const timelineLine = document.getElementById('timeline-progress-line');
  if (timelineLine) {
    // Animate timeline line drawing down through scroll
    gsap.fromTo(
      timelineLine,
      { strokeDashoffset: 1000, strokeDasharray: 1000 },
      {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#experience',
          start: 'top 65%',
          end: 'bottom 80%',
          scrub: true,
        },
      }
    );
  }

  // Stagger reveal of timeline items and nodes
  const timelineItems = document.querySelectorAll('.timeline-item');
  timelineItems.forEach((item) => {
    gsap.fromTo(
      item,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // --------------------------------------------------------------------------
  // 9. SCROLL-TRIGGERED STATS COUNTER ANIMATION
  // --------------------------------------------------------------------------
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsTriggered = false;

  ScrollTrigger.create({
    trigger: '#stats',
    start: 'top 80%',
    onEnter: () => {
      if (statsTriggered) return;
      statsTriggered = true;

      statNumbers.forEach((stat) => {
        const target = parseInt(stat.getAttribute('data-target'), 10) || 0;
        const countObj = { val: 0 };
        gsap.to(countObj, {
          val: target,
          duration: 2.2,
          ease: 'power2.out',
          onUpdate: () => {
            stat.textContent = Math.floor(countObj.val);
          },
        });
      });
    },
  });

  // --------------------------------------------------------------------------
  // 10. ACTIVE NAVBAR LINK HIGHLIGHTING ON SCROLL
  // --------------------------------------------------------------------------
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const highlightNav = () => {
    const scrollPosition = window.scrollY + 200;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (
        scrollPosition >= sectionTop &&
        scrollPosition < sectionTop + sectionHeight
      ) {
        navLinks.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', highlightNav, { passive: true });

  // --------------------------------------------------------------------------
  // 11. CUSTOM GLOW CURSOR WITH SMOOTH LERP (DESKTOP)
  // --------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursor-dot');
  const cursorOutline = document.getElementById('cursor-outline');

  if (cursorDot && cursorOutline && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outlineX = mouseX;
    let outlineY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    const animateCursor = () => {
      outlineX += (mouseX - outlineX) * 0.15;
      outlineY += (mouseY - outlineY) * 0.15;

      cursorOutline.style.left = `${outlineX}px`;
      cursorOutline.style.top = `${outlineY}px`;

      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Expand cursor on interactive hoverables
    const hoverables = document.querySelectorAll('a, button, input, textarea, .glass-card, .bento-card');
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursorOutline.classList.add('cursor-hover');
      });
      el.addEventListener('mouseleave', () => {
        cursorOutline.classList.remove('cursor-hover');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 12. DARK / LIGHT THEME TOGGLE WITH LOCALSTORAGE
  // --------------------------------------------------------------------------
  const themeToggleBtn = document.getElementById('theme-toggle');
  const htmlRoot = document.documentElement;

  // Initialize theme from storage or system preference
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light') {
    htmlRoot.classList.remove('dark');
    htmlRoot.classList.add('light');
  } else {
    htmlRoot.classList.add('dark');
    htmlRoot.classList.remove('light');
  }

  const updateThemeIcons = () => {
    const isDark = htmlRoot.classList.contains('dark');
    const darkIcon = document.querySelector('.dark-icon');
    const lightIcon = document.querySelector('.light-icon');

    if (darkIcon && lightIcon) {
      if (isDark) {
        darkIcon.classList.remove('hidden');
        lightIcon.classList.add('hidden');
      } else {
        darkIcon.classList.add('hidden');
        lightIcon.classList.remove('hidden');
      }
    }
  };

  updateThemeIcons();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = htmlRoot.classList.contains('dark');
      if (isDark) {
        htmlRoot.classList.remove('dark');
        htmlRoot.classList.add('light');
        localStorage.setItem('portfolio-theme', 'light');
      } else {
        htmlRoot.classList.add('dark');
        htmlRoot.classList.remove('light');
        localStorage.setItem('portfolio-theme', 'dark');
      }
      updateThemeIcons();
    });
  }

  // --------------------------------------------------------------------------
  // 13. MOBILE DRAWER TOGGLE
  // --------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  // --------------------------------------------------------------------------
  // 14. COPY EMAIL TO CLIPBOARD WITH TOAST FEEDBACK
  // --------------------------------------------------------------------------
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const emailTextEl = document.getElementById('email-text');

  if (copyEmailBtn && emailTextEl) {
    copyEmailBtn.addEventListener('click', () => {
      const email = emailTextEl.textContent.trim();
      navigator.clipboard.writeText(email).then(() => {
        const originalIcon = copyEmailBtn.innerHTML;
        copyEmailBtn.innerHTML = '<i data-lucide="check" class="w-4 h-4 text-emerald-400"></i>';
        if (window.lucide) lucide.createIcons();
        setTimeout(() => {
          copyEmailBtn.innerHTML = originalIcon;
          if (window.lucide) lucide.createIcons();
        }, 2000);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 15. INTERACTIVE CONTACT FORM SUBMISSION
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const formToast = document.getElementById('form-toast');
  const submitBtn = document.getElementById('submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          Sending...
        `;
      }

      // Simulate network request
      setTimeout(() => {
        if (formToast) {
          formToast.classList.remove('hidden');
          gsap.fromTo(formToast, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
        }

        contactForm.reset();

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Message Sent!</span> <i data-lucide="check" class="w-4 h-4 text-emerald-300"></i>';
          if (window.lucide) lucide.createIcons();

          setTimeout(() => {
            submitBtn.innerHTML = '<span>Send Message</span> <i data-lucide="send" class="w-4 h-4"></i>';
            if (window.lucide) lucide.createIcons();
            if (formToast) formToast.classList.add('hidden');
          }, 4000);
        }
      }, 1000);
    });
  }

  // Refresh ScrollTrigger when images or fonts load
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
});
