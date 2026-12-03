/**
 * 2026 Next-Gen Master Controller - Single Screen Application
 * Coordinates:
 * - Single-Screen Immersive Viewport & 13 Cinematic Occasion Scenes
 * - 5-Second Automated Smooth Scene Carousel with Luxury Progress Bar
 * - Dynamic Climate & Living Sky Integration (Rotating Sun, Moon, Stars, Volumetric Fog)
 * - Romantic Ambient Music Engine & Sound Crossfader
 * - Multilingual Switcher (Telugu, English, Hindi)
 * - Mobile Touch Swipe & Keyboard Navigation
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Multilingual Engine
    if (window.weddingI18n) {
        window.weddingI18n.applyLanguage(window.weddingI18n.currentLang);
    }

    // 2. Initialize 2026 Atmosphere & Living Sky Canvas
    const atmosphere = new NextGenAtmosphereEngine();
    window.atmosphereEngine = atmosphere;

    // 3. Initialize Sacred Particle Engine (Akshantalu Physics)
    const particles = new SacredParticleEngine('sacred-canvas');
    window.particles = particles;

    // 4. Initialize Live Subha Muhurtham Countdown
    const countdown = new MuhurthamCountdown();
    window.muhurthamCountdown = countdown;

    // 5. Sound & Music Engine
    const sound = window.modernSoundEngine;

    // ==========================================================================
    // 6. SINGLE-SCREEN APPLICATION CONTROLLER (5s AUTO-ADVANCE & SMOOTH 3D TRANSITIONS)
    // ==========================================================================
    class SingleScreenApp {
        constructor(atmosphere, sound, particles) {
            this.atmosphere = atmosphere;
            this.sound = sound;
            this.particles = particles;

            this.scenes = Array.from(document.querySelectorAll('.app-scene'));
            this.totalScenes = this.scenes.length;
            this.currentIndex = 0;
            this.isAutoPlaying = true;
            this.slideDuration = 5000; // 5 seconds
            this.timer = null;
            this.startTime = 0;
            this.remainingTime = this.slideDuration;
            this.isPaused = false;
            this.isTransitioning = false;

            // DOM Elements
            this.progressBarContainer = document.getElementById('story-progress-bar-container');
            this.bottomDockInner = document.getElementById('dock-inner-glass');
            this.autoplayBtn = document.getElementById('app-autoplay-toggle');
            this.playIcon = document.getElementById('hud-play-icon');
            this.playText = document.getElementById('hud-play-text');
            this.counterEl = document.getElementById('hud-scene-counter');
            this.prevBtn = document.getElementById('app-nav-prev');
            this.nextBtn = document.getElementById('app-nav-next');
            this.stage = document.getElementById('app-stage');

            // 12 Scenes Metadata (Icons & Names)
            this.showerHandTimer = null;
            this.sceneMeta = [
                { name: "Couple", icon: "assets/images/varun_alekhya_hero.jpg", type: "image" },
                { name: "Muhurtham", icon: "assets/images/varun_alekhya_couple.jpg", type: "image" },
                { name: "Pellikoduku", icon: "assets/images/varun_pellikoduku.jpg", type: "image" },
                { name: "Pellikuturu", icon: "assets/images/alekhya_pellikuthuru.jpg", type: "image" },
                { name: "Mehandi", icon: "assets/images/varun_alekhya_mehandi.jpg", type: "image" },
                { name: "Haldi", icon: "assets/images/varun_alekhya_haldi.jpg", type: "image" },
                { name: "Sangeet", icon: "assets/images/varun_alekhya_sangeet.jpg", type: "image" },
                { name: "Reception", icon: "assets/images/varun_alekhya_reception.jpg", type: "image" },
                { name: "Pelli", icon: "assets/images/varun_alekhya_pelli.jpg", type: "image" },
                { name: "Vratham", icon: "assets/images/timeline/event_9_satyanarayana_vratham.png", type: "image" },
                { name: "Venue", icon: "🏛️", type: "emoji" },
                { name: "Blessings", icon: "🌸", type: "emoji" }
            ];

            this.init();
        }

        init() {
            if (this.totalScenes === 0) return;

            this.buildStoryProgressBar();
            this.buildBottomDock();
            this.attachEventListeners();

            // Set initial state
            this.goToScene(0, 'init');
        }

        buildStoryProgressBar() {
            if (!this.progressBarContainer) return;
            this.progressBarContainer.innerHTML = '';

            this.progressSegments = [];
            for (let i = 0; i < this.totalScenes; i++) {
                const seg = document.createElement('div');
                seg.className = 'story-progress-segment';
                seg.setAttribute('data-seg-idx', i);
                seg.title = `Jump to ${this.sceneMeta[i]?.name || 'Scene ' + (i + 1)}`;

                const fill = document.createElement('div');
                fill.className = 'story-progress-fill';
                seg.appendChild(fill);

                seg.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.goToScene(i, i > this.currentIndex ? 'next' : 'prev');
                });

                this.progressBarContainer.appendChild(seg);
                this.progressSegments.push(seg);
            }
        }

        buildBottomDock() {
            if (!this.bottomDockInner) return;
            this.bottomDockInner.innerHTML = '';

            this.dockItems = [];
            for (let i = 0; i < this.totalScenes; i++) {
                const item = document.createElement('button');
                item.className = 'dock-item' + (i === 0 ? ' dock-active' : '');
                item.setAttribute('data-dock-idx', i);
                item.setAttribute('data-tooltip', this.sceneMeta[i]?.name || `Scene ${i + 1}`);
                item.setAttribute('aria-label', `Navigate to ${this.sceneMeta[i]?.name || 'Scene ' + (i + 1)}`);

                const meta = this.sceneMeta[i];
                if (meta && meta.type === 'image') {
                    const img = document.createElement('img');
                    img.src = meta.icon;
                    img.alt = meta.name;
                    img.loading = 'lazy';
                    item.appendChild(img);
                } else {
                    item.textContent = (meta && meta.icon) || String(i + 1);
                }

                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.goToScene(i, i > this.currentIndex ? 'next' : 'prev');
                });

                this.bottomDockInner.appendChild(item);
                this.dockItems.push(item);
            }
        }

        attachEventListeners() {
            // Previous & Next Lateral Buttons
            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.goToScene(this.currentIndex - 1, 'prev');
                });
            }
            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.goToScene(this.currentIndex + 1, 'next');
                });
            }

            // Autoplay Play/Pause Toggle Pill
            if (this.autoplayBtn) {
                this.autoplayBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.togglePlayPause();
                });
            }

            // Vratham Mandapam Minimize / Expand Toggle
            const vrathamBgBtn = document.getElementById('vratham-view-bg-btn');
            const vrathamScene = document.getElementById('scene-varatham');
            const vrathamCardEl = document.querySelector('.card-vratham');
            if (vrathamBgBtn) {
                vrathamBgBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const card = document.querySelector('.card-vratham');
                    if (card) {
                        const isMin = card.classList.toggle('vratham-card-minimized');
                        card.classList.remove('vratham-card-dimmed');
                        vrathamBgBtn.setAttribute('aria-pressed', isMin ? 'true' : 'false');
                        const btnText = vrathamBgBtn.querySelector('.btn-text');
                        if (btnText) {
                            const key = isMin ? 'varViewBackdropExpand' : 'varViewBackdrop';
                            btnText.setAttribute('data-i18n', key);
                            btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get(key)) || (isMin ? 'Expand Details' : 'View Mandapam');
                        }
                        const btnIcon = vrathamBgBtn.querySelector('.btn-icon');
                        if (btnIcon) btnIcon.textContent = isMin ? '🔍' : '👁️';
                    }
                });
            }
            if (vrathamScene) {
                vrathamScene.addEventListener('click', (e) => {
                    const card = document.querySelector('.card-vratham');
                    if (card && (card.classList.contains('vratham-card-minimized') || card.classList.contains('vratham-card-dimmed'))) {
                        card.classList.remove('vratham-card-minimized', 'vratham-card-dimmed');
                        if (vrathamBgBtn) {
                            vrathamBgBtn.setAttribute('aria-pressed', 'false');
                            const btnText = vrathamBgBtn.querySelector('.btn-text');
                            if (btnText) {
                                btnText.setAttribute('data-i18n', 'varViewBackdrop');
                                btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get('varViewBackdrop')) || 'View Mandapam';
                            }
                            const btnIcon = vrathamBgBtn.querySelector('.btn-icon');
                            if (btnIcon) btnIcon.textContent = '👁️';
                        }
                    }
                });
            }
            if (vrathamCardEl) {
                vrathamCardEl.addEventListener('click', (e) => {
                    if (vrathamCardEl.classList.contains('vratham-card-minimized')) {
                        e.stopPropagation();
                        vrathamCardEl.classList.remove('vratham-card-minimized', 'vratham-card-dimmed');
                        if (vrathamBgBtn) {
                            vrathamBgBtn.setAttribute('aria-pressed', 'false');
                            const btnText = vrathamBgBtn.querySelector('.btn-text');
                            if (btnText) {
                                btnText.setAttribute('data-i18n', 'varViewBackdrop');
                                btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get('varViewBackdrop')) || 'View Mandapam';
                            }
                            const btnIcon = vrathamBgBtn.querySelector('.btn-icon');
                            if (btnIcon) btnIcon.textContent = '👁️';
                        }
                    }
                });
            }
            // Raaga Convention Venue Minimize / Expand Toggle
            const venueBgBtn = document.getElementById('venue-view-bg-btn');
            const venueScene = document.getElementById('scene-venue');
            if (venueBgBtn) {
                venueBgBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const card = document.querySelector('.card-venue');
                    if (card) {
                        const isMin = card.classList.toggle('venue-card-minimized');
                        card.classList.toggle('venue-card-dimmed', isMin);
                        venueBgBtn.setAttribute('aria-pressed', isMin ? 'true' : 'false');
                        const btnText = venueBgBtn.querySelector('.btn-text');
                        if (btnText) {
                            const key = isMin ? 'venueViewBtnExpand' : 'venueViewBtn';
                            btnText.setAttribute('data-i18n', key);
                            btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get(key)) || (isMin ? 'Expand Details' : 'View Venue');
                        }
                        const btnIcon = venueBgBtn.querySelector('.btn-icon');
                        if (btnIcon) btnIcon.textContent = isMin ? '🔍' : '🏛️';
                    }
                });
            }
            if (venueScene) {
                venueScene.addEventListener('click', (e) => {
                    const card = document.querySelector('.card-venue');
                    if (card && (card.classList.contains('venue-card-minimized') || card.classList.contains('venue-card-dimmed'))) {
                        card.classList.remove('venue-card-minimized', 'venue-card-dimmed');
                        if (venueBgBtn) {
                            venueBgBtn.setAttribute('aria-pressed', 'false');
                            const btnText = venueBgBtn.querySelector('.btn-text');
                            if (btnText) {
                                btnText.setAttribute('data-i18n', 'venueViewBtn');
                                btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get('venueViewBtn')) || 'View Venue';
                            }
                            const btnIcon = venueBgBtn.querySelector('.btn-icon');
                            if (btnIcon) btnIcon.textContent = '🏛️';
                        }
                    }
                });
            }

            // Family Compliments Screen Minimize / Expand Toggle
            const familyBgBtn = document.getElementById('family-view-bg-btn');
            const familyScene = document.getElementById('scene-family');
            if (familyBgBtn) {
                familyBgBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const card = document.querySelector('.family-luxury-card');
                    if (card) {
                        const isMin = card.classList.toggle('family-card-minimized');
                        card.classList.toggle('family-card-dimmed', isMin);
                        document.body.classList.toggle('family-view-expanded', isMin);
                        familyBgBtn.setAttribute('aria-pressed', isMin ? 'true' : 'false');
                        const btnText = familyBgBtn.querySelector('.btn-text') || familyBgBtn;
                        const key = isMin ? 'familyViewBtnExpand' : 'familyViewBtn';
                        btnText.setAttribute('data-i18n', key);
                        btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get(key)) || (isMin ? 'Expand Details' : 'View Family Photo');
                    }
                });
            }
            if (familyScene) {
                familyScene.addEventListener('click', (e) => {
                    const card = document.querySelector('.family-luxury-card');
                    if (card && (card.classList.contains('family-card-minimized') || card.classList.contains('family-card-dimmed'))) {
                        card.classList.remove('family-card-minimized', 'family-card-dimmed');
                        document.body.classList.remove('family-view-expanded');
                        if (familyBgBtn) {
                            familyBgBtn.setAttribute('aria-pressed', 'false');
                            const btnText = familyBgBtn.querySelector('.btn-text') || familyBgBtn;
                            btnText.setAttribute('data-i18n', 'familyViewBtn');
                            btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get('familyViewBtn')) || 'View Family Photo';
                        }
                    }
                });
            }


            // Mouse hover pause on active ceremony reading cards (resumes on mouseleave)
            if (this.stage) {
                const handlePointerIn = (e) => {
                    if (e && e.target && e.target.closest && e.target.closest('.luxury-glass-card')) {
                        if (this.isAutoPlaying && !this.isPaused) {
                            this.pauseTimer();
                        }
                    }
                };

                const handlePointerOut = (e) => {
                    if (this.isAutoPlaying && this.isPaused) {
                        this.resumeTimer();
                    }
                };

                this.stage.addEventListener('mouseover', handlePointerIn);
                this.stage.addEventListener('mouseleave', handlePointerOut);
            }

            // Mobile Touch Swipe Navigation
            let touchStartX = 0;
            let touchStartY = 0;
            window.addEventListener('touchstart', (e) => {
                if (e.touches && e.touches[0]) {
                    touchStartX = e.touches[0].clientX;
                    touchStartY = e.touches[0].clientY;
                }
            }, { passive: true });

            window.addEventListener('touchend', (e) => {
                const welcomeOverlay = document.getElementById('earphone-plug-modal-overlay');
                if (welcomeOverlay && !welcomeOverlay.classList.contains('notice-dismissed')) return;
                if (!e.changedTouches || !e.changedTouches[0]) return;
                const deltaX = e.changedTouches[0].clientX - touchStartX;
                const deltaY = e.changedTouches[0].clientY - touchStartY;

                // Detect horizontal swipe if deltaX is dominant and exceeds 45px
                if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 45) {
                    if (deltaX < 0) {
                        // Swipe Left -> Next
                        this.goToScene(this.currentIndex + 1, 'next');
                    } else {
                        // Swipe Right -> Prev
                        this.goToScene(this.currentIndex - 1, 'prev');
                    }
                }
            }, { passive: true });

            // Keyboard Navigation (Arrow Keys & Space)
            window.addEventListener('keydown', (e) => {
                const welcomeOverlay = document.getElementById('earphone-plug-modal-overlay');
                if (welcomeOverlay && !welcomeOverlay.classList.contains('notice-dismissed')) return;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    this.goToScene(this.currentIndex + 1, 'next');
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    this.goToScene(this.currentIndex - 1, 'prev');
                } else if (e.key === ' ') {
                    e.preventDefault();
                    this.togglePlayPause();
                }
            });
        }

        scheduleShowerHandHint(delayMs = 1000) {
            if (this.showerHandTimer) {
                clearTimeout(this.showerHandTimer);
                this.showerHandTimer = null;
            }
            const handHint = document.getElementById('shower-hand-click-hint');
            if (handHint) {
                handHint.classList.remove('shower-hand-visible');
            }

            // Scene index 11 is the last Compliments Card (#scene-family)
            if (this.currentIndex === 11) {
                this.showerHandTimer = setTimeout(() => {
                    if (this.currentIndex === 11) {
                        const hint = document.getElementById('shower-hand-click-hint');
                        if (hint) {
                            hint.classList.add('shower-hand-visible');
                        }
                    }
                }, delayMs);
            }
        }

        goToScene(targetIndex, direction = 'next') {
            const nextIdx = (targetIndex + this.totalScenes) % this.totalScenes;
            if (direction !== 'init' && nextIdx === this.currentIndex && this.isTransitioning) return;

            this.isTransitioning = true;
            clearTimeout(this.timer);

            const prevIdx = this.currentIndex;
            const currentScene = this.scenes[prevIdx];
            const nextScene = this.scenes[nextIdx];

            // Animate exit of current scene
            if (currentScene && direction !== 'init') {
                currentScene.classList.remove('scene-active');
                currentScene.classList.remove('scene-exit-prev', 'scene-exit-next');
                currentScene.classList.add(direction === 'next' ? 'scene-exit-prev' : 'scene-exit-next');
                setTimeout(() => {
                    currentScene.classList.remove('scene-exit-prev', 'scene-exit-next');
                }, 650);
            }

            // Animate entrance of target scene
            if (nextScene) {
                nextScene.classList.remove('scene-exit-prev', 'scene-exit-next');
                nextScene.classList.add('scene-active');
            }

            this.currentIndex = nextIdx;
            // Reset vratham minimize state when navigating away
            if (nextIdx !== 9) {
                const vrathamCard = document.querySelector('.card-vratham');
                if (vrathamCard) vrathamCard.classList.remove('vratham-card-minimized', 'vratham-card-dimmed');
                const vrBtn = document.getElementById('vratham-view-bg-btn');
                if (vrBtn) {
                    vrBtn.setAttribute('aria-pressed', 'false');
                    const btnText = vrBtn.querySelector('.btn-text');
                    if (btnText) {
                        btnText.setAttribute('data-i18n', 'varViewBackdrop');
                        btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get('varViewBackdrop')) || 'View Mandapam';
                    }
                    const btnIcon = vrBtn.querySelector('.btn-icon');
                    if (btnIcon) btnIcon.textContent = '👁️';
                }
            }
            // Reset venue minimize state when navigating away
            if (nextIdx !== 10) {
                const venueCard = document.querySelector('.card-venue');
                if (venueCard) venueCard.classList.remove('venue-card-minimized', 'venue-card-dimmed');
                const vBtn = document.getElementById('venue-view-bg-btn');
                if (vBtn) {
                    vBtn.setAttribute('aria-pressed', 'false');
                    const btnText = vBtn.querySelector('.btn-text');
                    if (btnText) {
                        btnText.setAttribute('data-i18n', 'venueViewBtn');
                        btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get('venueViewBtn')) || 'View Venue';
                    }
                    const btnIcon = vBtn.querySelector('.btn-icon');
                    if (btnIcon) btnIcon.textContent = '🏛️';
                }
            }
            // Reset family minimize state when navigating away
            if (nextIdx !== 11) {
                document.body.classList.remove('family-view-expanded');
                const familyCard = document.querySelector('.family-luxury-card');
                if (familyCard) familyCard.classList.remove('family-card-minimized', 'family-card-dimmed');
                const fBtn = document.getElementById('family-view-bg-btn');
                if (fBtn) {
                    fBtn.setAttribute('aria-pressed', 'false');
                    const btnText = fBtn.querySelector('.btn-text') || fBtn;
                    btnText.setAttribute('data-i18n', 'familyViewBtn');
                    btnText.innerHTML = (window.weddingI18n && window.weddingI18n.get('familyViewBtn')) || 'View Family Photo';
                }
            }
            this.scheduleShowerHandHint(1000);
            // Expand stage width for all 9 Diptych Ceremony Showcase Scenes (Scenes 0 through 8: Hero, Muhurtham, Pellikoduku, Pellikuturu, Mehandi, Haldi, Sangeet, Reception, Pelli)
            if (this.stage) {
                this.stage.classList.toggle('stage-hero-active', nextIdx >= 0 && nextIdx <= 8);
                this.stage.classList.toggle('stage-vratham-active', false);
            }

            // 1. Sync Climate & Atmosphere Engine
            const targetMood = nextScene ? (nextScene.getAttribute('data-climate') || 'morning-sun') : 'morning-sun';
            if (this.atmosphere) {
                this.atmosphere.setClimate(targetMood);
            }
            if (this.sound) {
                this.sound.setMood(targetMood);
            }
            if (this.particles) {
                this.particles.setTheme(targetMood);
            }

            // In Scene 12 (Compliments Screen), deactivate default celestial sun/moon to show family portrait
            const cSun = document.getElementById('celestial-sun');
            const cMoon = document.getElementById('celestial-moon');
            if (this.currentIndex === 11 || this.currentIndex === 12) {
                if (cSun) cSun.classList.remove('celestial-active');
                if (cMoon) cMoon.classList.remove('celestial-active');
            }

            // 2. Update Scene Counter Pill
            if (this.counterEl) {
                const currentFormatted = String(this.currentIndex + 1).padStart(2, '0');
                const totalFormatted = String(this.totalScenes).padStart(2, '0');
                this.counterEl.textContent = `${currentFormatted} / ${totalFormatted}`;
            }

            // 3. Update Story Progress Bar
            this.updateProgressBar();

            // 4. Update Bottom Dock Active Item & Auto-Scroll
            this.updateBottomDock();

            // 5. Trigger Auto-Slide Timer if enabled
            this.remainingTime = this.slideDuration;
            if (this.isAutoPlaying) {
                // If cursor is already hovering over stage or active card, pause immediately!
                const isHovered = (this.stage && this.stage.matches(':hover')) ||
                                  (document.querySelector('.app-scene.scene-active') && document.querySelector('.app-scene.scene-active').matches(':hover'));
                if (isHovered) {
                    this.pauseTimer(true);
                } else {
                    this.isPaused = false;
                    this.startTimer(this.slideDuration);
                }
            }

            setTimeout(() => {
                this.isTransitioning = false;
            }, 550);
        }

        updateProgressBar() {
            if (!this.progressSegments) return;

            this.progressSegments.forEach((seg, idx) => {
                seg.classList.remove('segment-active', 'segment-done', 'progress-animating', 'segment-paused');
                const fill = seg.querySelector('.story-progress-fill');

                if (idx < this.currentIndex) {
                    seg.classList.add('segment-done');
                    if (fill) fill.style.width = '100%';
                } else if (idx === this.currentIndex) {
                    seg.classList.add('segment-active');
                    if (fill) fill.style.width = '0%';
                    // Reflow to restart CSS keyframe animation
                    void seg.offsetWidth;
                    if (this.isAutoPlaying && !this.isPaused) {
                        seg.classList.add('progress-animating');
                    }
                } else {
                    if (fill) fill.style.width = '0%';
                }
            });
        }

        updateBottomDock() {
            if (!this.dockItems) return;

            this.dockItems.forEach((item, idx) => {
                const isActive = idx === this.currentIndex;
                item.classList.toggle('dock-active', isActive);

                if (isActive) {
                    // Smoothly center active item in dock viewport
                    item.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }
            });
        }

        startTimer(duration) {
            clearTimeout(this.timer);
            this.startTime = Date.now();
            this.remainingTime = duration;

            this.timer = setTimeout(() => {
                this.goToScene(this.currentIndex + 1, 'next');
            }, duration);
        }

        pauseTimer(force = false) {
            if (this.isPaused && !force) return;
            this.isPaused = true;
            clearTimeout(this.timer);

            const elapsed = Date.now() - this.startTime;
            this.remainingTime = Math.max(500, this.slideDuration - elapsed);

            // Pause active progress segment animation
            const activeSeg = this.progressSegments && this.progressSegments[this.currentIndex];
            if (activeSeg) {
                activeSeg.classList.add('segment-paused');
            }

            if (this.playIcon) this.playIcon.textContent = '▶';
            if (this.playText) this.playText.textContent = '';
            if (this.autoplayBtn) {
                const resumeTitle = (window.weddingI18n && window.weddingI18n.get('autoplayResumeTitle')) || 'Resume Auto-Slide';
                this.autoplayBtn.setAttribute('title', resumeTitle);
            }
        }

        resumeTimer(force = false) {
            if (!this.isPaused && !force) return;
            this.isPaused = false;

            const activeSeg = this.progressSegments && this.progressSegments[this.currentIndex];
            if (activeSeg) {
                activeSeg.classList.remove('segment-paused');
            }

            this.startTimer(this.remainingTime);

            if (this.playIcon) this.playIcon.textContent = '⏸';
            if (this.playText) this.playText.textContent = '';
            if (this.autoplayBtn) {
                const pauseTitle = (window.weddingI18n && window.weddingI18n.get('autoplayPauseTitle')) || 'Pause Auto-Slide';
                this.autoplayBtn.setAttribute('title', pauseTitle);
            }
        }

        togglePlayPause() {
            if (this.isAutoPlaying) {
                this.isAutoPlaying = false;
                this.pauseTimer(true);
            } else {
                this.isAutoPlaying = true;
                this.resumeTimer(true);
            }
        }
    }

    // Initialize Single Screen Application
    const singleScreenApp = new SingleScreenApp(atmosphere, sound, particles);
    window.singleScreenApp = singleScreenApp;
    if (window.weddingI18n) {
        window.weddingI18n.applyLanguage(window.weddingI18n.currentLang);
    }

    // ==========================================================================
    // 8. INITIAL WELCOME & AUDIO ENABLE OVERLAY CONTROLLER
    // ==========================================================================
    const earphoneModalOverlay = document.getElementById('earphone-plug-modal-overlay');
    const earphoneOkBtn = document.getElementById('earphone-ok-btn');

    // Pause auto-play while welcome overlay is visible so Scene 0 starts fresh on Continue
    if (earphoneModalOverlay && !earphoneModalOverlay.classList.contains('notice-dismissed') && singleScreenApp) {
        singleScreenApp.isAutoPlaying = false;
        singleScreenApp.pauseTimer(true);
    }

    // Dismiss Welcome Overlay & Enable Main Wedding Audio (Strictly on Continue Click)
    function dismissWelcomeOverlayAndStartAudio() {
        if (earphoneModalOverlay) {
            earphoneModalOverlay.classList.add('notice-dismissed');
            earphoneModalOverlay.setAttribute('aria-hidden', 'true');
        }
        if (sound) {
            sound.init();
            sound.startMusic();
        }
        if (singleScreenApp) {
            singleScreenApp.isAutoPlaying = true;
            singleScreenApp.isPaused = false;
            singleScreenApp.goToScene(0, 'init');
            singleScreenApp.resumeTimer(true);
        }
    }

    if (earphoneOkBtn) {
        earphoneOkBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dismissWelcomeOverlayAndStartAudio();
        });
    }

    // Universal Top-Right Segmented Language Switcher (Works on All Screens)
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const lang = btn.getAttribute('data-lang');
            if (lang && window.setWeddingLanguage) {
                window.setWeddingLanguage(lang);
            } else if (window.weddingI18n && lang) {
                window.weddingI18n.setLanguage(lang);
            }
            if (sound && typeof sound.updateUI === 'function') {
                sound.updateUI();
            }
        });
    });

    // Modern Music Toggle
    const hudSoundToggle = document.getElementById('hud-sound-toggle');
    if (hudSoundToggle && sound) {
        hudSoundToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            sound.togglePlayPause();
            sound.updateUI();
        });
    }

    // Interactive Shower Blessings on Compliments Card
    const btnShowerBlessings = document.getElementById('btn-shower-blessings');
    if (btnShowerBlessings) {
        btnShowerBlessings.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerBlessingShower();
        });
    }

    const showerHandHint = document.getElementById('shower-hand-click-hint');
    if (showerHandHint) {
        showerHandHint.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerBlessingShower();
        });
    }

    function triggerBlessingShower() {
        const showerHint = document.getElementById('shower-hand-click-hint');
        if (showerHint) {
            showerHint.classList.remove('shower-hand-visible');
        }
        const symbols = ['🌸', '🌹', '✨', '🪔', '💛', '🌼', '🌾'];
        const container = document.body;
        for (let i = 0; i < 36; i++) {
            const petal = document.createElement('div');
            petal.className = 'floating-blessing-petal';
            petal.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            const left = Math.random() * 100;
            const size = 18 + Math.random() * 22;
            const duration = 2.4 + Math.random() * 2.0;
            const delay = Math.random() * 0.7;
            const rot = (Math.random() * 720) - 360;
            const tx = (Math.random() * 160) - 80;

            petal.style.left = left + 'vw';
            petal.style.fontSize = size + 'px';
            petal.style.animationDuration = duration + 's';
            petal.style.animationDelay = delay + 's';
            petal.style.setProperty('--tx', tx + 'px');
            petal.style.setProperty('--rot', rot + 'deg');

            container.appendChild(petal);
            setTimeout(() => {
                if (petal && petal.parentNode) {
                    petal.parentNode.removeChild(petal);
                }
            }, (duration + delay) * 1000 + 200);
        }

        // Show royal appreciation toast
        let toast = document.getElementById('blessing-toast-popup');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'blessing-toast-popup';
            toast.className = 'blessing-toast-popup';
            document.body.appendChild(toast);
        }
        const msg = (window.weddingI18n && window.weddingI18n.get('toastBlessingThanks')) || 
                    "✨ Thank you for showering your heartfelt blessings on Varun & Alekhya! ✨";
        toast.textContent = msg;
        toast.classList.remove('toast-active');
        void toast.offsetWidth; // force reflow
        toast.classList.add('toast-active');
        setTimeout(() => {
            toast.classList.remove('toast-active');
        }, 3800);

        // Soft royal chime note via Web Audio API
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const now = ctx.currentTime;
            [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + idx * 0.12);
                gain.gain.setValueAtTime(0.001, now + idx * 0.12);
                gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.12 + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.9);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + idx * 0.12);
                osc.stop(now + idx * 0.12 + 0.95);
            });
        } catch (err) {}
    }

    // ==========================================================================
    // 10. SMOOTH ANIMATED BEATING LOVE HEART FAVICON (64x64 HI-DPI CANVAS)
    // ==========================================================================
    function initAnimatedHeartFavicon() {
        const favLink = document.getElementById('dynamic-favicon') || document.querySelector("link[rel*='icon']");
        if (!favLink) return;

        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        favLink.type = 'image/png';
        const startTime = performance.now();
        const cycleMs = 1500;
        let lastFrameTime = -100;

        function drawHeartFrame(now) {
            requestAnimationFrame(drawHeartFrame);
            if (now - lastFrameTime < 50) return; // Smooth ~20 fps without tab-icon frame drops
            lastFrameTime = now;

            const t = ((now - startTime) % cycleMs) / cycleMs;
            // Smooth, organic breathing heartbeat curve (no abrupt blinking)
            const wave = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
            const ease = Math.pow(wave, 0.85);

            const scale = 0.68 + ease * 0.32;
            const haloAlpha = 0.18 + ease * 0.52;

            ctx.clearRect(0, 0, 64, 64);

            // Soft romantic radial rose-gold aura
            const halo = ctx.createRadialGradient(32, 33, 6, 32, 33, 30);
            halo.addColorStop(0, `rgba(244, 63, 94, ${haloAlpha})`);
            halo.addColorStop(0.6, `rgba(254, 240, 138, ${haloAlpha * 0.4})`);
            halo.addColorStop(1, 'rgba(244, 63, 94, 0)');
            ctx.fillStyle = halo;
            ctx.fillRect(0, 0, 64, 64);

            // Smooth expanding subtle love ring wave
            const ringRadius = 18 + t * 12;
            const ringAlpha = Math.max(0, (1 - t) * 0.55);
            ctx.beginPath();
            ctx.arc(32, 33, ringRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(254, 240, 138, ${ringAlpha})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();

            // Smoothly pulsing crimson-rose heart with bright gold rim
            ctx.save();
            ctx.translate(32, 33);
            ctx.scale(scale, scale);

            ctx.beginPath();
            ctx.moveTo(0, 22.5);
            ctx.bezierCurveTo(-3, 20, -26.5, 4.5, -26.5, -10);
            ctx.bezierCurveTo(-26.5, -19.8, -18.2, -25.8, -9.4, -25.8);
            ctx.bezierCurveTo(-4.1, -25.8, -1, -22.2, 0, -18.6);
            ctx.bezierCurveTo(1, -22.2, 4.1, -25.8, 9.4, -25.8);
            ctx.bezierCurveTo(18.2, -25.8, 26.5, -19.8, 26.5, -10);
            ctx.bezierCurveTo(26.5, 4.5, 3, 20, 0, 22.5);
            ctx.closePath();

            const grad = ctx.createLinearGradient(-20, -24, 20, 24);
            grad.addColorStop(0, ease > 0.5 ? '#FF6B8B' : '#FB7185');
            grad.addColorStop(0.45, '#E11D48');
            grad.addColorStop(1, '#9F1239');
            ctx.fillStyle = grad;
            ctx.fill();

            ctx.lineWidth = 2.6;
            ctx.strokeStyle = `rgba(254, 240, 138, ${0.82 + ease * 0.18})`;
            ctx.stroke();

            // Specular gloss highlight on upper-left lobe
            ctx.beginPath();
            ctx.ellipse(-10.2, -13.4, 5.2, 2.8, -0.55, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${0.38 + ease * 0.22})`;
            ctx.fill();
            ctx.restore();

            try {
                favLink.href = canvas.toDataURL('image/png');
            } catch (e) {}
        }

        requestAnimationFrame(drawHeartFrame);
    }

    initAnimatedHeartFavicon();
});
