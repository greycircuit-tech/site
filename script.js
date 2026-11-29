/* ==========================================================================
   GREY CIRCUIT TECHNOLOGIES — FRONTEND INTERACTION ENGINE (script.js)
   Zero-dependency Vanilla ES6+ runtime for index.html and all sub-pages.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. MAGNETIC MICRO-INTERACTIONS (NATIVE BROWSER CURSOR RESTORED)
     ------------------------------------------------------------------------ */
  function initMagneticInteractions() {
    if (prefersReducedMotion) return;

    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. DYNAMIC ISLAND HEADER, DROPDOWN, ACTIVE SECTION SPY & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const nav = document.getElementById('site-nav');
    if (!nav) return;

    // Dropdown menu toggle
    const dropdowns = nav.querySelectorAll('.nav-dropdown');
    const closeAllDropdowns = () => {
      dropdowns.forEach((dd) => {
        dd.classList.remove('is-open');
        dd.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
      });
    };

    dropdowns.forEach((dd) => {
      const trigger = dd.querySelector('.nav-dropdown-trigger');
      trigger?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dd.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.nav-dropdown')) closeAllDropdowns();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllDropdowns();
    });

    // Scroll behavior: compact island + hide on fast downward scroll
    let lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
      const currentY = window.scrollY;
      nav.classList.toggle('is-scrolled', currentY > 40);

      if (currentY > 280 && currentY - lastScrollY > 14) {
        nav.classList.add('is-hidden');
        closeAllDropdowns();
      } else if (lastScrollY - currentY > 10 || currentY < 120) {
        nav.classList.remove('is-hidden');
      }
      lastScrollY = currentY;
    }, { passive: true });

    // Active section tracking via IntersectionObserver
    const sectionLinks = new Map();
    nav.querySelectorAll('[data-nav-section]').forEach((link) => {
      sectionLinks.set(link.getAttribute('data-nav-section'), link);
    });

    if ('IntersectionObserver' in window && sectionLinks.size > 0) {
      const spyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-section') || entry.target.id;
            sectionLinks.forEach((l, key) => l.classList.toggle('is-active-section', key === id));
          }
        });
      }, { rootMargin: '-35% 0px -55% 0px' });

      document.querySelectorAll('section[id]').forEach((sec) => spyObserver.observe(sec));
    }

    // Mobile slide-out drawer
    const drawerToggle = document.getElementById('mobile-drawer-toggle');
    const drawerClose = document.getElementById('mobile-drawer-close');
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');

    if (drawerToggle && drawer && backdrop) {
      const setDrawerState = (open) => {
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', String(!open));
        drawerToggle.setAttribute('aria-expanded', String(open));
        backdrop.hidden = !open;
        document.body.style.overflow = open ? 'hidden' : '';
      };

      drawerToggle.addEventListener('click', () => setDrawerState(true));
      drawerClose?.addEventListener('click', () => setDrawerState(false));
      backdrop.addEventListener('click', () => setDrawerState(false));
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setDrawerState(false));
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. SCROLL-DRIVEN REVEALS & ANIMATED METRIC COUNTERS
     ------------------------------------------------------------------------ */
  function initScrollRevealsAndCounters() {
    // Support both new `.reveal-on-scroll` and existing subpage `.project-reveal` / `.rev-up`
    document.body.classList.add('project-motion-enabled');
    const revealTargets = document.querySelectorAll('.reveal-on-scroll, .project-reveal, .project-hero-art');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

      revealTargets.forEach((el) => revealObserver.observe(el));
    }

    // Animated Technical Telemetry Counters
    const counterEls = document.querySelectorAll('[data-counter]');
    if (counterEls.length === 0) return;

    const animateCounter = (el) => {
      const target = parseFloat(el.getAttribute('data-counter') || '0');
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      if (prefersReducedMotion) {
        el.textContent = target.toFixed(decimals);
        return;
      }

      const duration = 1400;
      const startTime = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = current.toFixed(decimals);
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target.toFixed(decimals);
        }
      };
      requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });

      counterEls.forEach((el) => counterObserver.observe(el));
    } else {
      counterEls.forEach(animateCounter);
    }
  }

  /* ------------------------------------------------------------------------
     4. EXECUTION MODEL (#approach) CIRCUIT LINE SCROLL TRACKER
     ------------------------------------------------------------------------ */
  function initCircuitTimeline() {
    const timeline = document.getElementById('circuit-timeline') || document.getElementById('approach');
    const pathFill = document.getElementById('circuit-path-fill');
    const steps = document.querySelectorAll('.meth-step');
    if (!timeline || !pathFill || steps.length === 0) return;

    const updateTimeline = () => {
      const rect = timeline.getBoundingClientRect();
      const viewHeight = window.innerHeight;
      const startOffset = viewHeight * 0.65;
      const scrolled = startOffset - rect.top;
      const percentage = Math.max(0, Math.min(100, (scrolled / rect.height) * 100));
      pathFill.style.height = `${percentage}%`;

      steps.forEach((step) => {
        const stepRect = step.getBoundingClientRect();
        const isActive = stepRect.top < viewHeight * 0.68;
        const node = step.querySelector('.circuit-node');
        const content = step.querySelector('.step-content');
        node?.classList.toggle('active', isActive);
        content?.classList.toggle('is-active', isActive);
        if (content) content.style.opacity = isActive ? '1' : '0.25';
      });
    };

    window.addEventListener('scroll', updateTimeline, { passive: true });
    window.addEventListener('resize', updateTimeline);
    updateTimeline();
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE INQUIRY / LEAD CAPTURE FORM & JSON PAYLOAD BUILDER
     ------------------------------------------------------------------------ */
  function initLeadCaptureForm() {
    const form = document.getElementById('inquiry-form');
    if (!form) return;

    const feedbackEl = document.getElementById('form-feedback');
    const jsonPreviewEl = document.getElementById('inquiry-json-preview');
    const copyJsonBtn = document.getElementById('copy-json-btn');

    const setFieldError = (name, message) => {
      const input = form.elements[name];
      const errEl = form.querySelector(`[data-error-for="${name}"]`);
      if (input) input.classList.toggle('is-invalid', Boolean(message));
      if (errEl) errEl.textContent = message || '';
    };

    const validateAndBuildPayload = () => {
      const name = String(form.elements.name?.value || '').trim();
      const email = String(form.elements.email?.value || '').trim();
      const organization = String(form.elements.organization?.value || '').trim();
      const domain = String(form.elements.domain?.value || 'General').trim();
      const message = String(form.elements.message?.value || '').trim();

      let valid = true;
      setFieldError('name', '');
      setFieldError('email', '');
      setFieldError('message', '');

      if (name.length < 2) {
        setFieldError('name', 'Please enter your name.');
        valid = false;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setFieldError('email', 'Please enter a valid work email address.');
        valid = false;
      }

      if (message.length < 12) {
        setFieldError('message', 'Please share a brief description of your requirement (min 12 chars).');
        valid = false;
      }

      const payload = {
        schema: 'gct.lead.inquiry.v2',
        timestamp: new Date().toISOString(),
        contact: {
          name,
          email,
          organization: organization || 'Unspecified'
        },
        engagement: {
          primary_practice: domain,
          requirement_summary: message
        },
        source: window.location.href
      };

      return { valid, payload };
    };

    copyJsonBtn?.addEventListener('click', async () => {
      const { valid, payload } = validateAndBuildPayload();
      if (!valid) {
        if (feedbackEl) {
          feedbackEl.textContent = 'Please complete the highlighted fields before generating the JSON brief.';
          feedbackEl.classList.remove('is-success');
        }
        return;
      }

      const jsonString = JSON.stringify(payload, null, 2);
      if (jsonPreviewEl) {
        jsonPreviewEl.hidden = false;
        jsonPreviewEl.textContent = jsonString;
      }

      try {
        await navigator.clipboard.writeText(jsonString);
        if (feedbackEl) {
          feedbackEl.textContent = 'Structured JSON payload copied to clipboard and displayed below.';
          feedbackEl.classList.add('is-success');
        }
      } catch {
        if (feedbackEl) {
          feedbackEl.textContent = 'Structured JSON payload prepared below.';
          feedbackEl.classList.add('is-success');
        }
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const { valid, payload } = validateAndBuildPayload();
      if (!valid) return;

      const jsonString = JSON.stringify(payload, null, 2);
      if (jsonPreviewEl) {
        jsonPreviewEl.hidden = false;
        jsonPreviewEl.textContent = jsonString;
      }

      const subject = encodeURIComponent(`[GCT Inquiry] ${payload.engagement.primary_practice} — ${payload.contact.organization}`);
      const body = encodeURIComponent(
        `Name: ${payload.contact.name}\n` +
        `Email: ${payload.contact.email}\n` +
        `Organization: ${payload.contact.organization}\n` +
        `Practice Area: ${payload.engagement.primary_practice}\n\n` +
        `Requirement:\n${payload.engagement.requirement_summary}\n\n` +
        `--- Structured Telemetry ---\n${jsonString}`
      );

      if (feedbackEl) {
        feedbackEl.textContent = 'Inquiry validated. Opening your email client with the structured brief...';
        feedbackEl.classList.add('is-success');
      }

      window.location.href = `mailto:contact@greycircuit.tech?subject=${subject}&body=${body}`;
    });
  }

  /* ------------------------------------------------------------------------
     6. SUB-PAGE SEARCH & FILTERING (services/*)
     ------------------------------------------------------------------------ */
  function initSubpageDiscovery() {
    // Services sub-pages search
    const serviceSearchInput = document.querySelector('#cybersecurity-search, #automation-search, #software-search, #service-search');
    if (serviceSearchInput) {
      const cards = Array.from(document.querySelectorAll('.service-result'));
      const statusEl = document.querySelector('.service-search-status');

      const filterServices = (term) => {
        const q = term.trim().toLowerCase();
        let matches = 0;
        cards.forEach((card) => {
          const haystack = `${card.getAttribute('data-search') || ''} ${card.textContent || ''}`.toLowerCase();
          const isMatch = !q || haystack.includes(q);
          card.hidden = !isMatch;
          card.classList.toggle('is-match', Boolean(q && isMatch));
          if (isMatch) matches++;
        });
        if (statusEl) {
          statusEl.textContent = q ? `${matches} matching capability${matches === 1 ? '' : 's'} for "${term}"` : '';
        }
      };

      serviceSearchInput.addEventListener('input', (e) => filterServices(e.target.value));
      document.querySelectorAll('[data-service-term]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const term = btn.getAttribute('data-service-term') || '';
          serviceSearchInput.value = term;
          filterServices(term);
        });
      });
    }

    // Projects directory search & tag filtering
    const projectSearchInput = document.getElementById('project-search');
    if (projectSearchInput) {
      const projectCards = Array.from(document.querySelectorAll('.project-result'));
      const statusEl = document.querySelector('.project-search-status');
      const emptyEl = document.querySelector('.project-empty-state');
      let activeTag = 'all';

      const applyProjectFilters = () => {
        const q = projectSearchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        projectCards.forEach((card) => {
          const searchBlob = `${card.getAttribute('data-project-search') || ''} ${card.textContent || ''}`.toLowerCase();
          const tagsBlob = (card.getAttribute('data-project-tags') || '').toLowerCase();
          const matchesQuery = !q || searchBlob.includes(q);
          const matchesTag = activeTag === 'all' || tagsBlob.includes(activeTag);
          const show = matchesQuery && matchesTag;

          card.hidden = !show;
          card.classList.toggle('is-match', Boolean((q || activeTag !== 'all') && show));
          if (show) visibleCount++;
        });

        if (emptyEl) emptyEl.hidden = visibleCount > 0;
        if (statusEl) {
          statusEl.textContent = (q || activeTag !== 'all')
            ? `Showing ${visibleCount} project${visibleCount === 1 ? '' : 's'}`
            : '';
        }
      };

      projectSearchInput.addEventListener('input', applyProjectFilters);

      document.querySelectorAll('[data-project-term]').forEach((btn) => {
        btn.addEventListener('click', () => {
          projectSearchInput.value = btn.getAttribute('data-project-term') || '';
          applyProjectFilters();
        });
      });

      document.querySelectorAll('[data-project-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTag = (btn.getAttribute('data-project-filter') || 'all').toLowerCase();
          document.querySelectorAll('[data-project-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
          applyProjectFilters();
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. DYNAMIC CMS HYDRATION (BUILD LAB PROJECTS & INSIGHTS)
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getCategoryPillClass(categorySlug, categoryName, index) {
    const cat = String(categorySlug || categoryName || '').toLowerCase();
    if (cat.includes('sec') || cat.includes('cyber') || cat.includes('cloud')) {
      return 'status-pill-sec';
    }
    if (cat.includes('ai') || cat.includes('agent') || cat.includes('soft')) {
      return 'status-pill-ai';
    }
    if (cat.includes('ops') || cat.includes('auto') || cat.includes('iot') || cat.includes('robot')) {
      return 'status-pill-ops';
    }
    const defaults = ['status-pill-sec', 'status-pill-ops', 'status-pill-ai'];
    return defaults[index % defaults.length];
  }

  function getLabUrls(cfg) {
    const isLocal = typeof window !== 'undefined' && (
      window.location.hostname === '127.0.0.1' || 
      window.location.hostname === 'localhost' ||
      window.location.protocol === 'file:'
    );
    const catalogueUrl = isLocal ? '/projects/' : 'https://labs.greycircuit.tech';
    return {
      catalogueUrl,
      getDetailUrl: (slug) => {
        if (isLocal) {
          return `/projects/documentation.html?slug=${encodeURIComponent(slug)}`;
        }
        return `https://labs.greycircuit.tech/documentation.html?slug=${encodeURIComponent(slug)}`;
      }
    };
  }

  async function hydrateProjectsSection(cfg) {
    const grid = document.getElementById('featured-projects-grid');
    if (!grid) return;

    const { catalogueUrl, getDetailUrl } = getLabUrls(cfg);

    // Update section links to point to Build Lab
    const allLink = document.getElementById('section-04-all-link');
    if (allLink) allLink.setAttribute('href', catalogueUrl);

    const footerCta = document.getElementById('section-04-footer-cta');
    if (footerCta) footerCta.setAttribute('href', catalogueUrl);

    try {
      if (!cfg || !cfg.supabaseUrl || !cfg.anonKey) {
        throw new Error('Supabase client credentials not configured');
      }

      // Query top 3 published, visible, featured projects sorted by sort_order
      const res = await fetch(
        `${cfg.supabaseUrl}/rest/v1/lab_projects?status=eq.published&visibility=eq.true&is_featured=eq.true&order=sort_order.asc&limit=3`,
        {
          headers: {
            apikey: cfg.anonKey,
            Authorization: `Bearer ${cfg.anonKey}`
          }
        }
      );

      if (!res.ok) {
        throw new Error(`Failed to fetch featured lab projects: HTTP ${res.status}`);
      }

      const projects = await res.json();
      if (!Array.isArray(projects)) {
        throw new Error('Invalid project response format');
      }

      // Defensive integrity filter: Strictly published, visible, featured, ordered by sort_order
      const validProjects = projects
        .filter(p => p && p.status === 'published' && p.visibility === true && p.is_featured === true && p.slug && p.title && (Number.isInteger(p.sort_order) ? p.sort_order > 0 : true))
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

      // Handle Empty State: 0 featured projects
      if (validProjects.length === 0) {
        grid.classList.remove('featured-single', 'featured-dual', 'featured-trio');
        grid.innerHTML = `
          <div class="empty-projects-state font-jetbrains text-muted text-center py-4" style="grid-column: 1 / -1; padding: 2.5rem 1rem; border: 1px dashed rgba(255, 255, 255, 0.1); border-radius: 12px; background: rgba(255, 255, 255, 0.015);">
            <p style="margin: 0; font-size: 13px; color: var(--text-secondary);">No featured engineering projects are currently spotlighted. Explore our active systems and releases in the Build Lab catalogue.</p>
            <a href="${catalogueUrl}" class="header-link font-mono mt-3" style="display: inline-block; font-size: 12px; color: #7dd3fc; text-decoration: none;">Explore Build Lab Catalogue →</a>
          </div>
        `;
        return;
      }

      // Dynamic Grid Balancing
      grid.classList.remove('featured-single', 'featured-dual', 'featured-trio');
      if (validProjects.length === 1) grid.classList.add('featured-single');
      else if (validProjects.length === 2) grid.classList.add('featured-dual');
      else if (validProjects.length >= 3) grid.classList.add('featured-trio');

      const escapeProjectHtml = escapeHtml;

      // Render Project Preview Cards matching exact corporate design system
      grid.innerHTML = validProjects.map((p, idx) => {
        const slotNum = String(p.sort_order || idx + 1).padStart(2, '0');
        const pillClass = getCategoryPillClass(p.category_slug, p.category_name, idx);
        const categoryDisplay = (p.category_name || p.category_slug || 'Engineering').toUpperCase();
        const title = p.title || 'Untitled Project';
        const desc = p.short_description || p.tagline || '';
        const tags = (Array.isArray(p.technologies) && p.technologies.length > 0 ? p.technologies : (p.tags || [])).slice(0, 3);
        const detailUrl = getDetailUrl(p.slug);

        return `
          <article class="project-preview-card glass-panel reveal-on-scroll is-visible">
            <div class="project-card-meta">
              <span class="project-card-kicker font-mono text-2xs text-grey-500">CASE STUDY // ${slotNum}</span>
              <span class="status-pill ${pillClass}">${escapeProjectHtml(categoryDisplay)}</span>
            </div>
            <h3 class="font-display">${escapeProjectHtml(title)}</h3>
            <p>${escapeProjectHtml(desc)}</p>
            <div class="project-tags">
              ${tags.map(t => `<span>${escapeProjectHtml(t)}</span>`).join('')}
            </div>
            <div class="project-card-footer">
              <a href="${detailUrl}" class="project-card-cta" aria-label="Explore ${escapeProjectHtml(title)} documentation">
                <span>Documentation</span>
                <span class="cta-arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        `;
      }).join('');

    } catch (err) {
      console.warn('[GCT Section 04] Featured projects query fallback:', err.message);
      grid.classList.remove('featured-single', 'featured-dual', 'featured-trio');
      grid.innerHTML = `
        <div class="empty-projects-state font-jetbrains text-muted text-center py-4" style="grid-column: 1 / -1; padding: 2.5rem 1rem; border: 1px dashed rgba(255, 255, 255, 0.1); border-radius: 12px; background: rgba(255, 255, 255, 0.015);">
          <p style="margin: 0; font-size: 13px; color: var(--text-secondary);">No featured engineering projects are currently spotlighted. Explore our active systems and releases in the Build Lab catalogue.</p>
          <a href="${catalogueUrl}" class="header-link font-mono mt-3" style="display: inline-block; font-size: 12px; color: #7dd3fc; text-decoration: none;">Explore Build Lab Catalogue →</a>
        </div>
      `;
    }
  }

  async function hydrateInsightsSection(cfg, popularData) {
    const grid = document.getElementById('insights-grid');
    if (!grid) return;

    // Loading State: Restrained Skeletons
    grid.classList.remove('featured-single', 'featured-dual', 'featured-trio');
    grid.innerHTML = `
      <div class="insights-skeleton-card glass-panel" aria-hidden="true">
        <div class="skeleton-shimmer skeleton-cover"></div>
        <div class="skeleton-shimmer skeleton-pill"></div>
        <div class="skeleton-shimmer skeleton-title"></div>
        <div class="skeleton-shimmer skeleton-text"></div>
        <div class="skeleton-shimmer skeleton-meta"></div>
      </div>
    `;

    try {
      if (!cfg || !cfg.supabaseUrl || !cfg.anonKey) {
        throw new Error('Supabase client credentials not configured');
      }

      let articles = [];
      const hasExplicitPinned = Boolean(popularData && Array.isArray(popularData.pinnedSlugs));
      const rawPinnedSlugs = hasExplicitPinned ? popularData.pinnedSlugs : [];

      // Sanitize and deduplicate pinned slugs preserving exact slot order
      const seenSlugs = new Set();
      const pinnedSlugs = [];
      for (const s of rawPinnedSlugs) {
        if (!s || typeof s !== 'string') continue;
        const norm = s.trim();
        if (norm && !seenSlugs.has(norm.toLowerCase())) {
          seenSlugs.add(norm.toLowerCase());
          pinnedSlugs.push(norm);
        }
      }

      // Step A: Attempt to retrieve pinned articles if specified
      if (pinnedSlugs.length > 0) {
        try {
          const inFilter = pinnedSlugs.map(s => `"${s}"`).join(',');
          const pinnedRes = await fetch(
            `${cfg.supabaseUrl}/rest/v1/articles?status=eq.published&slug=in.(${inFilter})&select=id,title,slug,status,excerpt,featured_image,reading_time_minutes,published_at,category_id,categories(id,name,slug,accent_color),authors(id,name)`,
            { headers: { apikey: cfg.anonKey } }
          );
          if (pinnedRes.ok) {
            const fetchedPinned = await pinnedRes.json();
            if (Array.isArray(fetchedPinned)) {
              // Strictly preserve exact CMS slot order
              articles = pinnedSlugs
                .map(s => fetchedPinned.find(a => a && a.slug && a.slug.trim().toLowerCase() === s.toLowerCase() && (!a.status || a.status === 'published')))
                .filter(Boolean);
            }
          }
        } catch (pinnedErr) {
          console.warn('[GCT Insights] Pinned articles query fallback:', pinnedErr.message);
        }
      }

      // Step B: ONLY backfill with latest published articles if NO pinned configuration was provided at all
      // Empty CMS slots must strictly remain empty and not be populated with unrelated articles
      if (!hasExplicitPinned && articles.length < 3) {
        const recentRes = await fetch(
          `${cfg.supabaseUrl}/rest/v1/articles?status=eq.published&select=id,title,slug,status,excerpt,featured_image,reading_time_minutes,published_at,category_id,categories(id,name,slug,accent_color),authors(id,name)&order=published_at.desc&limit=6`,
          { headers: { apikey: cfg.anonKey } }
        );
        if (recentRes.ok) {
          const recentArticles = await recentRes.json();
          if (Array.isArray(recentArticles)) {
            const existingSlugs = new Set(articles.map(a => a.slug));
            for (const ra of recentArticles) {
              if (articles.length >= 3) break;
              if (ra && (!ra.status || ra.status === 'published') && !existingSlugs.has(ra.slug)) {
                articles.push(ra);
                existingSlugs.add(ra.slug);
              }
            }
          }
        }
      }

      // Defensive integrity filter: Strictly published only
      articles = articles.filter(a => a && (!a.status || a.status === 'published') && a.slug && a.title);

      // Empty State
      if (articles.length === 0) {
        grid.classList.remove('featured-single', 'featured-dual', 'featured-trio');
        grid.innerHTML = `
          <div class="empty-insights-state font-jetbrains text-muted text-center py-4" style="grid-column: 1 / -1; padding: 2.5rem 1rem; border: 1px dashed rgba(255, 255, 255, 0.1); border-radius: 12px; background: rgba(255, 255, 255, 0.015);">
            <p style="margin: 0; font-size: 13px; color: var(--text-secondary);">New research publications and technical field notes are currently in editorial review.</p>
          </div>
        `;
        return;
      }

      // Success State
      grid.classList.remove('featured-single', 'featured-dual', 'featured-trio');
      if (articles.length === 1) grid.classList.add('featured-single');
      else if (articles.length === 2) grid.classList.add('featured-dual');
      else if (articles.length === 3) grid.classList.add('featured-trio');

      const SERIES_MAP = {
        'gct-threatscape': { name: 'GCT THREATSCAPE', accent: '#f43f5e', class: 'series-threatscape' },
        'gct-field-notes': { name: 'GCT Cybersecurity Field Notes', accent: '#38bdf8', class: 'series-field-notes' },
        'cybersecurity-intelligence': { name: 'Cybersecurity Intelligence Series', accent: '#7c3aed', class: 'series-cybersecurity-intelligence' },
        'regulatory-compliance': { name: 'Cybersecurity Regulatory & Compliance Series', accent: '#f59e0b', class: 'series-regulatory-compliance' },
        'automation-engineering': { name: 'Automation & Engineering', accent: '#10b981', class: 'series-automation-engineering' },
        'research-whitepapers': { name: 'Research & Whitepapers', accent: '#c4b5fd', class: 'series-research-whitepapers' },
        '60abe20f-db1e-4e1c-87b0-2a163df609e4': { name: 'GCT THREATSCAPE', accent: '#f43f5e', class: 'series-threatscape' },
        'dac2f9ab-0df2-41e9-9dfc-0e6a79549a4c': { name: 'GCT Cybersecurity Field Notes', accent: '#38bdf8', class: 'series-field-notes' },
        '40580317-0092-470e-bc55-a16fc4fe23e5': { name: 'Cybersecurity Intelligence Series', accent: '#7c3aed', class: 'series-cybersecurity-intelligence' },
        '3c080890-182f-4d70-9295-7f3da2babdd7': { name: 'Cybersecurity Regulatory & Compliance Series', accent: '#f59e0b', class: 'series-regulatory-compliance' },
        '9d20122e-02dd-47c5-b67a-bf3f97930d4d': { name: 'Automation & Engineering', accent: '#10b981', class: 'series-automation-engineering' },
        '5bde1b8d-0d1b-449a-aaa9-b7c52ac3b517': { name: 'Research & Whitepapers', accent: '#c4b5fd', class: 'series-research-whitepapers' }
      };

      function resolveArticleImageUrl(rawPath, baseUrl, slug) {
        const s = String(slug || '').toLowerCase();
        const fallbackCover = s.includes('hidden') || s.includes('surface')
          ? 'https://raw.githubusercontent.com/greycircuit-tech/site-assets/refs/heads/main/Blog-Assets/The%20Hidden%20Attack%20Surface%20Why%20Your%20Biggest%20Cybersecurity%20Risk%20May%20Already%20Be%20Inside%20Your%20Organisation/blog1-cover-pic.avif'
          : (s.includes('agent') || s.includes('security-risk') ? 'https://raw.githubusercontent.com/greycircuit-tech/site-assets/refs/heads/main/Blog-Assets/When%20AI%20Agents%20Become%20an%20Enterprise%20Security%20Risk/blog2-cover-pic.avif' : null);

        if (!rawPath || typeof rawPath !== 'string') return fallbackCover;
        let trimmed = rawPath.trim();
        if (!trimmed) return fallbackCover;
        if (/^(?:javascript|data|file|vbscript):/i.test(trimmed)) return null;

        // Clean up expired GitHub raw tokens which cause 404
        if (trimmed.includes('raw.githubusercontent.com') && trimmed.includes('?token=')) {
          trimmed = trimmed.split('?')[0];
        }

        // Remap legacy broken database image path to verified asset URL
        if (trimmed.includes('Neon%20Cybersecurity') || trimmed.includes('Neon Cybersecurity')) {
          trimmed = 'https://raw.githubusercontent.com/greycircuit-tech/site-assets/refs/heads/main/Blog-Assets/The%20Hidden%20Attack%20Surface%20Why%20Your%20Biggest%20Cybersecurity%20Risk%20May%20Already%20Be%20Inside%20Your%20Organisation/blog1-cover-pic.avif';
        }

        if (/^https:\/\//i.test(trimmed)) return trimmed;
        if (/^http:\/\//i.test(trimmed)) return null;
        try {
          const loc = new URL(baseUrl || window.location.href);
          const cleanRelative = trimmed.replace(/^\/+/, '');
          const baseDir = loc.pathname.substring(0, loc.pathname.lastIndexOf('/') + 1) || '/';
          return new URL(cleanRelative, loc.origin + baseDir).href;
        } catch (e) {
          return fallbackCover;
        }
      }

      grid.innerHTML = articles.map(a => {
        const catObj = a.categories || {};
        const catSlug = catObj.slug || a.category_id || '';
        const mapped = SERIES_MAP[catSlug] || SERIES_MAP[a.category_id] || {};
        const meta = {
          name: catObj.name || mapped.name || 'Insights & Research',
          accent: catObj.accent_color || mapped.accent || '#c4b5fd',
          class: mapped.class || 'series-research-whitepapers'
        };

        const authorName = (a.authors && a.authors.name) || a.author || 'Ajoy A G';
        const dateStr = a.published_at
          ? new Date(a.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : 'Nov 2026';

        const resolvedImg = resolveArticleImageUrl(a.featured_image, window.location.href, a.slug);
        const slugLower = String(a.slug || '').toLowerCase();
        const fallbackCover = slugLower.includes('hidden') || slugLower.includes('surface')
          ? 'https://raw.githubusercontent.com/greycircuit-tech/site-assets/refs/heads/main/Blog-Assets/The%20Hidden%20Attack%20Surface%20Why%20Your%20Biggest%20Cybersecurity%20Risk%20May%20Already%20Be%20Inside%20Your%20Organisation/blog1-cover-pic.avif'
          : (slugLower.includes('agent') || slugLower.includes('security-risk') ? 'https://raw.githubusercontent.com/greycircuit-tech/site-assets/refs/heads/main/Blog-Assets/When%20AI%20Agents%20Become%20an%20Enterprise%20Security%20Risk/blog2-cover-pic.avif' : '');

        const coverHtml = resolvedImg
          ? `<div class="insight-cover-wrap">
               <img src="${escapeHtml(resolvedImg)}" alt="${escapeHtml(a.title)}" class="insight-cover-img" loading="lazy" onerror="if(this.src && !this.src.includes('blog-assets') && '${fallbackCover}'){ this.src='${fallbackCover}'; } else { this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex'; }" />
               <div class="insight-cover-fallback" style="display: none; background: radial-gradient(circle at 80% 20%, ${meta.accent}22, transparent 65%), linear-gradient(135deg, rgba(20, 24, 35, 0.95), rgba(10, 12, 18, 0.98));">
                 <div class="insight-cover-accent-bar" style="background: ${meta.accent};"></div>
                 <span class="insight-cover-kicker font-mono text-2xs uppercase tracking-widest" style="color: ${meta.accent};">${escapeHtml(meta.name)}</span>
               </div>
             </div>`
          : `<div class="insight-cover-wrap">
               <div class="insight-cover-fallback" style="display: flex; background: radial-gradient(circle at 80% 20%, ${meta.accent}22, transparent 65%), linear-gradient(135deg, rgba(20, 24, 35, 0.95), rgba(10, 12, 18, 0.98));">
                 <div class="insight-cover-accent-bar" style="background: ${meta.accent};"></div>
                 <span class="insight-cover-kicker font-mono text-2xs uppercase tracking-widest" style="color: ${meta.accent};">${escapeHtml(meta.name)}</span>
               </div>
             </div>`;

        // Direct canonical article URL on public blog
        const articleUrl = `https://blogs.greycircuit.tech/article?slug=${encodeURIComponent(a.slug)}`;

        return `
          <a href="${articleUrl}" class="insight-card glass-panel article-card ${meta.class} reveal-on-scroll is-visible" data-series="${escapeHtml(catSlug)}">
            ${coverHtml}
            <div class="insight-card-content">
              <div class="status-pill font-mono text-2xs uppercase tracking-widest" style="color: ${meta.accent}; border-color: ${meta.accent}44;">
                ${escapeHtml(meta.name)}
              </div>
              <h3 class="font-display">${escapeHtml(a.title)}</h3>
              <p>${escapeHtml(a.excerpt || '')}</p>
            </div>
            <div class="article-meta font-mono text-2xs">
              <span>By ${escapeHtml(authorName)} • ${dateStr}</span>
              <span class="article-read-action font-mono text-2xs" style="color: ${meta.accent};">Read Publication <span aria-hidden="true">→</span></span>
            </div>
          </a>
        `;
      }).join('');

    } catch (err) {
      console.warn('[GCT Insights] Failed to retrieve publications:', err.message);
      grid.classList.remove('featured-single', 'featured-dual', 'featured-trio');
      grid.innerHTML = `
        <div class="insights-error-state font-jetbrains text-muted text-center py-4" style="grid-column: 1 / -1; padding: 2.5rem 1rem; border: 1px solid rgba(244, 63, 94, 0.25); border-radius: 12px; background: rgba(244, 63, 94, 0.03);">
          <p style="margin: 0 0 0.5rem; font-size: 13px; color: #f43f5e; font-weight: 500;">Unable to load publications at this time.</p>
          <p style="margin: 0; font-size: 12px; color: var(--text-muted);">Please check back shortly or <a href="https://blogs.greycircuit.tech" style="color: var(--accent-cyan); text-decoration: underline;" target="_blank" rel="noopener noreferrer">browse all publications directly on the blog ↗</a></p>
        </div>
      `;
    }
  }

  async function initDynamicCmsContent() {
    const cfg = window.__GCT_CONFIG__ || null;
    if (!cfg || !cfg.supabaseUrl || !cfg.anonKey) return;

    // Hydrate Section 04 — Engineered Outcomes from Build Lab Featured Projects
    hydrateProjectsSection(cfg);

    let popularHandled = false;
    let popularData = null;

    try {
      const res = await fetch(`${cfg.supabaseUrl}/rest/v1/published_sections?select=*`, {
        headers: { apikey: cfg.anonKey }
      }).catch(() => null);

      if (res && res.ok) {
        const sections = await res.json();
        if (Array.isArray(sections)) {
          for (const sec of sections) {
            const data = sec.published_data;
            if (!data) continue;

            if (sec.section_key === 'hero') {
              const headlineEl = document.querySelector('.hero-headline, h1.font-display');
              if (headlineEl && data.headline) {
                const words = data.headline.trim().split(/\s+/);
                if (words.length === 3) {
                  headlineEl.innerHTML = `
                    <span class="hero-line hero-line-1"><span class="hero-word">${escapeHtml(words[0])}</span> <span class="hero-word text-gradient-slate">${escapeHtml(words[1])}</span></span>
                    <span class="hero-line hero-line-2"><span class="hero-word">${escapeHtml(words[2])}</span></span>
                  `;
                } else {
                  headlineEl.textContent = data.headline;
                }
              }
              const subheadEl = document.querySelector('.hero-subheadline, p.hero-subhead');
              if (subheadEl && data.subheadline) subheadEl.textContent = data.subheadline;
              const eyebrowEl = document.querySelector('.hero-badge, .status-pill');
              if (eyebrowEl && data.eyebrow) eyebrowEl.textContent = data.eyebrow;
            } else if (sec.section_key === 'about') {
              const taglineEl = document.querySelector('#about .section-heading-lg');
              if (taglineEl && data.tagline) taglineEl.textContent = data.tagline;
              const p1 = document.querySelector('#about .narrative-block p:first-of-type');
              if (p1 && data.paragraph1) p1.textContent = data.paragraph1;
              const p2 = document.querySelector('#about .narrative-block p:nth-of-type(2)');
              if (p2 && data.paragraph2) p2.textContent = data.paragraph2;
            } else if (sec.section_key === 'metrics' && Array.isArray(data.metrics)) {
              const cards = document.querySelectorAll('.telemetry-card, .metric-card');
              data.metrics.forEach((m, idx) => {
                if (cards[idx]) {
                  const valEl = cards[idx].querySelector('.telemetry-value, .metric-val, .metric-value, [data-counter-target]');
                  const lblEl = cards[idx].querySelector('.telemetry-label, .metric-label, .metric-title');
                  if (valEl && m.value) valEl.textContent = m.value;
                  if (lblEl && m.label) lblEl.textContent = m.label;
                }
              });
            } else if (sec.section_key === 'sec03' && Array.isArray(data.standards)) {
              const items = document.querySelectorAll('.outcomes-strip .outcome-item');
              data.standards.forEach((st, idx) => {
                if (items[idx]) {
                  const kicker = items[idx].querySelector('.outcome-kicker');
                  const strong = items[idx].querySelector('strong');
                  const p = items[idx].querySelector('p');
                  if (kicker && st.kicker) kicker.textContent = st.kicker;
                  if (strong && st.title) strong.textContent = st.title;
                  if (p && st.description) p.textContent = st.description;
                }
              });
            } else if (sec.section_key === 'popular') {
              popularHandled = true;
              popularData = data;
              hydrateInsightsSection(cfg, data);
            } else if (sec.section_key === 'sec09') {
              const emailLinks = document.querySelectorAll('a[href^="mailto:security@"]');
              emailLinks.forEach(el => {
                if (data.contactEmail) el.setAttribute('href', `mailto:${data.contactEmail}`);
              });
            }
          }
        }
      }
    } catch (err) {
      console.debug('[GCT Dynamic CMS] Running in offline fallback mode.');
    }

    // Always ensure Section 08 insights are hydrated even if published_sections didn't include popular
    if (!popularHandled) {
      hydrateInsightsSection(cfg, popularData);
    }
  }

  /* ------------------------------------------------------------------------
     DYNAMIC COMBINATION-BASED RESPONSIVE ENGINE (Viewport & Canvas Observer)
     ------------------------------------------------------------------------ */
  function initDynamicResponsiveEngine() {
    const root = document.documentElement;
    let scheduled = false;

    const updateMetrics = () => {
      scheduled = false;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const vw = window.visualViewport ? window.visualViewport.width : w;
      const vh = window.visualViewport ? window.visualViewport.height : h;
      const ratio = w / (h || 1);

      root.style.setProperty('--vw-actual', `${Math.round(vw)}px`);
      root.style.setProperty('--vh-actual', `${Math.round(vh)}px`);

      if (ratio > 2.1) {
        root.dataset.aspectRatio = 'ultrawide';
      } else if (ratio > 1.25) {
        root.dataset.aspectRatio = 'landscape';
      } else if (ratio < 0.85) {
        root.dataset.aspectRatio = 'portrait';
      } else {
        root.dataset.aspectRatio = 'standard';
      }

      root.dataset.screenHeight = h < 760 ? 'compact' : 'tall';
      root.dataset.screenWidth = w < 480 ? 'phone' : (w < 820 ? 'tablet' : (w < 1440 ? 'laptop' : 'wide'));
    };

    const scheduleUpdate = () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(updateMetrics);
      }
    };

    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('orientationchange', scheduleUpdate, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleUpdate, { passive: true });
    }

    updateMetrics();
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initDynamicResponsiveEngine();
    initMagneticInteractions();
    initNavigation();
    initScrollRevealsAndCounters();
    initCircuitTimeline();
    initLeadCaptureForm();
    initSubpageDiscovery();
    initDynamicCmsContent();
  });
})();