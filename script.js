(function () {
    'use strict';

    // ── Mobile Menu Toggle ──────────────────────────────────────────

    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    const navItems = navLinks ? navLinks.querySelectorAll('a') : [];

    function openMenu() {
        menuToggle.classList.add('active');
        navLinks.classList.add('active');
        menuToggle.setAttribute('aria-expanded', 'true');
        if (navItems.length > 0) navItems[0].focus();
    }

    function closeMenu() {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.focus();
    }

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
            isOpen ? closeMenu() : openMenu();
        });

        // Close menu when a nav link is clicked
        navItems.forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
                closeMenu();
            }
        });

        // Trap focus within the open menu
        navLinks.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab' || navItems.length === 0) return;

            const first = navItems[0];
            const last = navItems[navItems.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });
    }

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!menuToggle || !navLinks) return;
        if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
        if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
            closeMenu();
        }
    });

    // ── Smooth Scroll ───────────────────────────────────────────────

    function getNavHeight() {
        const navbar = document.querySelector('.navbar');
        return navbar ? navbar.offsetHeight : 0;
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        // Never intercept skip links — they need native focus behavior
        if (anchor.classList.contains('skip-link')) return;

        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();
            const offset = getNavHeight();
            const top = target.getBoundingClientRect().top + window.scrollY - offset;

            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    // ── Form Handling ───────────────────────────────────────────────

    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');

    // Data-driven validators — easy to extend without adding more if/else blocks
    const validators = {
        name: (value) => {
            const v = value.trim();
            if (!v) return 'Please enter your name';
            if (v.length < 2) return 'Name must be at least 2 characters';
            return '';
        },
        email: (value) => {
            const v = value.trim();
            if (!v) return 'Please enter your email';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Please enter a valid email address';
            return '';
        },
        phone: (value) => {
            const v = value.trim();
            if (!v) return ''; // optional field
            if (!/^[\d\s()+-]+$/.test(v)) return 'Please enter a valid phone number';
            return '';
        },
        'dog-name': (value) => {
            // Optional field — no validation needed
            return '';
        },
        message: (value) => {
            const v = value.trim();
            if (!v) return 'Please enter your message';
            if (v.length < 10) return 'Message must be at least 10 characters';
            return '';
        }
    };

    function showError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorEl = document.getElementById(fieldId + '-error');
        if (!field || !errorEl) return;

        if (message) {
            field.classList.add('error');
            errorEl.textContent = message;
        } else {
            clearError(fieldId);
        }
    }

    function clearError(fieldId) {
        const field = document.getElementById(fieldId);
        const errorEl = document.getElementById(fieldId + '-error');
        if (!field || !errorEl) return;

        field.classList.remove('error');
        errorEl.textContent = '';
    }

    function clearAllErrors() {
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    }

    function validateForm() {
        let isValid = true;
        let firstInvalid = null;

        for (const [fieldId, validate] of Object.entries(validators)) {
            const field = document.getElementById(fieldId);
            if (!field) continue;

            const error = validate(field.value);
            showError(fieldId, error);

            if (error && !firstInvalid) {
                firstInvalid = field;
                isValid = false;
            } else if (error) {
                isValid = false;
            }
        }

        // Move focus to the first invalid field for accessibility
        if (firstInvalid) firstInvalid.focus();
        return isValid;
    }

    // Clear individual field errors as the user types
    if (contactForm) {
        Object.keys(validators).forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) field.addEventListener('input', () => clearError(fieldId));
        });
    }

    if (contactForm && formSuccess) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            clearAllErrors();

            if (!validateForm()) return;

            // Collect data BEFORE resetting
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                dogName: document.getElementById('dog-name').value,
                service: document.getElementById('service').value,
                message: document.getElementById('message').value
            };

            contactForm.reset();

            // CHANGED: Use hidden attribute (matches HTML update)
            formSuccess.removeAttribute('hidden');
            formSuccess.setAttribute('aria-hidden', 'false');

            // Scroll success message into view
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

            setTimeout(() => {
                formSuccess.setAttribute('hidden', '');
                formSuccess.setAttribute('aria-hidden', 'true');
            }, 5000);

            // Log form data (replace with actual API call)
            console.log('Form submitted:', formData);

            // Replace with actual API call:
            // fetch('/api/contact', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(formData)
            // })
            // .then(res => res.json())
            // .then(data => {
            //     formSuccess.removeAttribute('hidden');
            //     setTimeout(() => formSuccess.setAttribute('hidden', ''), 5000);
            // })
            // .catch(err => {
            //     console.error('Form submission error:', err);
            //     // Show error message to user
            // });
        });
    }
})();
