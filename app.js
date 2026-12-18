/**
 * app.js
 * Interactive Stage Controller, GSAP Scroll Choreography & RCM Portfolio Data
 */

import {
  initHeroTorusStage,
  initPillarWaveCanvases,
  initBeadedSpheresCanvas,
} from './stage-visuals.js';

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Boot 3D & Generative Canvas Visuals
  const heroStageCtrl = initHeroTorusStage();
  initPillarWaveCanvases();
  const beadedCtrl = initBeadedSpheresCanvas();

  /* ========================================================================
     1. 4-COLUMN EXPANDING PILLAR CARDS (Dribbble Frame 03 Interaction)
     ======================================================================== */
  const pillarCards = Array.from(document.querySelectorAll('[data-pillar-card]'));

  function activatePillarCard(targetCard) {
    if (!targetCard) return;
    pillarCards.forEach((card) => {
      const active = card === targetCard;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-expanded', active ? 'true' : 'false');
    });

    // Also sync the Operational Focus showcase theme if mapped
    const linkedFocus = targetCard.getAttribute('data-linked-focus');
    if (linkedFocus) {
      renderOperationalFocus(linkedFocus, false);
    }
  }

  pillarCards.forEach((card, idx) => {
    card.addEventListener('click', () => activatePillarCard(card));
    card.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 1024) {
        activatePillarCard(card);
      }
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activatePillarCard(card);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const next = pillarCards[(idx + delta + pillarCards.length) % pillarCards.length];
        next.focus();
        activatePillarCard(next);
      }
    });
  });

  /* ========================================================================
     2. OPERATIONAL FOCUS SPLIT SHOWCASE ('ART UNBOUND ODYSSEY' FRAME 07)
     ======================================================================== */
  const operationalFocusData = {
    rcm: {
      line1: 'BILLING &',
      line2: 'REVENUE',
      line3: 'INTEGRITY',
      eyebrow: '01 · RCM & BILLING ACCURACY',
      checkpoints: [
        {
          title: 'Cash Posting & EFT Reconciliation',
          detail: 'Accurate payment posting, remittance matching, and electronic fund transfer reconciliation.',
          tag: 'Cash Flow',
        },
        {
          title: 'Charge Entry & Claims Adjudication',
          detail: 'Clean front-end charge capture and claims follow-through built to prevent revenue leakage.',
          tag: 'Clean Claims',
        },
        {
          title: 'EOB Anomaly Auditing (CPT / HCPCS)',
          detail: 'Advanced Excel data filtering to investigate EOB discrepancies within CPT & HCPCS frameworks.',
          tag: 'Audit Precision',
        },
        {
          title: 'Credit, Refund & AthenaPM/One Mastery',
          detail: 'End-to-end credit balance resolution and EMR billing governance across AthenaPM & AthenaOne.',
          tag: 'Revenue Control',
        },
      ],
    },
    payer: {
      line1: 'US PAYER',
      line2: 'COVERAGE',
      line3: 'NAVIGATION',
      eyebrow: '02 · PAYER & PRIOR AUTHORIZATION',
      checkpoints: [
        {
          title: 'Commercial Payer Portal Execution',
          detail: 'Direct claim status, benefit checks, and appeals across BCBS, Cigna, Aetna, and Humana portals.',
          tag: '4 Major Payers',
        },
        {
          title: 'Medicare & Medicaid Escalations',
          detail: 'Regulatory escalation management across federal/state plans and multi-state pharmacy networks.',
          tag: 'Regulatory',
        },
        {
          title: 'Prior Authorizations & Verification',
          detail: 'Front-line eligibility evaluation, authorization tracking, and coverage guideline validation.',
          tag: 'Pre-Service',
        },
        {
          title: 'Coordination of Benefits (COB)',
          detail: 'Primary and secondary payer alignment and dispute resolution to keep collections moving.',
          tag: 'COB Control',
        },
      ],
    },
    team: {
      line1: 'MULTI-FTE',
      line2: 'OPERATIONS',
      line3: 'GOVERNANCE',
      eyebrow: '03 · TEAM & SLA LEADERSHIP',
      checkpoints: [
        {
          title: 'Multi-Functional Team Oversight (11–15 FTEs)',
          detail: 'Direct supervision of billing specialists and high-volume healthcare staffing pipelines.',
          tag: '15 FTE Peak',
        },
        {
          title: 'Strategic SOP Creation & QA Compliance',
          detail: 'Writing clear Standard Operating Procedures that standardize quality assurance metrics.',
          tag: 'SOP Governance',
        },
        {
          title: 'US Executive Stakeholder Alignment',
          detail: 'Direct SLA partnership with US Project Managers, Directors, and VPs across complex facilities.',
          tag: 'Enterprise SLA',
        },
        {
          title: 'AthenaPM / AthenaOne Onboarding',
          detail: 'Continuous EMR training programs and DISC-informed coaching built on 6-month fast-track rigor.',
          tag: 'Enablement',
        },
      ],
    },
  };

  const focusTabs = Array.from(document.querySelectorAll('[data-focus-key]'));
  const focusLine1 = document.getElementById('odyssey-title-1');
  const focusLine2 = document.getElementById('odyssey-title-2');
  const focusLine3 = document.getElementById('odyssey-title-3');
  const focusEyebrow = document.getElementById('odyssey-eyebrow');
  const focusListEl = document.getElementById('focus-checkpoints');
  const focusPanelEl = document.getElementById('focus-panel');

  function renderOperationalFocus(key, updateBeads = true) {
    const dataset = operationalFocusData[key];
    if (!dataset || !focusListEl) return;

    focusTabs.forEach((btn) => {
      const isSelected = btn.getAttribute('data-focus-key') === key;
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      if (isSelected && focusPanelEl) {
        focusPanelEl.setAttribute('aria-labelledby', btn.id);
      }
    });

    if (focusLine1) focusLine1.textContent = dataset.line1;
    if (focusLine2) focusLine2.textContent = dataset.line2;
    if (focusLine3) focusLine3.textContent = dataset.line3;
    if (focusEyebrow) focusEyebrow.textContent = dataset.eyebrow;

    if (updateBeads && beadedCtrl) {
      beadedCtrl.setTheme(key);
    }

    focusListEl.innerHTML = '';
    dataset.checkpoints.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'glass-panel-card animate-panel-in flex flex-col justify-between p-4 sm:p-5';
      li.innerHTML = `
        <div>
          <div class="flex items-start justify-between gap-2">
            <h4 class="text-sm font-semibold leading-snug text-white">${item.title}</h4>
            <span class="shrink-0 border border-[#5EDBCF]/30 bg-[#5EDBCF]/10 px-2.5 py-0.5 font-mono-hud text-xs uppercase tracking-wider text-[#5EDBCF]">
              ${item.tag}
            </span>
          </div>
          <p class="mt-2 text-xs leading-relaxed text-[#C2D0EC]">${item.detail}</p>
        </div>
      `;
      focusListEl.appendChild(li);
    });
  }

  focusTabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      renderOperationalFocus(btn.getAttribute('data-focus-key'), true);
    });
    btn.addEventListener('keydown', (e) => {
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
        const nextBtn = focusTabs[(idx + delta + focusTabs.length) % focusTabs.length];
        nextBtn.focus();
        renderOperationalFocus(nextBtn.getAttribute('data-focus-key'), true);
      }
    });
  });

  renderOperationalFocus('rcm', false);

  /* ========================================================================
     3. 23 VERIFIED CAPABILITIES MATRIX (5 DOMAIN FILTER TABS)
     ======================================================================== */
  const competencies = [
    // Revenue Cycle Operations (5)
    {
      category: 'rcm',
      categoryLabel: 'Revenue Cycle Ops',
      code: 'RCM-01',
      title: 'Cash Posting',
      summary: 'High-accuracy payment reconciliation and line-item posting across US medical billing ledgers.',
    },
    {
      category: 'rcm',
      categoryLabel: 'Revenue Cycle Ops',
      code: 'RCM-02',
      title: 'Charge Entry',
      summary: 'Clean-claim charge capture verifying modifier integrity, CPT/HCPCS codes, and payer rules.',
    },
    {
      category: 'rcm',
      categoryLabel: 'Revenue Cycle Ops',
      code: 'RCM-03',
      title: 'Credit & Refund Processes',
      summary: 'Structured credit balance auditing, payer recoupment tracking, and compliant refund workflows.',
    },
    {
      category: 'rcm',
      categoryLabel: 'Revenue Cycle Ops',
      code: 'RCM-04',
      title: 'Claims Adjudication',
      summary: 'End-to-end claim review, denial root-cause resolution, and complex payer dispute handling.',
    },
    {
      category: 'rcm',
      categoryLabel: 'Revenue Cycle Ops',
      code: 'RCM-05',
      title: 'Electronic Fund Transfer (EFT)',
      summary: 'ERA/EFT reconciliation ensuring every electronic remittance matches posted revenue.',
    },

    // Payer Network Relations (6)
    {
      category: 'payer',
      categoryLabel: 'Payer Network Relations',
      code: 'PAY-01',
      title: 'Medicare',
      summary: 'Navigating federal Medicare coverage guidelines, regulatory escalations, and reimbursement standards.',
    },
    {
      category: 'payer',
      categoryLabel: 'Payer Network Relations',
      code: 'PAY-02',
      title: 'Medicaid',
      summary: 'Managing state-specific Medicaid eligibility pipelines and multi-state pharmacy network escalations.',
    },
    {
      category: 'payer',
      categoryLabel: 'Payer Network Relations',
      code: 'PAY-03',
      title: 'Coordination of Benefits (COB)',
      summary: 'Resolving primary and secondary payer order-of-benefits to prevent payment holds and denials.',
    },
    {
      category: 'payer',
      categoryLabel: 'Payer Network Relations',
      code: 'PAY-04',
      title: 'Prior Authorization',
      summary: 'Managing clinical support submissions, authorization tracking, and pre-service clearance metrics.',
    },
    {
      category: 'payer',
      categoryLabel: 'Payer Network Relations',
      code: 'PAY-05',
      title: 'Insurance Verification',
      summary: 'Front-line member eligibility validation, plan benefit verification, and coverage parameter checks.',
    },
    {
      category: 'payer',
      categoryLabel: 'Payer Network Relations',
      code: 'PAY-06',
      title: 'EOB Discrepancies',
      summary: 'Deep-dive investigation of Explanation of Benefits anomalies using data filters and CPT/HCPCS rules.',
    },

    // EHR & Payer Portals (6)
    {
      category: 'systems',
      categoryLabel: 'EHR & Payer Portals',
      code: 'SYS-01',
      title: 'AthenaPM',
      summary: 'Hands-on mastery and staff training across Athena Practice Management billing and RCM workflows.',
    },
    {
      category: 'systems',
      categoryLabel: 'EHR & Payer Portals',
      code: 'SYS-02',
      title: 'AthenaOne',
      summary: 'Clinical and billing workflow alignment in AthenaOne to eliminate downstream revenue leakage.',
    },
    {
      category: 'systems',
      categoryLabel: 'EHR & Payer Portals',
      code: 'SYS-03',
      title: 'Blue Cross Blue Shield (BCBS)',
      summary: 'Direct portal navigation for eligibility checks, claim status verification, and payer follow-up.',
    },
    {
      category: 'systems',
      categoryLabel: 'EHR & Payer Portals',
      code: 'SYS-04',
      title: 'Cigna Portal Environment',
      summary: 'Commercial payer portal execution covering coverage verification, authorizations, and EOB review.',
    },
    {
      category: 'systems',
      categoryLabel: 'EHR & Payer Portals',
      code: 'SYS-05',
      title: 'Aetna Portal Environment',
      summary: 'Streamlined claim adjudication lookups, benefit checks, and discrepancy resolution in Aetna portals.',
    },
    {
      category: 'systems',
      categoryLabel: 'EHR & Payer Portals',
      code: 'SYS-06',
      title: 'Humana Portal Environment',
      summary: 'Direct commercial and Medicare Advantage portal workflows for timely claim and coverage validation.',
    },

    // Leadership & Compliance (6)
    {
      category: 'leadership',
      categoryLabel: 'Leadership & Compliance',
      code: 'LDR-01',
      title: 'SOP Creation',
      summary: 'Authoring and rolling out practical Standard Operating Procedures that codify best practices.',
    },
    {
      category: 'leadership',
      categoryLabel: 'Leadership & Compliance',
      code: 'LDR-02',
      title: 'Quality Assurance',
      summary: 'Structured audit scorecards, metric reviews, and compliance enforcement across 11–15 FTE teams.',
    },
    {
      category: 'leadership',
      categoryLabel: 'Leadership & Compliance',
      code: 'LDR-03',
      title: 'Workflow Realignment',
      summary: 'Diagnosing bottlenecks across billing and staffing pipelines to improve SLA throughput.',
    },
    {
      category: 'leadership',
      categoryLabel: 'Leadership & Compliance',
      code: 'LDR-04',
      title: 'Stakeholder Management',
      summary: 'Direct executive reporting and operational alignment with US Project Managers, Directors, and VPs.',
    },
    {
      category: 'leadership',
      categoryLabel: 'Leadership & Compliance',
      code: 'LDR-05',
      title: 'Microsoft Excel',
      summary: 'Advanced data filtering, EOB anomaly isolation, and KPI tracking spreadsheets for billing audits.',
    },
    {
      category: 'leadership',
      categoryLabel: 'Leadership & Compliance',
      code: 'LDR-06',
      title: 'Microsoft Teams',
      summary: 'Real-time cross-border coordination, daily huddles, and enterprise client communication.',
    },
  ];

  const competenciesGrid = document.getElementById('competencies-grid');
  const filterButtons = Array.from(document.querySelectorAll('[data-category-filter]'));
  const visibleCountEl = document.getElementById('competency-visible-count');

  function renderCompetencies(filterKey) {
    if (!competenciesGrid) return;
    const filtered =
      filterKey === 'all'
        ? competencies
        : competencies.filter((item) => item.category === filterKey);

    filterButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-category-filter') === filterKey;
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    if (visibleCountEl) {
      visibleCountEl.textContent = String(filtered.length).padStart(2, '0');
    }

    competenciesGrid.innerHTML = '';
    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'glass-panel-card animate-panel-in p-5 sm:p-6';
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="tracked-micro text-[#E2A46B]">${item.categoryLabel}</span>
          <span class="font-mono-hud text-xs text-[#5EDBCF]">${item.code}</span>
        </div>
        <h3 class="mt-3 font-display text-2xl font-semibold tracking-wide text-white">
          ${item.title}
        </h3>
        <p class="mt-2 text-sm leading-relaxed text-[#C2D0EC]">
          ${item.summary}
        </p>
      `;
      competenciesGrid.appendChild(card);
    });
  }

  filterButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      renderCompetencies(btn.getAttribute('data-category-filter'));
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const nextBtn = filterButtons[(idx + delta + filterButtons.length) % filterButtons.length];
        nextBtn.focus();
        renderCompetencies(nextBtn.getAttribute('data-category-filter'));
      }
    });
  });

  renderCompetencies('rcm');

  /* ========================================================================
     4. PERIPHERAL HUD SCROLL-SPY, LEFT '01 ->' & RIGHT CIRCULAR PROGRESS ARC
     ======================================================================== */
  const headerEl = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-section]'));
  const hudDots = Array.from(document.querySelectorAll('[data-hud-target]'));
  const hudIndexLabel = document.getElementById('hud-stage-number');
  const hudNextBtn = document.getElementById('hud-next-stage-btn');
  const hudTrackPointer = document.getElementById('hud-track-pointer');

  const stageOrder = ['overview', 'pillars', 'capabilities', 'experience', 'contacts'];
  let activeStageIdx = 0;

  function setStageUI(stageId) {
    const idx = stageOrder.indexOf(stageId);
    if (idx === -1) return;
    activeStageIdx = idx;

    if (hudIndexLabel) {
      hudIndexLabel.textContent = String(idx + 1).padStart(2, '0');
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute('data-nav-section');
      // Map 'capabilities' into 'pillars' highlight if nav has 4 links
      const matches =
        target === stageId || (stageId === 'capabilities' && target === 'pillars');
      if (matches) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    hudDots.forEach((dot) => {
      const isCurrent = dot.getAttribute('data-hud-target') === stageId;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-current', isCurrent ? 'step' : 'false');
    });
  }

  // Click left '01 ->' HUD control to smoothly advance through stages
  if (hudNextBtn) {
    hudNextBtn.addEventListener('click', () => {
      const nextIdx = (activeStageIdx + 1) % stageOrder.length;
      const nextEl = document.getElementById(stageOrder[nextIdx]);
      if (nextEl) {
        nextEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  }

  hudDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetId = dot.getAttribute('data-hud-target');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  function updateScrollHUD() {
    const scrollY = window.scrollY || 0;
    if (headerEl) {
      headerEl.classList.toggle('is-scrolled', scrollY > 36);
    }

    const docHeight = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const pct = Math.min(1, Math.max(0, scrollY / docHeight));

    if (hudTrackPointer) {
      hudTrackPointer.style.top = `${8 + pct * 84}%`;
    }

    // Update circular SVG progress arc on the active dot
    const activeArc = document.querySelector('.hud-stage-dot.is-active .hud-arc-stroke');
    if (activeArc) {
      const circumference = 53.4;
      const localProgress = Math.max(0.22, ((pct * stageOrder.length) % 1) || 0.35);
      activeArc.style.strokeDashoffset = String(circumference * (1 - localProgress));
    }

    // Deterministic stage scroll-spy (works cleanly on both compact and tall sections)
    const triggerLine = window.innerHeight * 0.38;
    let currentId = stageOrder[0];
    for (const id of stageOrder) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= triggerLine) {
        currentId = id;
      }
    }
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
      currentId = stageOrder[stageOrder.length - 1];
    }
    setStageUI(currentId);
  }

  window.addEventListener('scroll', updateScrollHUD, { passive: true });
  updateScrollHUD();

  /* ========================================================================
     5. CINEMATIC STAGE REPLAY / MOTION TOUR BUTTON
     Lets user trigger the Dribbble lighting sweep + stage choreography on demand
     ======================================================================== */
  const replayBtns = document.querySelectorAll('[data-replay-stage]');
  let tourTimers = [];

  function clearTourTimers() {
    tourTimers.forEach((id) => clearTimeout(id));
    tourTimers = [];
  }

  replayBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      clearTourTimers();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      if (heroStageCtrl) {
        heroStageCtrl.replaySweep();
      }

      if (prefersReducedMotion) return;

      // Step through Dribbble choreography: Hero Sweep -> 4-Card Grid Expansion -> Split Feature Showcase
      tourTimers.push(
        setTimeout(() => {
          const pillarsEl = document.getElementById('pillars');
          if (pillarsEl) pillarsEl.scrollIntoView({ behavior: 'smooth' });
        }, 2100),
        setTimeout(() => {
          if (pillarCards[0]) activatePillarCard(pillarCards[0]);
        }, 3100),
        setTimeout(() => {
          if (pillarCards[2]) activatePillarCard(pillarCards[2]);
        }, 4200),
        setTimeout(() => {
          const focusEl = document.getElementById('focus-showcase');
          if (focusEl) focusEl.scrollIntoView({ behavior: 'smooth' });
        }, 5400)
      );
    });
  });

  // Cancel auto-tour immediately if user scrolls manually via wheel or touch
  window.addEventListener('wheel', clearTourTimers, { passive: true });
  window.addEventListener('touchstart', clearTourTimers, { passive: true });

  /* ========================================================================
     6. GSAP SCROLL CHOREOGRAPHY (Progressive Enhancement — Never Hides Content if Offline)
     ======================================================================== */
  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    // Hero entrance choreography matching Dribbble shadow-to-light reveal
    gsap.from('.hero-reveal-item', {
      y: 24,
      opacity: 0,
      duration: 1.05,
      stagger: 0.12,
      ease: 'power3.out',
      delay: 0.15,
    });

    // 4-Column Expanding Cards materializing from deep midnight darkness
    gsap.from('.pillar-card', {
      scrollTrigger: {
        trigger: '#pillars',
        start: 'top 78%',
      },
      y: 36,
      opacity: 0,
      duration: 0.85,
      stagger: 0.11,
      ease: 'power3.out',
    });

    // Odyssey Split Showcase: Framed Beaded Art slides/scales in first, then Right Contour Panel
    gsap.from('.odyssey-art-col', {
      scrollTrigger: {
        trigger: '#focus-showcase',
        start: 'top 76%',
      },
      x: -34,
      scale: 0.95,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
    });

    gsap.from('.odyssey-copy-col', {
      scrollTrigger: {
        trigger: '#focus-showcase',
        start: 'top 76%',
      },
      x: 28,
      opacity: 0,
      duration: 0.9,
      delay: 0.16,
      ease: 'power3.out',
    });

    // Career Timeline & Credentials gentle stagger
    gsap.from('.timeline-role-card', {
      scrollTrigger: {
        trigger: '#experience',
        start: 'top 78%',
      },
      y: 28,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power2.out',
    });
  }

  /* ========================================================================
     7. MOBILE DRAWER & 1-CLICK COPY EMAIL TOAST
     ======================================================================== */
  const menuToggleBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');
  const mobileLinks = document.querySelectorAll('[data-mobile-nav-link]');

  function setMobileMenu(open) {
    if (!menuToggleBtn || !mobileDrawer) return;
    menuToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggleBtn.setAttribute(
      'aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileDrawer.classList.toggle('hidden', !open);
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (menuToggleBtn) {
    menuToggleBtn.addEventListener('click', () => {
      const open = menuToggleBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!open);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMobileMenu(false);
  });

  // One-click Copy Email across all buttons
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  const copyToast = document.getElementById('copy-toast');
  const emailAddress = 'work.araquel@gmail.com';
  let toastTimer = null;

  function showCopyFeedback(clickedBtn) {
    const labelEl = clickedBtn ? clickedBtn.querySelector('[data-copy-label]') : null;
    const originalText = labelEl ? labelEl.textContent : null;

    if (labelEl) labelEl.textContent = 'Copied!';
    if (copyToast) copyToast.classList.add('is-visible');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (labelEl && originalText) labelEl.textContent = originalText;
      if (copyToast) copyToast.classList.remove('is-visible');
    }, 2500);
  }

  function fallbackCopyText(text, clickedBtn) {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand('copy');
      showCopyFeedback(clickedBtn);
    } catch (_err) {
      // No-op
    } finally {
      document.body.removeChild(tempInput);
    }
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
          .writeText(emailAddress)
          .then(() => showCopyFeedback(btn))
          .catch(() => fallbackCopyText(emailAddress, btn));
      } else {
        fallbackCopyText(emailAddress, btn);
      }
    });
  });
})();
