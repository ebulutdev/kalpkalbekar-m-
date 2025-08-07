/**
 * Enhanced Heart Animation System
 * Gelişmiş Kalp Animasyon Sistemi
 */

class HeartAnimationSystem {
    constructor() {
        this.magneticHearts = [];
        this.particles = [];
        this.isAnimating = false;
        this.animationFrameId = null;
        this.performanceMode = this.detectPerformanceMode();
        
        this.init();
    }

    init() {
        this.createStyles();
        this.setupEventListeners();
        this.initializeMagneticHearts();
        this.startAnimationLoop();
        this.setupPerformanceOptimization();
    }

    detectPerformanceMode() {
        // Cihaz performansını tespit et
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        
        // Mobile detection
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
                        window.innerWidth <= 768 || 
                        ('ontouchstart' in window);
        
        // Battery optimization
        const isLowPowerMode = navigator.getBattery ? 
            navigator.getBattery().then(battery => battery.level < 0.2) : 
            Promise.resolve(false);
        
        return {
            isHighPerformance: navigator.hardwareConcurrency > 4 && !isMobile,
            supportsWebGL: !!gl,
            devicePixelRatio: window.devicePixelRatio || 1,
            maxParticles: isMobile ? 30 : (navigator.hardwareConcurrency > 4 ? 100 : 50),
            isMobile: isMobile,
            isLowPowerMode: isLowPowerMode
        };
    }

    createStyles() {
        const styleSheet = document.createElement('style');
        styleSheet.textContent = `
            /* Gelişmiş Tıklama Efektleri */
            .click-sparkle {
                animation: advancedClickSparkle 2.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards !important;
                z-index: 1000;
            }
            
            @keyframes advancedClickSparkle {
                0% {
                    transform: translate(0, 0) scale(0) rotate(0deg);
                    opacity: 1;
                    filter: brightness(2) saturate(2);
                }
                25% {
                    transform: translate(calc(var(--vx) * 15px), calc(var(--vy) * 15px)) scale(1.2) rotate(90deg);
                    opacity: 1;
                    filter: brightness(1.8) saturate(1.8);
                }
                50% {
                    transform: translate(calc(var(--vx) * 35px), calc(var(--vy) * 35px)) scale(1) rotate(180deg);
                    opacity: 0.8;
                    filter: brightness(1.5) saturate(1.5);
                }
                75% {
                    transform: translate(calc(var(--vx) * 45px), calc(var(--vy) * 45px)) scale(0.8) rotate(270deg);
                    opacity: 0.4;
                    filter: brightness(1.2) saturate(1.2);
                }
                100% {
                    transform: translate(calc(var(--vx) * 60px), calc(var(--vy) * 60px)) scale(0) rotate(360deg);
                    opacity: 0;
                    filter: brightness(1) saturate(1);
                }
            }
            
            .click-heart-sparkle {
                animation: advancedHeartSparkle 3.5s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards !important;
                z-index: 999;
            }
            
            @keyframes advancedHeartSparkle {
                0% {
                    transform: scale(0) rotate(0deg) translateZ(0px);
                    opacity: 1;
                    filter: hue-rotate(0deg) brightness(2);
                }
                15% {
                    transform: scale(1.8) rotate(54deg) translateZ(20px);
                    opacity: 1;
                    filter: hue-rotate(30deg) brightness(1.8);
                }
                30% {
                    transform: scale(1.2) rotate(108deg) translateZ(15px);
                    opacity: 0.9;
                    filter: hue-rotate(60deg) brightness(1.6);
                }
                50% {
                    transform: scale(1.5) rotate(180deg) translateZ(25px);
                    opacity: 0.8;
                    filter: hue-rotate(120deg) brightness(1.4);
                }
                70% {
                    transform: scale(1) rotate(252deg) translateZ(10px);
                    opacity: 0.6;
                    filter: hue-rotate(180deg) brightness(1.2);
                }
                85% {
                    transform: scale(0.8) rotate(306deg) translateZ(5px);
                    opacity: 0.3;
                    filter: hue-rotate(240deg) brightness(1);
                }
                100% {
                    transform: scale(0) rotate(360deg) translateZ(0px);
                    opacity: 0;
                    filter: hue-rotate(360deg) brightness(1);
                }
            }

            /* Cursor Trail Effect */
            .cursor-trail {
                position: fixed;
                pointer-events: none;
                width: 8px;
                height: 8px;
                background: radial-gradient(circle, rgba(255, 0, 110, 0.8) 0%, transparent 70%);
                border-radius: 50%;
                z-index: 9999;
                animation: cursorTrailFade 1.5s ease-out forwards;
            }

            @keyframes cursorTrailFade {
                0% {
                    opacity: 1;
                    transform: scale(1);
                }
                100% {
                    opacity: 0;
                    transform: scale(3);
                }
            }

            /* Ripple Effect */
            .ripple-effect {
                position: absolute;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(255, 0, 110, 0.3) 0%, transparent 70%);
                pointer-events: none;
                animation: rippleExpand 1s ease-out forwards;
            }

            @keyframes rippleExpand {
                0% {
                    width: 0;
                    height: 0;
                    opacity: 1;
                }
                100% {
                    width: 200px;
                    height: 200px;
                    opacity: 0;
                }
            }

            /* Loading Animation */
            .heart-loading {
                opacity: 0;
                animation: heartFadeIn 2s ease-in-out forwards;
            }

            @keyframes heartFadeIn {
                0% {
                    opacity: 0;
                    transform: scale(0.5) rotate(-180deg);
                }
                50% {
                    opacity: 0.7;
                    transform: scale(1.2) rotate(0deg);
                }
                100% {
                    opacity: 1;
                    transform: scale(1) rotate(0deg);
                }
            }
        `;
        document.head.appendChild(styleSheet);
    }

