document.addEventListener('DOMContentLoaded', () => {
  /* ---------------------------------------------------------
     1. Mobile Navigation Drawer
  --------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const closeMobileMenu = () => {
    mobileMenuBtn.classList.remove('is-open');
    mobileDrawer.classList.remove('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileDrawer.setAttribute('aria-hidden', 'true');
  };

  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('is-open');
    mobileMenuBtn.classList.toggle('is-open', isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
  });

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  /* ---------------------------------------------------------
     2. 100% Width 3-Image Hero Slider (No Text Overlay)
  --------------------------------------------------------- */
  const heroSlider = document.getElementById('heroSlider');
  const heroSlidesTrack = document.getElementById('heroSlides');
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const heroDots = Array.from(document.querySelectorAll('.slider-dot'));
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');

  let currentSlide = 0;
  let sliderTimer = null;
  let touchStartX = 0;

  const goToSlide = (index) => {
    const total = heroSlides.length;
    currentSlide = (index + total) % total;
    heroSlidesTrack.style.transform = `translateX(-${currentSlide * 100}%)`;

    heroSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === currentSlide));
    heroDots.forEach((dot, i) => {
      const active = i === currentSlide;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  };

  const startAutoSlide = () => {
    stopAutoSlide();
    sliderTimer = window.setInterval(() => goToSlide(currentSlide + 1), 4500);
  };

  const stopAutoSlide = () => {
    if (sliderTimer) {
      window.clearInterval(sliderTimer);
      sliderTimer = null;
    }
  };

  prevBtn.addEventListener('click', () => {
    goToSlide(currentSlide - 1);
    startAutoSlide();
  });

  nextBtn.addEventListener('click', () => {
    goToSlide(currentSlide + 1);
    startAutoSlide();
  });

  heroDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.dataset.slide || 0);
      goToSlide(target);
      startAutoSlide();
    });
  });

  heroSlider.addEventListener('mouseenter', stopAutoSlide);
  heroSlider.addEventListener('mouseleave', startAutoSlide);

  heroSlider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    stopAutoSlide();
  }, { passive: true });

  heroSlider.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) {
      goToSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
    }
    startAutoSlide();
  }, { passive: true });

  startAutoSlide();

  /* ---------------------------------------------------------
     3. Scroll Reveal & Animated Stat Counters
  --------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1100;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = current.toFixed(decimals);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals);
      }
    };
    requestAnimationFrame(step);
  };

  const statsStrip = document.querySelector('.stats-strip');
  if (statsStrip) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          document.querySelectorAll('.counter').forEach(animateCounter);
          statsObserver.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    statsObserver.observe(statsStrip);
  }

  /* ---------------------------------------------------------
     4. Scooter Model Filter Tabs
  --------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const modelCards = document.querySelectorAll('.model-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      modelCards.forEach((card) => {
        const cats = card.dataset.category || '';
        const show = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------------------------------------------------------
     5. Interactive Indian EV Savings Calculator
  --------------------------------------------------------- */
  const dailyKmInput = document.getElementById('dailyKm');
  const petrolPriceInput = document.getElementById('petrolPrice');
  const dailyKmValue = document.getElementById('dailyKmValue');
  const petrolPriceValue = document.getElementById('petrolPriceValue');
  const monthlySavingsEl = document.getElementById('monthlySavings');
  const yearlySavingsEl = document.getElementById('yearlySavings');
  const fiveYearSavingsEl = document.getElementById('fiveYearSavings');

  const formatINR = (num) => '₹' + Math.round(num).toLocaleString('en-IN');

  const updateSavings = () => {
    const kmPerDay = Number(dailyKmInput.value);
    const petrolPrice = Number(petrolPriceInput.value);

    dailyKmValue.textContent = `${kmPerDay} km / day`;
    petrolPriceValue.textContent = `₹${petrolPrice} / Litre`;

    const monthlyPetrolCost = (kmPerDay / 45) * petrolPrice * 30;
    const monthlyEvCost = kmPerDay * 0.2 * 30;
    const monthlySaved = Math.max(0, monthlyPetrolCost - monthlyEvCost);

    monthlySavingsEl.textContent = formatINR(monthlySaved);
    yearlySavingsEl.textContent = formatINR(monthlySaved * 12);
    fiveYearSavingsEl.textContent = formatINR(monthlySaved * 60);
  };

  dailyKmInput.addEventListener('input', updateSavings);
  petrolPriceInput.addEventListener('input', updateSavings);
  updateSavings();

  /* ---------------------------------------------------------
     6. Showroom Gallery Lightbox
  --------------------------------------------------------- */
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');

  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      lightboxImg.src = item.dataset.full || '';
      lightboxImg.alt = item.dataset.caption || 'Showroom Photo';
      lightboxCaption.textContent = item.dataset.caption || '';
      lightboxModal.hidden = false;
    });
  });

  const closeLightbox = () => {
    lightboxModal.hidden = true;
    lightboxImg.src = '';
  };

  closeLightboxBtn.addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  /* ---------------------------------------------------------
     7. Test Ride Booking Modal & Contact Form + Toast
  --------------------------------------------------------- */
  const bookingModal = document.getElementById('bookingModal');
  const modalModelLabel = document.getElementById('modalModelLabel');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalForm = document.getElementById('modalForm');
  const contactForm = document.getElementById('contactForm');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  const showToast = (message) => {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 4500);
  };

  document.querySelectorAll('.open-booking-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeMobileMenu();
      modalModelLabel.textContent = btn.dataset.model || 'General Enquiry';
      bookingModal.hidden = false;
      document.getElementById('modalName').focus();
    });
  });

  const closeBookingModal = () => {
    bookingModal.hidden = true;
  };

  closeModalBtn.addEventListener('click', closeBookingModal);
  bookingModal.addEventListener('click', (e) => {
    if (e.target === bookingModal) closeBookingModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBookingModal();
      closeLightbox();
    }
  });

  const isValidPhone = (phone) => phone.replace(/\D/g, '').length >= 10;

  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('modalName').value.trim();
    const phone = document.getElementById('modalPhone').value.trim();
    if (!name || !isValidPhone(phone)) {
      showToast('Please enter your name and a valid 10-digit phone number.');
      return;
    }
    closeBookingModal();
    modalForm.reset();
    showToast(`Thank you, ${name}! Our Belghoria showroom will call you shortly.`);
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('userName').value.trim();
    const phone = document.getElementById('userPhone').value.trim();
    if (!name || !isValidPhone(phone)) {
      showToast('Please enter your name and a valid 10-digit phone number.');
      return;
    }
    contactForm.reset();
    showToast(`Enquiry received, ${name}! We will reach out at ${phone}.`);
  });

  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
