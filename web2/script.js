// Exclusive Luxury Navbar Handler
document.addEventListener('DOMContentLoaded', function() {
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navbarMenu = document.querySelector('.navbar-menu');
    const body = document.body;

    // ═══════════════════════════════════════════
    // NAVBAR DROPDOWN FUNCTIONALITY
    // ═══════════════════════════════════════════
    
    const menuDropdowns = document.querySelectorAll('.has-dropdown');
    const menuLinks = document.querySelectorAll('.has-dropdown > .menu-link');
    
    // Toggle dropdown on click (mobile), navigate on desktop
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const parentDropdown = this.parentElement;
            const megaDropdown = parentDropdown.querySelector('.mega-dropdown');

            // Sadece mobil menü açıkken dropdown toggle yap, yoksa linke git
            if (megaDropdown && navbarMenu && navbarMenu.classList.contains('active')) {
                e.preventDefault();
                e.stopPropagation();

                // Diğer tüm açık dropdown'ları kapat
                menuDropdowns.forEach(dropdown => {
                    if (dropdown !== parentDropdown) {
                        dropdown.classList.remove('active');
                    }
                });

                // Mevcut dropdown'u aç/kapat
                parentDropdown.classList.toggle('active');
            }
            // Mobil menü kapalıysa (desktop) veya dropdown yoksa: sayfaya git (default davranış)
        });
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.has-dropdown')) {
            menuDropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    });

    // Toggle mobile menu
    if (mobileToggle && navbarMenu) {
        mobileToggle.addEventListener('click', function() {
            mobileToggle.classList.toggle('active');
            navbarMenu.classList.toggle('active');
            body.style.overflow = navbarMenu.classList.contains('active') ? 'hidden' : '';
        });

        // Close menu when clicking on a menu link
        const allMenuLinks = document.querySelectorAll('.menu-link');
        allMenuLinks.forEach(link => {
            link.addEventListener('click', function() {
                // Dropdown linklerini es geç
                if (link.parentElement.classList.contains('has-dropdown') && 
                    link.parentElement.querySelector('.mega-dropdown')) {
                    return;
                }
                
                mobileToggle.classList.remove('active');
                navbarMenu.classList.remove('active');
                body.style.overflow = '';
            });
        });
        
        // Close menu when clicking on mega items
        const megaItems = document.querySelectorAll('.mega-item');
        megaItems.forEach(item => {
            item.addEventListener('click', function() {
                mobileToggle.classList.remove('active');
                navbarMenu.classList.remove('active');
                body.style.overflow = '';
                
                // Close all dropdowns
                menuDropdowns.forEach(dropdown => {
                    dropdown.classList.remove('active');
                });
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            const isClickInsideNav = navbarMenu.contains(event.target);
            const isClickOnToggle = mobileToggle.contains(event.target);

            if (!isClickInsideNav && !isClickOnToggle && navbarMenu.classList.contains('active')) {
                mobileToggle.classList.remove('active');
                navbarMenu.classList.remove('active');
                body.style.overflow = '';
            }
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== '#!') {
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

    // Question card interactions
    const questionItems = document.querySelectorAll('.question-item');
    questionItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });

    // Add subtle parallax effect to background
    let scrollPosition = 0;
    window.addEventListener('scroll', function() {
        scrollPosition = window.pageYOffset;
        
        const body = document.body;
        const bodyBefore = window.getComputedStyle(body, '::before');
        
        // Throttle the scroll event
        if (scrollPosition % 3 === 0) {
            body.style.setProperty('--scroll-y', scrollPosition * 0.5 + 'px');
        }
    });

    // Category card hover effects
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('mouseenter', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            this.style.setProperty('--mouse-x', x + 'px');
            this.style.setProperty('--mouse-y', y + 'px');
        });
    });

    // Add loading animation completed class
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

// Add keyboard navigation support
document.addEventListener('keydown', function(e) {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navDropdowns = document.querySelectorAll('.nav-dropdown');
    
    // Close menu on Escape key
    if (e.key === 'Escape') {
        if (navMenu && navMenu.classList.contains('active')) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
        
        // Close all dropdowns
        navDropdowns.forEach(dropdown => {
            dropdown.classList.remove('active');
        });
    }
});
