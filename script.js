/**
 * Vanilla JS Carousel Logic
 * Handles both Testimonials and Blog carousels
 */

document.addEventListener('DOMContentLoaded', function() {
    // ============================================
    // CAROUSEL CLASS
    // ============================================
    class Carousel {
        constructor(options) {
            this.track = document.getElementById(options.trackId);
            this.prevBtn = document.getElementById(options.prevBtnId);
            this.nextBtn = document.getElementById(options.nextBtnId);
            this.pagination = document.getElementById(options.paginationId);
            this.cards = this.track.children;
            this.currentIndex = 0;
            this.cardsPerView = options.cardsPerView || { desktop: 3, tablet: 2, mobile: 1 };
            this.autoPlayInterval = null;
            this.autoPlayDelay = options.autoPlayDelay || 5000;
            
            this.init();
        }
        
        init() {
            // Set up event listeners
            this.prevBtn.addEventListener('click', () => this.prev());
            this.nextBtn.addEventListener('click', () => this.next());
            
            // Set up pagination
            this.updatePagination();
            
            // Set up responsive handling
            window.addEventListener('resize', () => {
                this.currentIndex = 0;
                this.updateSlider();
                this.updatePagination();
            });
            
            // Initial update
            this.updateSlider();
            
            // Start autoplay
            this.startAutoPlay();
            
            // Pause on hover
            this.track.parentElement.addEventListener('mouseenter', () => this.stopAutoPlay());
            this.track.parentElement.addEventListener('mouseleave', () => this.startAutoPlay());
            
            // Touch support
            this.setupTouchEvents();
        }
        
        getCardsPerView() {
            const width = window.innerWidth;
            if (width <= 768) return this.cardsPerView.mobile;
            if (width <= 992) return this.cardsPerView.tablet;
            return this.cardsPerView.desktop;
        }
        
        getTotalPages() {
            const cardsPerView = this.getCardsPerView();
            return Math.ceil(this.cards.length / cardsPerView);
        }
        
        getMaxIndex() {
            const cardsPerView = this.getCardsPerView();
            return Math.max(0, this.cards.length - cardsPerView);
        }
        
        updateSlider() {
            const cardsPerView = this.getCardsPerView();
            const cardWidth = 100 / cardsPerView;
            const offset = this.currentIndex * cardWidth;
            this.track.style.transform = `translateX(-${offset}%)`;
            
            // Update arrow states
            this.prevBtn.style.opacity = this.currentIndex === 0 ? '0.3' : '1';
            this.nextBtn.style.opacity = this.currentIndex >= this.getMaxIndex() ? '0.3' : '1';
        }
        
        updatePagination() {
            const totalPages = this.getTotalPages();
            const currentPage = Math.floor(this.currentIndex / this.getCardsPerView());
            
            // Clear existing dots
            this.pagination.innerHTML = '';
            
            // Create new dots
            for (let i = 0; i < totalPages; i++) {
                const dot = document.createElement('span');
                dot.className = 'pagination-dot' + (i === currentPage ? ' active' : '');
                dot.addEventListener('click', () => this.goToPage(i));
                this.pagination.appendChild(dot);
            }
        }
        
        goToPage(pageIndex) {
            const cardsPerView = this.getCardsPerView();
            this.currentIndex = Math.min(pageIndex * cardsPerView, this.getMaxIndex());
            this.updateSlider();
            this.updatePagination();
        }
        
        prev() {
            const cardsPerView = this.getCardsPerView();
            this.currentIndex = Math.max(0, this.currentIndex - cardsPerView);
            this.updateSlider();
            this.updatePagination();
        }
        
        next() {
            const cardsPerView = this.getCardsPerView();
            const maxIndex = this.getMaxIndex();
            this.currentIndex = Math.min(maxIndex, this.currentIndex + cardsPerView);
            this.updateSlider();
            this.updatePagination();
        }
        
        startAutoPlay() {
            this.stopAutoPlay();
            this.autoPlayInterval = setInterval(() => {
                if (this.currentIndex >= this.getMaxIndex()) {
                    this.currentIndex = 0;
                } else {
                    this.currentIndex += this.getCardsPerView();
                    if (this.currentIndex > this.getMaxIndex()) {
                        this.currentIndex = 0;
                    }
                }
                this.updateSlider();
                this.updatePagination();
            }, this.autoPlayDelay);
        }
        
        stopAutoPlay() {
            if (this.autoPlayInterval) {
                clearInterval(this.autoPlayInterval);
                this.autoPlayInterval = null;
            }
        }
        
        setupTouchEvents() {
            let startX = 0;
            let currentX = 0;
            let isDragging = false;
            
            const handleTouchStart = (e) => {
                startX = e.touches ? e.touches[0].clientX : e.clientX;
                isDragging = true;
                this.stopAutoPlay();
            };
            
            const handleTouchMove = (e) => {
                if (!isDragging) return;
                currentX = e.touches ? e.touches[0].clientX : e.clientX;
            };
            
            const handleTouchEnd = () => {
                if (!isDragging) return;
                isDragging = false;
                
                const diff = startX - currentX;
                const threshold = 50;
                
                if (Math.abs(diff) > threshold) {
                    if (diff > 0) {
                        this.next();
                    } else {
                        this.prev();
                    }
                }
                
                this.startAutoPlay();
            };
            
            this.track.addEventListener('touchstart', handleTouchStart, { passive: true });
            this.track.addEventListener('touchmove', handleTouchMove, { passive: true });
            this.track.addEventListener('touchend', handleTouchEnd);
            
            // Mouse drag support
            this.track.addEventListener('mousedown', handleTouchStart);
            this.track.addEventListener('mousemove', handleTouchMove);
            this.track.addEventListener('mouseup', handleTouchEnd);
            this.track.addEventListener('mouseleave', handleTouchEnd);
        }
    }
    
    // ============================================
    // INITIALIZE CAROUSELS
    // ============================================
    
    // Testimonials Carousel
    const testimonialsCarousel = new Carousel({
        trackId: 'testimonials-track',
        prevBtnId: 'testimonials-prev',
        nextBtnId: 'testimonials-next',
        paginationId: 'testimonials-pagination',
        cardsPerView: { desktop: 3, tablet: 2, mobile: 1 },
        autoPlayDelay: 5000
    });
    
    // Blog Carousel
    const blogCarousel = new Carousel({
        trackId: 'blog-track',
        prevBtnId: 'blog-prev',
        nextBtnId: 'blog-next',
        paginationId: 'blog-pagination',
        cardsPerView: { desktop: 3, tablet: 2, mobile: 1 },
        autoPlayDelay: 6000
    });
    
    // ============================================
    // NEWSLETTER FORM HANDLING
    // ============================================
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value;
            
            if (email && isValidEmail(email)) {
                // Simulate form submission
                emailInput.value = '';
                alert('Thank you for subscribing!');
            }
        });
    }
    
    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    // ============================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
});
