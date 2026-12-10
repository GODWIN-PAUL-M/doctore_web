document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('main section[id]');

  // 1. Header shadow on scroll & active nav link tracking
  const handleScroll = () => {
    if (window.scrollY > 12) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    let currentId = '';
    const scrollPos = window.scrollY + 140;
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation Drawer
  if (mobileMenuBtn && mobileNav) {
    const toggleMenu = (forceClose = false) => {
      const isOpen = forceClose ? false : !mobileNav.classList.contains('open');
      mobileNav.classList.toggle('open', isOpen);
      mobileMenuBtn.classList.toggle('open', isOpen);
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
    };

    mobileMenuBtn.addEventListener('click', () => toggleMenu());
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleMenu(true));
    });
  }

  // 3. Scroll-Reveal Animations via IntersectionObserver
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = Number(el.dataset.delay || 0);
            setTimeout(() => {
              el.classList.add('is-visible');
            }, delay);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Animated Stat Counters
  const counters = document.querySelectorAll('.counter');
  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = `${value.toLocaleString()}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toLocaleString()}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  } else {
    counters.forEach((c) => {
      c.textContent = `${Number(c.dataset.target || 0).toLocaleString()}${c.dataset.suffix || ''}`;
    });
  }

  // 5. Interactive Hero Time Slots -> Pre-fill Booking Form
  const timeSlotSelect = document.getElementById('timeSlot');
  const serviceSelect = document.getElementById('service');
  const doctorSelect = document.getElementById('doctor');
  const contactSection = document.getElementById('contact');
  const fullNameInput = document.getElementById('fullName');

  const scrollToBooking = () => {
    contactSection.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => fullNameInput?.focus({ preventScroll: true }), 600);
  };

  document.querySelectorAll('.slot-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const slotValue = pill.dataset.slot;
      if (timeSlotSelect && slotValue) {
        timeSlotSelect.value = slotValue;
      }
      scrollToBooking();
    });
  });

  // 6. Doctor "Request a visit" -> Pre-select Doctor & Scroll
  document.querySelectorAll('.doctor-cta').forEach((btn) => {
    btn.addEventListener('click', () => {
      const docName = btn.dataset.doctor;
      if (doctorSelect && docName) {
        doctorSelect.value = docName;
      }
      scrollToBooking();
    });
  });

  // 7. Service Detail Modal
  const serviceDetails = {
    'General Checkups': {
      description:
        'A calm, unhurried checkup designed to keep your teeth and gums healthy for the long run.',
      highlights: [
        'Digital low-radiation X-rays & 3D wellness scan',
        'Gentle ultrasonic cleaning & polish',
        'Personalized preventive care plan'
      ]
    },
    'Cosmetic Dentistry': {
      description:
        'Subtle, natural-looking enhancements tailored to your facial harmony and smile goals.',
      highlights: [
        'Porcelain veneers & minimal-prep bonding',
        'Digital smile preview before treatment',
        'Shade-matched restorations'
      ]
    },
    'Invisalign & Orthodontics': {
      description:
        'Discreet, comfortable clear aligners planned with precision 3D scanning—no messy impressions.',
      highlights: [
        'Custom-milled clear aligner trays',
        'Predictable digital movement timeline',
        'Flexible check-in schedule'
      ]
    },
    'Dental Implants': {
      description:
        'Long-lasting, natural-feeling tooth replacements engineered for comfort and strength.',
      highlights: [
        '3D guided implant placement',
        'Biocompatible titanium & ceramic crowns',
        'Comprehensive aftercare support'
      ]
    },
    'Teeth Whitening': {
      description:
        'Safe, sensitivity-conscious whitening that lifts years of stains in a single relaxing visit.',
      highlights: [
        'Enamel-safe desensitizing formula',
        'In-clinic & custom take-home trays',
        'Immediate, natural brightness'
      ]
    },
    'Emergency Care': {
      description:
        'Same-day priority appointments when toothaches, chips, or unexpected dental issues strike.',
      highlights: [
        'Prompt pain relief & gentle diagnostics',
        'Clear options before any procedure',
        'Dedicated urgent care slots daily'
      ]
    }
  };

  const modal = document.getElementById('serviceModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDescription');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalClose = document.getElementById('modalClose');
  const modalDismissBtn = document.getElementById('modalDismissBtn');
  const modalBookBtn = document.getElementById('modalBookBtn');
  let activeService = 'General Checkups';

  const openModal = (serviceName) => {
    const info = serviceDetails[serviceName];
    if (!info || !modal) return;
    activeService = serviceName;
    modalTitle.textContent = serviceName;
    modalDesc.textContent = info.description;
    modalHighlights.innerHTML = info.highlights.map((item) => `<li>${item}</li>`).join('');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.card-link').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.service));
  });

  modalClose?.addEventListener('click', closeModal);
  modalDismissBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) closeModal();
  });

  modalBookBtn?.addEventListener('click', () => {
    if (serviceSelect) serviceSelect.value = activeService;
    closeModal();
    scrollToBooking();
  });

  // 8. Appointment Form Validation & Submission Feedback
  const form = document.getElementById('appointmentForm');
  const feedback = document.getElementById('formFeedback');
  const dateInput = document.getElementById('preferredDate');

  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    feedback.className = 'form-feedback';
    feedback.textContent = '';

    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach((field) => {
      const value = field.value.trim();
      const emailInvalid =
        field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!value || emailInvalid) {
        field.classList.add('invalid');
        isValid = false;
      } else {
        field.classList.remove('invalid');
      }
    });

    if (!isValid) {
      feedback.classList.add('error');
      feedback.textContent = 'Please complete all required fields with a valid email address.';
      return;
    }

    const name = fullNameInput.value.trim();
    const chosenService = serviceSelect.value;
    const chosenDoctor = doctorSelect.value;
    const chosenSlot = timeSlotSelect.value;

    feedback.classList.add('success');
    feedback.textContent = `Thank you, ${name}! Your request for ${chosenService} (${chosenDoctor}, ${chosenSlot}) has been received. Our care team will confirm shortly.`;
    form.reset();
  });
});