    setupEventListeners() {
        // Optimized event listeners with throttling
        this.setupMouseEvents();
        this.setupKeyboardEvents();
        this.setupTouchEvents();
        this.setupResizeHandler();
        this.setupVisibilityHandler();
    }

    setupMouseEvents() {
        let mouseTrailTimeout;
        
        // Mouse move with throttling
        document.addEventListener('mousemove', this.throttle((e) => {
            if (this.performanceMode.isHighPerformance) {
                this.createCursorTrail(e.clientX, e.clientY);
            }
        }, 16)); // 60fps

        // Click events
        document.addEventListener('click', (e) => {
            this.createAdvancedClickEffect(e.clientX, e.clientY);
            this.createRippleEffect(e.clientX, e.clientY);
        });

        // Double click for fullscreen
        document.addEventListener('dblclick', (e) => {
            e.preventDefault();
            this.toggleFullscreen();
        });

        // Context menu prevention
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.createSpecialEffect(e.clientX, e.clientY);
        });
    }

    setupKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            switch(e.key.toLowerCase()) {
                case ' ':
                    e.preventDefault();
                    this.createCenterExplosion();
                    break;
                case 'f':
                    this.toggleFullscreen();
                    break;
                case 'r':
                    this.resetAnimation();
                    break;
                case 'p':
                    this.togglePause();
                    break;
                case 'escape':
                    if (document.fullscreenElement) {
                        document.exitFullscreen();
                    }
                    break;
                case 'arrowup':
                    this.increaseIntensity();
                    break;
                case 'arrowdown':
                    this.decreaseIntensity();
                    break;
            }
        });
    }

    setupTouchEvents() {
        let touchStartTime = 0;
        let touchStartX = 0;
        let touchStartY = 0;
        let isScrolling = false;
        
        document.addEventListener('touchstart', (e) => {
            touchStartTime = Date.now();
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            isScrolling = false;
            e.preventDefault();
        }, { passive: false });

        document.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            const deltaX = Math.abs(touch.clientX - touchStartX);
            const deltaY = Math.abs(touch.clientY - touchStartY);
            
            // Detect if user is trying to scroll
            if (deltaX > 10 || deltaY > 10) {
                isScrolling = true;
            }
            
            e.preventDefault();
        }, { passive: false });

        document.addEventListener('touchend', (e) => {
            const touchDuration = Date.now() - touchStartTime;
            const touch = e.changedTouches[0];
            const deltaX = Math.abs(touch.clientX - touchStartX);
            const deltaY = Math.abs(touch.clientY - touchStartY);
            
            // Only trigger effects if not scrolling and within reasonable distance
            if (!isScrolling && deltaX < 50 && deltaY < 50) {
                if (touchDuration < 300) {
                    // Quick tap
                    this.createAdvancedClickEffect(touch.clientX, touch.clientY);
                } else if (touchDuration > 800) {
                    // Long press
                    this.createSpecialEffect(touch.clientX, touch.clientY);
                }
            }
            
            e.preventDefault();
        }, { passive: false });

        // Handle multi-touch gestures
        document.addEventListener('gesturestart', (e) => {
            e.preventDefault();
        });

        document.addEventListener('gesturechange', (e) => {
            e.preventDefault();
        });

        document.addEventListener('gestureend', (e) => {
            e.preventDefault();
        });
    }

    setupResizeHandler() {
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
    }

    setupVisibilityHandler() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseAnimation();
            } else {
                this.resumeAnimation();
            }
        });
    }

    initializeMagneticHearts() {
        const smallHearts = document.querySelectorAll('.heart-small');
        
        smallHearts.forEach((heart, index) => {
            const magneticHeart = new EnhancedMagneticHeart(heart, {
                strength: 0.1 + (index * 0.02),
                maxDistance: 100 + (index * 20),
                returnSpeed: 0.05 + (index * 0.01),
                performanceMode: this.performanceMode
            });
            
            this.magneticHearts.push(magneticHeart);
        });
    }

    startAnimationLoop() {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        this.animate();
    }

    animate() {
        if (!this.isAnimating) return;

        // Update magnetic hearts
        this.magneticHearts.forEach(heart => {
            heart.update();
        });

        // Update particles
        this.updateParticles();

        // Clean up old elements
        this.cleanup();

        this.animationFrameId = requestAnimationFrame(() => this.animate());
    }

    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.update();
            return particle.isAlive();
        });
    }

    cleanup() {
        // Remove old sparkle elements
        const oldSparkles = document.querySelectorAll('.click-sparkle, .click-heart-sparkle, .cursor-trail, .ripple-effect');
        oldSparkles.forEach(element => {
            if (element.style.opacity === '0' || 
                (Date.now() - parseInt(element.dataset.created || 0)) > 5000) {
                element.remove();
            }
        });
    }

    createAdvancedClickEffect(x, y) {
        const sparkleCount = this.performanceMode.isMobile ? 6 : (this.performanceMode.isHighPerformance ? 12 : 6);
        
        for (let i = 0; i < sparkleCount; i++) {
            setTimeout(() => {
                this.createClickSparkle(x, y, i);
                if (i % 3 === 0) {
                    this.createClickHeartSparkle(x, y, i);
                }
            }, i * (this.performanceMode.isMobile ? 100 : 50));
        }
    }

    createClickSparkle(x, y, index) {
        const sparkle = document.createElement('div');
        const angle = (360 / 12) * index;
        const vx = Math.cos(angle * Math.PI / 180);
        const vy = Math.sin(angle * Math.PI / 180);
        
        sparkle.className = 'sparkle click-sparkle';
        sparkle.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            --vx: ${vx};
            --vy: ${vy};
            z-index: 1000;
        `;
        sparkle.dataset.created = Date.now().toString();
        
        document.body.appendChild(sparkle);
        
        setTimeout(() => sparkle.remove(), 3000);
    }

    createClickHeartSparkle(x, y, index) {
        const heartSparkle = document.createElement('div');
        
        heartSparkle.className = 'heart-sparkle click-heart-sparkle';
        heartSparkle.style.cssText = `
            position: fixed;
            left: ${x - 8}px;
            top: ${y - 8}px;
            z-index: 999;
        `;
        heartSparkle.dataset.created = Date.now().toString();
        
        document.body.appendChild(heartSparkle);
        
        setTimeout(() => heartSparkle.remove(), 4000);
    }

    createCursorTrail(x, y) {
        // Disable cursor trail on mobile for better performance
        if (this.performanceMode.isMobile) return;
        
        if (Math.random() > 0.7) { // Reduce frequency for performance
            const trail = document.createElement('div');
            trail.className = 'cursor-trail';
            trail.style.cssText = `
                left: ${x - 4}px;
                top: ${y - 4}px;
            `;
            trail.dataset.created = Date.now().toString();
            
            document.body.appendChild(trail);
            
            setTimeout(() => trail.remove(), 1500);
        }
    }

    createRippleEffect(x, y) {
        const ripple = document.createElement('div');
        ripple.className = 'ripple-effect';
        ripple.style.cssText = `
            left: ${x - 100}px;
            top: ${y - 100}px;
        `;
        ripple.dataset.created = Date.now().toString();
        
        document.body.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 1000);
    }

    createCenterExplosion() {
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        for (let i = 0; i < 24; i++) {
            setTimeout(() => {
                this.createClickSparkle(centerX, centerY, i);
                if (i % 2 === 0) {
                    this.createClickHeartSparkle(centerX, centerY, i);
                }
            }, i * 25);
        }
    }

    createSpecialEffect(x, y) {
        // Rainbow explosion effect
        const colors = ['#ff006e', '#8338ec', '#3a86ff', '#06ffa5', '#ffbe0b', '#fb5607'];
        
        colors.forEach((color, index) => {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle click-sparkle';
                sparkle.style.cssText = `
                    position: fixed;
                    left: ${x}px;
                    top: ${y}px;
                    background: ${color};
                    box-shadow: 0 0 20px ${color};
                    --vx: ${Math.cos(index * 60 * Math.PI / 180)};
                    --vy: ${Math.sin(index * 60 * Math.PI / 180)};
                `;
                
                document.body.appendChild(sparkle);
                setTimeout(() => sparkle.remove(), 3000);
            }, index * 100);
        });
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Fullscreen error:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }

    resetAnimation() {
        this.magneticHearts.forEach(heart => heart.reset());
        this.particles = [];
        
        // Remove all effects
        document.querySelectorAll('.click-sparkle, .click-heart-sparkle, .cursor-trail, .ripple-effect')
            .forEach(el => el.remove());
    }

    togglePause() {
        if (this.isAnimating) {
            this.pauseAnimation();
        } else {
            this.resumeAnimation();
        }
    }

    pauseAnimation() {
        this.isAnimating = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
    }

    resumeAnimation() {
        if (!this.isAnimating) {
            this.startAnimationLoop();
        }
    }

    increaseIntensity() {
        this.magneticHearts.forEach(heart => {
            heart.increaseIntensity();
        });
    }

    decreaseIntensity() {
        this.magneticHearts.forEach(heart => {
            heart.decreaseIntensity();
        });
    }

    handleResize() {
        // Responsive adjustments
        this.magneticHearts.forEach(heart => {
            heart.handleResize();
        });
    }

    setupPerformanceOptimization() {
        // Monitor performance
        let lastTime = performance.now();
        let frameCount = 0;
        
        const checkPerformance = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                
                if (fps < 30) {
                    this.performanceMode.maxParticles = Math.max(5, this.performanceMode.maxParticles - 10);
                } else if (fps > 50 && !this.performanceMode.isMobile) {
                    this.performanceMode.maxParticles = Math.min(100, this.performanceMode.maxParticles + 5);
                }
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(checkPerformance);
        };
        
        checkPerformance();
        
        // Mobile-specific optimizations
        if (this.performanceMode.isMobile) {
            // Reduce animation complexity on mobile
            this.performanceMode.maxParticles = Math.min(this.performanceMode.maxParticles, 20);
            
            // Battery optimization
            if (navigator.getBattery) {
                navigator.getBattery().then(battery => {
                    if (battery.level < 0.2) {
                        this.performanceMode.maxParticles = 10;
                    }
                });
            }
        }
    }

    // Utility functions
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

/**
 * Enhanced Magnetic Heart Class
 */
class EnhancedMagneticHeart {
    constructor(element, options = {}) {
        this.element = element;
        this.options = {
            strength: 0.1,
            maxDistance: 100,
            returnSpeed: 0.05,
            performanceMode: { isHighPerformance: true },
            ...options
        };
        
        this.originalPosition = this.getElementCenter();
        this.currentPosition = { ...this.originalPosition };
        this.velocity = { x: 0, y: 0 };
        this.isHovered = false;
        
        this.setupEventListeners();
    }

    getElementCenter() {
        const rect = this.element.getBoundingClientRect();
        return {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };
    }

    setupEventListeners() {
        this.element.addEventListener('mouseenter', () => {
            this.isHovered = true;
            this.element.style.transform += ' scale(1.2)';
        });

        this.element.addEventListener('mouseleave', () => {
            this.isHovered = false;
            this.element.style.transform = this.element.style.transform.replace(' scale(1.2)', '');
        });
    }

    update() {
        if (!this.options.performanceMode.isHighPerformance) return;

        const mousePos = this.getMousePosition();
        if (!mousePos) return;

        const distance = this.getDistance(this.currentPosition, mousePos);
        
        if (distance < this.options.maxDistance) {
            this.applyMagneticForce(mousePos);
        } else {
            this.returnToOriginal();
        }

        this.applyPosition();
    }

    getMousePosition() {
        // This would be set by the main system
        return window.mousePosition || null;
    }

    getDistance(pos1, pos2) {
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    applyMagneticForce(mousePos) {
        const dx = mousePos.x - this.currentPosition.x;
        const dy = mousePos.y - this.currentPosition.y;
        
        this.velocity.x += dx * this.options.strength;
        this.velocity.y += dy * this.options.strength;
        
        // Apply damping
        this.velocity.x *= 0.9;
        this.velocity.y *= 0.9;
        
        this.currentPosition.x += this.velocity.x;
        this.currentPosition.y += this.velocity.y;
    }

    returnToOriginal() {
        const dx = this.originalPosition.x - this.currentPosition.x;
        const dy = this.originalPosition.y - this.currentPosition.y;
        
        this.currentPosition.x += dx * this.options.returnSpeed;
        this.currentPosition.y += dy * this.options.returnSpeed;
    }

    applyPosition() {
        const dx = this.currentPosition.x - this.originalPosition.x;
        const dy = this.currentPosition.y - this.originalPosition.y;
        
        this.element.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    reset() {
        this.currentPosition = { ...this.originalPosition };
        this.velocity = { x: 0, y: 0 };
        this.element.style.transform = '';
    }

    increaseIntensity() {
        this.options.strength = Math.min(0.3, this.options.strength + 0.02);
        this.options.maxDistance = Math.min(200, this.options.maxDistance + 10);
    }

    decreaseIntensity() {
        this.options.strength = Math.max(0.05, this.options.strength - 0.02);
        this.options.maxDistance = Math.max(50, this.options.maxDistance - 10);
    }

    handleResize() {
        this.originalPosition = this.getElementCenter();
        this.reset();
    }
}

// Initialize the system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Add loading animation to hearts
    document.querySelectorAll('.heart-main, .heart-small').forEach((heart, index) => {
        heart.classList.add('heart-loading');
        heart.style.animationDelay = `${index * 0.2}s`;
    });

    // Initialize the main system
    const heartSystem = new HeartAnimationSystem();
    
    // Track mouse position globally
    document.addEventListener('mousemove', (e) => {
        window.mousePosition = { x: e.clientX, y: e.clientY };
    });

    // Auto-play background music with custom loop (15-60 seconds)
    const backgroundMusic = document.getElementById('background-music');
    if (backgroundMusic) {
        // Custom loop settings
        const loopStartTime = 15; // 15 seconds
        const loopEndTime = 60;   // 60 seconds
        
        // Try to play music automatically
        const playMusic = async () => {
            try {
                // Set volume to a reasonable level (0.7 = 70%)
                backgroundMusic.volume = 0.7;
                
                // Set initial position to loop start
                backgroundMusic.currentTime = loopStartTime;
                
                // Attempt to play the music
                await backgroundMusic.play();
                console.log('🎵 Tove Lo music started playing automatically! (Loop: 15-60s)');
                
                // Add custom timeupdate listener for looping
                backgroundMusic.addEventListener('timeupdate', () => {
                    // If music reaches the end of the loop, jump back to start
                    if (backgroundMusic.currentTime >= loopEndTime) {
                        backgroundMusic.currentTime = loopStartTime;
                        console.log('🎵 Loop: Jumping back to 15 seconds');
                    }
                });
                
                backgroundMusic.addEventListener('error', (e) => {
                    console.error('🎵 Music playback error:', e);
                });
                
            } catch (error) {
                console.log('🎵 Auto-play blocked by browser. User interaction required to start music.');
                
                // Add a click listener to start music on first user interaction
                const startMusicOnInteraction = () => {
                    backgroundMusic.currentTime = loopStartTime;
                    backgroundMusic.play().then(() => {
                        console.log('🎵 Music started on user interaction! (Loop: 15-60s)');
                        document.removeEventListener('click', startMusicOnInteraction);
                        document.removeEventListener('touchstart', startMusicOnInteraction);
                    }).catch(err => console.log('Could not start music:', err));
                };
                
                document.addEventListener('click', startMusicOnInteraction);
                document.addEventListener('touchstart', startMusicOnInteraction);
            }
        };
        
        // Start playing music
        playMusic();
    }

    // Global error handling
    window.addEventListener('error', (e) => {
        console.error('Heart Animation Error:', e.error);
    });

    // Performance monitoring
    if ('performance' in window && 'mark' in performance) {
        performance.mark('heart-animation-start');
    }
});

// Export for potential external use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HeartAnimationSystem, EnhancedMagneticHeart };
}
