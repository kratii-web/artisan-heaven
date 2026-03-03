/* ======================================================
   ARTISAN HAVEN — Main JavaScript
   ====================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ——— DOM Elements ———
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const navOverlay = document.getElementById('navOverlay');
    const backToTop = document.getElementById('backToTop');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMessage');

    // ——— Cart State ———
    let cartCount = parseInt(localStorage.getItem('artisanCart') || '0');
    updateCartBadge();

    // ==============================================
    //  NAVIGATION
    // ==============================================

    // Scroll effects
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const current = window.scrollY;

        // Navbar background
        if (current > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Back to top button
        if (backToTop) {
            if (current > 600) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }

        lastScroll = current;
    }, { passive: true });

    // Mobile hamburger
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('open');
            navOverlay.classList.toggle('active');
            document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
        });
    }

    if (navOverlay) {
        navOverlay.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
            navOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Back to top
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ==============================================
    //  SCROLL ANIMATIONS (Intersection Observer)
    // ==============================================

    const animatedElements = document.querySelectorAll('.fade-up, .fade-in, .slide-left, .slide-right');

    if (animatedElements.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        animatedElements.forEach(el => observer.observe(el));
    }

    // ==============================================
    //  HERO PARALLAX (subtle)
    // ==============================================

    const heroBg = document.querySelector('.hero-bg');
    if (heroBg) {
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            if (scrolled < window.innerHeight) {
                heroBg.style.transform = `translateY(${scrolled * 0.3}px)`;
            }
        }, { passive: true });
    }

    // ==============================================
    //  SHOP PAGE — Filtering & Sorting
    // ==============================================

    const shopFilters = document.getElementById('shopFilters');
    const shopSort = document.getElementById('shopSort');
    const shopProducts = document.getElementById('shopProducts');
    const resultCount = document.getElementById('resultCount');

    // Apply URL category filter on load
    if (shopFilters) {
        const urlParams = new URLSearchParams(window.location.search);
        const urlCategory = urlParams.get('category');

        if (urlCategory) {
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.category === urlCategory) {
                    btn.classList.add('active');
                }
            });
            filterProducts(urlCategory);
        }

        // Filter click handlers
        shopFilters.addEventListener('click', (e) => {
            const btn = e.target.closest('.filter-btn');
            if (!btn) return;

            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            filterProducts(btn.dataset.category);
        });
    }

    if (shopSort) {
        shopSort.addEventListener('change', () => {
            const activeFilter = document.querySelector('.filter-btn.active');
            filterProducts(activeFilter ? activeFilter.dataset.category : 'all');
        });
    }

    function filterProducts(category) {
        if (!shopProducts) return;

        const cards = shopProducts.querySelectorAll('.product-card');
        let visibleCount = 0;

        cards.forEach(card => {
            const match = category === 'all' || card.dataset.category === category;
            card.style.display = match ? '' : 'none';
            if (match) visibleCount++;

            // Re-trigger animation
            if (match) {
                card.classList.remove('visible');
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        card.classList.add('visible');
                    });
                });
            }
        });

        if (resultCount) {
            resultCount.textContent = `Showing ${visibleCount} product${visibleCount !== 1 ? 's' : ''}`;
        }

        // Sorting
        if (shopSort) {
            sortProducts(shopSort.value);
        }
    }

    function sortProducts(sortBy) {
        if (!shopProducts) return;

        const cards = Array.from(shopProducts.querySelectorAll('.product-card'))
            .filter(c => c.style.display !== 'none');

        cards.sort((a, b) => {
            switch (sortBy) {
                case 'price-low':
                    return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
                case 'price-high':
                    return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
                case 'popular':
                    return parseInt(b.dataset.popularity) - parseInt(a.dataset.popularity);
                case 'newest':
                    return (b.dataset.date || '').localeCompare(a.dataset.date || '');
                default:
                    return 0;
            }
        });

        cards.forEach(card => shopProducts.appendChild(card));
    }

    // ==============================================
    //  ADD TO CART
    // ==============================================

    document.addEventListener('click', (e) => {
        const cartBtn = e.target.closest('.add-to-cart-btn');
        if (!cartBtn) return;

        cartCount++;
        localStorage.setItem('artisanCart', cartCount);
        updateCartBadge();
        showToast('Item added to cart! 🎉');

        // Button animation
        cartBtn.style.transform = 'scale(1.3)';
        cartBtn.style.background = 'var(--sage)';
        setTimeout(() => {
            cartBtn.style.transform = '';
            cartBtn.style.background = '';
        }, 400);
    });

    function updateCartBadge() {
        document.querySelectorAll('#cartCount').forEach(badge => {
            badge.textContent = cartCount;
            if (cartCount > 0) {
                badge.style.display = 'flex';
            }
        });
    }

    // ==============================================
    //  WISHLIST
    // ==============================================

    document.addEventListener('click', (e) => {
        const wishBtn = e.target.closest('[title="Add to wishlist"]');
        if (!wishBtn) return;

        const svg = wishBtn.querySelector('svg path');
        const isActive = wishBtn.classList.toggle('wishlisted');

        if (isActive) {
            svg.style.fill = 'var(--terracotta)';
            svg.style.stroke = 'var(--terracotta)';
            showToast('Added to wishlist ❤️');
        } else {
            svg.style.fill = 'none';
            svg.style.stroke = 'var(--charcoal)';
            showToast('Removed from wishlist');
        }
    });

    // ==============================================
    //  NEWSLETTER FORM
    // ==============================================

    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = newsletterForm.querySelector('input[type="email"]');

            if (email && email.value) {
                showToast('Welcome to our creative circle! 🌿');
                email.value = '';
            }
        });
    }

    // ==============================================
    //  CONTACT FORM
    // ==============================================

    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Simple validation
            const name = document.getElementById('contactName');
            const email = document.getElementById('contactEmail');
            const message = document.getElementById('contactMessage');

            if (!name.value || !email.value || !message.value) {
                showToast('Please fill in all required fields.');
                return;
            }

            // Simulate sending
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            setTimeout(() => {
                contactForm.style.display = 'none';
                formSuccess.classList.add('show');
                showToast('Message sent successfully! 🌿');
            }, 1500);
        });
    }

    // ==============================================
    //  TOAST NOTIFICATION
    // ==============================================

    let toastTimer;
    function showToast(message) {
        if (!toast || !toastMsg) return;

        clearTimeout(toastTimer);
        toastMsg.textContent = message;
        toast.classList.add('show');

        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // ==============================================
    //  SMOOTH ANCHOR LINKS
    // ==============================================

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const offset = navbar ? navbar.offsetHeight : 0;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });

                // Close mobile nav if open
                if (navLinks && navLinks.classList.contains('open')) {
                    hamburger.classList.remove('active');
                    navLinks.classList.remove('open');
                    navOverlay.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    });

    // ==============================================
    //  PRODUCT IMAGE HOVER ZOOM (CSS enhancement)
    // ==============================================

    const productCards = document.querySelectorAll('.product-card .product-img');
    productCards.forEach(img => {
        img.addEventListener('mouseenter', () => {
            img.style.cursor = 'pointer';
        });
    });

    // ==============================================
    //  KEYBOARD ACCESSIBILITY
    // ==============================================

    document.addEventListener('keydown', (e) => {
        // Escape to close mobile nav
        if (e.key === 'Escape') {
            if (navLinks && navLinks.classList.contains('open')) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('open');
                navOverlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });

});
