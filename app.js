(() => {
  const REPO = 'khademul-menaliam/expence_calculate_mobile_app';
  const RELEASES_API = `https://api.github.com/repos/${REPO}/releases`;

  const FALLBACK_RELEASES = [
    {
      tag_name: 'v2.0.2',
      name: 'v2.0.2 - Supabase Cloud Auth & Offline Fallback',
      published_at: '2026-10-13T09:59:42Z',
      html_url: `https://github.com/${REPO}/releases/tag/v2.0.2`,
      body: [
        'Connected online account registration & login with Supabase Cloud Auth',
        'Automatic seamless offline fallback and Guest Mode',
        'Dynamic cloud status badge in Settings',
        'Performance and bundle size optimizations (<10 MB)'
      ].join('\n'),
      assets: [
        {
          name: 'app-arm64-v8a-release.apk',
          size: 10048349,
          browser_download_url: `https://github.com/${REPO}/releases/download/v2.0.2/app-arm64-v8a-release.apk`
        },
        {
          name: 'app-armeabi-v7a-release.apk',
          size: 9565907,
          browser_download_url: `https://github.com/${REPO}/releases/download/v2.0.2/app-armeabi-v7a-release.apk`
        },
        {
          name: 'app-x86_64-release.apk',
          size: 10261266,
          browser_download_url: `https://github.com/${REPO}/releases/download/v2.0.2/app-x86_64-release.apk`
        }
      ]
    },
    {
      tag_name: 'v2.0.1',
      name: 'v2.0.1 - Offline Fixes & Auto-Updates',
      published_at: '2026-10-13T09:33:41Z',
      html_url: `https://github.com/${REPO}/releases/tag/v2.0.1`,
      body: 'Fixed white screen freeze after 3 days, added automatic update checking.',
      assets: []
    },
    {
      tag_name: 'v2.0.0',
      name: 'Expense & Goal tracker v2.0.0',
      published_at: '2026-09-14T07:01:07Z',
      html_url: `https://github.com/${REPO}/releases/tag/v2.0.0`,
      body: 'Initial v2.0.0 release with Flutter, Drift SQLite local persistence, and savings goals.',
      assets: []
    }
  ];

  /* ----------------------------------------
   * 1. Realistic Mobile Preview
   * -------------------------------------- */
  const CURRENCIES = [
    { code: 'USD', symbol: '$', name: 'US Dollar (USD)' },
    { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka (BDT)' },
    { code: 'EUR', symbol: '€', name: 'Euro (EUR)' },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)' }
  ];

  const initialTx = [
    { id: 1, title: 'Grocery Market', cat: 'Food', day: 'today', dateLabel: 'Today', amount: 42.50, type: 'expense' },
    { id: 2, title: 'Design Retainer', cat: 'Income', day: 'yesterday', dateLabel: 'Yesterday', amount: 650.00, type: 'income' },
    { id: 3, title: 'Transit Pass', cat: 'Commute', day: 'older', dateLabel: '2d ago', amount: 18.00, type: 'expense' }
  ];

  const initialGoals = [
    { id: 1, name: 'Emergency Fund', target: 2000, saved: 1360, done: false },
    { id: 2, name: 'New Headphones', target: 280, saved: 126, done: false },
    { id: 3, name: 'Desk Monitor', target: 320, saved: 320, done: true }
  ];

  const demoState = {
    currencyIdx: 0,
    dateFilter: 'all',
    transactions: [...initialTx],
    goals: initialGoals.map((g) => ({ ...g })),
    baseIncome: 2100.00,
    baseExpense: 679.50,
    monthlyTarget: 1000.00,
    cloudOnline: true
  };

  const els = {
    currencyLabel: document.getElementById('demo-currency-label'),
    income: document.getElementById('demo-income'),
    expense: document.getElementById('demo-expense'),
    savings: document.getElementById('demo-savings'),
    usageText: document.getElementById('demo-usage-text'),
    usageBar: document.getElementById('demo-usage-bar'),
    todayTotal: document.getElementById('demo-today-total'),
    weekTotal: document.getElementById('demo-week-total'),
    monthTotal: document.getElementById('demo-month-total'),
    catPills: document.getElementById('demo-cat-pills'),
    txList: document.getElementById('demo-tx-list'),
    goalsActive: document.getElementById('demo-goals-active'),
    goalsDone: document.getElementById('demo-goals-done'),
    activeCount: document.getElementById('demo-active-count'),
    doneCount: document.getElementById('demo-done-count'),
    screenTitle: document.getElementById('phone-screen-title'),
    cloudToggle: document.getElementById('demo-cloud-toggle'),
    cloudLabel: document.getElementById('demo-cloud-label'),
    cloudSub: document.getElementById('demo-cloud-sub'),
    profileName: document.getElementById('demo-profile-name'),
    settingsCurVal: document.getElementById('demo-settings-cur-val'),
    setMonthly: document.getElementById('set-monthly'),
    fab: document.getElementById('demo-fab'),
    quickSheet: document.getElementById('demo-quick-sheet'),
    historyBtn: document.getElementById('demo-history-btn')
  };

  const fmt = (val) => {
    const sym = CURRENCIES[demoState.currencyIdx].symbol;
    return `${sym} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  function renderGoals() {
    const active = demoState.goals.filter((g) => !g.done);
    const done = demoState.goals.filter((g) => g.done);
    els.activeCount.textContent = String(active.length);
    els.doneCount.textContent = String(done.length);

    const buildCard = (g) => {
      const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
      const card = document.createElement('div');
      card.className = 'goal-card';
      card.innerHTML = `
        <div class="goal-top">
          <div>
            <div class="goal-name">${g.name}</div>
            <div class="goal-sub tabular">Target: ${fmt(g.target)}</div>
          </div>
          <span class="goal-pct tabular">${pct}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;background:${g.done ? 'var(--income)' : 'var(--primary)'}"></div>
        </div>
        <div class="goal-footer">
          <span class="tabular">${fmt(g.saved)} saved</span>
          <div style="display:flex;gap:5px;">
            ${!g.done ? `<button type="button" class="goal-boost-btn" data-boost="${g.id}">+ 50</button>` : ''}
            <button type="button" class="goal-done-btn" data-toggle="${g.id}">${g.done ? 'Restore' : 'Done'}</button>
          </div>
        </div>
      `;
      return card;
    };

    els.goalsActive.innerHTML = '';
    active.forEach((g) => els.goalsActive.appendChild(buildCard(g)));
    els.goalsDone.innerHTML = '';
    done.forEach((g) => els.goalsDone.appendChild(buildCard(g)));

    document.querySelectorAll('[data-boost]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = demoState.goals.find((x) => x.id === Number(btn.dataset.boost));
        if (g) {
          g.saved = Math.min(g.target, g.saved + 50);
          if (g.saved >= g.target) g.done = true;
          renderGoals();
        }
      });
    });

    document.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = demoState.goals.find((x) => x.id === Number(btn.dataset.toggle));
        if (g) {
          g.done = !g.done;
          renderGoals();
        }
      });
    });
  }

  function renderDemo(highlightFirst = false) {
    const cur = CURRENCIES[demoState.currencyIdx];
    els.currencyLabel.textContent = `${cur.symbol} (${cur.code})`;
    els.settingsCurVal.textContent = `${cur.name} (${cur.symbol})`;
    document.querySelectorAll('[data-cur-prefix]').forEach((el) => {
      el.textContent = cur.symbol;
    });

    const savings = demoState.baseIncome - demoState.baseExpense;
    els.income.textContent = fmt(demoState.baseIncome);
    els.expense.textContent = fmt(demoState.baseExpense);
    els.savings.textContent = fmt(savings);
    els.savings.className = `metric-val tabular ${savings >= 0 ? 'income-text' : 'expense-text'}`;

    const rawPct = (demoState.baseExpense / demoState.monthlyTarget) * 100;
    const clampedPct = Math.min(100, Math.round(rawPct));
    els.usageText.textContent = `${Math.round(rawPct)}% of ${fmt(demoState.monthlyTarget)}`;
    els.usageBar.style.width = `${clampedPct}%`;

    let barColor = 'var(--income)';
    if (rawPct >= 100) barColor = 'var(--expense)';
    else if (rawPct >= 80) barColor = '#B45309';
    els.usageBar.style.background = barColor;
    els.usageText.style.color = barColor;

    const addedExpenses = demoState.transactions
      .slice(0, demoState.transactions.length - initialTx.length)
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    els.todayTotal.textContent = fmt(42.50 + addedExpenses);
    els.weekTotal.textContent = fmt(184.50 + addedExpenses);
    els.monthTotal.textContent = fmt(demoState.baseExpense);

    const catTotals = {};
    demoState.transactions.filter((t) => t.type === 'expense').forEach((t) => {
      catTotals[t.cat] = (catTotals[t.cat] || 0) + t.amount;
    });
    els.catPills.innerHTML = '';
    Object.entries(catTotals).forEach(([cat, total]) => {
      const pill = document.createElement('span');
      pill.className = 'cat-pill';
      pill.innerHTML = `<span class="cat-pill-name">${cat}</span><span class="cat-pill-val">${fmt(total)}</span>`;
      els.catPills.appendChild(pill);
    });

    const filteredTx = demoState.transactions.filter((t) =>
      demoState.dateFilter === 'all' ? true : t.day === demoState.dateFilter
    );

    els.txList.innerHTML = '';
    filteredTx.slice(0, 4).forEach((tx, idx) => {
      const li = document.createElement('li');
      li.className = 'tx-item' + (highlightFirst && idx === 0 ? ' is-new' : '');

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'tx-title';
      title.textContent = tx.title;
      const sub = document.createElement('div');
      sub.className = 'tx-sub';
      sub.textContent = `${tx.cat} • ${tx.dateLabel}`;
      left.append(title, sub);

      const amt = document.createElement('span');
      amt.className = `tx-amount ${tx.type === 'income' ? 'income-text' : 'expense-text'}`;
      amt.textContent = `${tx.type === 'income' ? '+' : '−'}${fmt(tx.amount)}`;

      li.append(left, amt);
      els.txList.appendChild(li);
    });

    renderGoals();

    els.cloudToggle.classList.toggle('is-offline', !demoState.cloudOnline);
    els.cloudLabel.textContent = demoState.cloudOnline ? 'Online' : 'Guest Mode';
    els.profileName.textContent = demoState.cloudOnline ? 'khademul@cloud' : 'Local User';
    els.cloudSub.textContent = demoState.cloudOnline
      ? 'Supabase Cloud Synced'
      : 'Offline Storage Active';
  }

  const cycleCurrency = () => {
    demoState.currencyIdx = (demoState.currencyIdx + 1) % CURRENCIES.length;
    renderDemo(false);
  };
  document.getElementById('demo-currency-chip').addEventListener('click', cycleCurrency);
  document.getElementById('demo-settings-currency-row').addEventListener('click', cycleCurrency);

  els.cloudToggle.addEventListener('click', () => {
    demoState.cloudOnline = !demoState.cloudOnline;
    renderDemo(false);
  });

  const addQuickGoal = () => {
    const input = document.getElementById('demo-quick-goal-input');
    const name = input.value.trim();
    if (!name) return;
    demoState.goals.unshift({ id: Date.now(), name, target: 500, saved: 0, done: false });
    input.value = '';
    renderGoals();
  };
  document.getElementById('demo-quick-goal-btn').addEventListener('click', addQuickGoal);
  document.getElementById('demo-quick-goal-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addQuickGoal();
  });

  document.getElementById('demo-save-settings-btn').addEventListener('click', () => {
    const newMonthly = parseFloat(els.setMonthly.value);
    if (!Number.isNaN(newMonthly) && newMonthly > 0) {
      demoState.monthlyTarget = newMonthly;
    }
    const btn = document.getElementById('demo-save-settings-btn');
    btn.textContent = 'SETTINGS SAVED ✓';
    renderDemo(false);
    setTimeout(() => {
      btn.textContent = 'SAVE SETTINGS';
    }, 1500);
  });

  document.getElementById('demo-logout-btn').addEventListener('click', () => {
    demoState.cloudOnline = false;
    renderDemo(false);
  });

  els.fab.addEventListener('click', () => {
    const isHidden = els.quickSheet.hasAttribute('hidden');
    if (isHidden) els.quickSheet.removeAttribute('hidden');
    else els.quickSheet.setAttribute('hidden', '');
  });

  document.getElementById('demo-sheet-close').addEventListener('click', () => {
    els.quickSheet.setAttribute('hidden', '');
  });

  document.querySelectorAll('.quick-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const type = chip.dataset.type;
      const title = chip.dataset.title;
      const cat = chip.dataset.cat;
      const amount = parseFloat(chip.dataset.amount);

      demoState.transactions.unshift({
        id: Date.now(),
        title,
        cat,
        day: 'today',
        dateLabel: 'Today',
        amount,
        type
      });

      if (type === 'income') demoState.baseIncome += amount;
      else demoState.baseExpense += amount;

      els.quickSheet.setAttribute('hidden', '');
      renderDemo(true);
    });
  });

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      demoState.dateFilter = chip.dataset.filter;
      document.querySelectorAll('.filter-chip').forEach((c) => {
        c.classList.toggle('active', c === chip);
      });
      renderDemo(false);
    });
  });

  document.querySelectorAll('.goals-subtab').forEach((sub) => {
    sub.addEventListener('click', () => {
      const target = sub.dataset.goaltab;
      document.querySelectorAll('.goals-subtab').forEach((s) => s.classList.toggle('active', s === sub));
      document.getElementById('demo-goals-active').toggleAttribute('hidden', target !== 'active');
      document.getElementById('demo-goals-done').toggleAttribute('hidden', target !== 'done');
    });
  });

  document.getElementById('demo-reset-btn').addEventListener('click', () => {
    demoState.currencyIdx = 0;
    demoState.dateFilter = 'all';
    demoState.transactions = [...initialTx];
    demoState.goals = initialGoals.map((g) => ({ ...g }));
    demoState.baseIncome = 2100.00;
    demoState.baseExpense = 679.50;
    demoState.monthlyTarget = 1000.00;
    els.setMonthly.value = '1000';
    demoState.cloudOnline = true;
    els.quickSheet.setAttribute('hidden', '');
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c.dataset.filter === 'all'));
    renderDemo(false);
  });

  const tabTitles = {
    dashboard: 'Dashboard',
    goals: 'Goals',
    settings: 'Settings & Profile'
  };

  document.querySelectorAll('.nav-tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const target = tabBtn.dataset.tab;
      document.querySelectorAll('.nav-tab').forEach((b) => {
        b.classList.toggle('active', b === tabBtn);
        b.setAttribute('aria-selected', b === tabBtn ? 'true' : 'false');
      });
      document.querySelectorAll('.tab-panel').forEach((panel) => {
        panel.classList.toggle('active', panel.id === `tab-${target}`);
      });
      els.screenTitle.textContent = tabTitles[target] || 'Dashboard';
      els.fab.toggleAttribute('hidden', target !== 'dashboard');
      els.historyBtn.toggleAttribute('hidden', target !== 'dashboard');
      if (target !== 'dashboard') els.quickSheet.setAttribute('hidden', '');
    });
  });

  renderDemo(false);

  /* ----------------------------------------
   * 2. GitHub Releases & APK Selector
   * -------------------------------------- */
  let releases = FALLBACK_RELEASES;
  let activeRelease = FALLBACK_RELEASES[0];
  let selectedAbi = 'arm64-v8a';

  const formatMB = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  function findApkAsset(release, abi) {
    if (!release || !Array.isArray(release.assets)) return null;
    return (
      release.assets.find((a) => a.name.includes(abi) && a.name.endsWith('.apk')) ||
      release.assets.find((a) => a.name.endsWith('.apk')) ||
      null
    );
  }

  function updateDownloadUI() {
    const latestWithApks =
      releases.find((r) => Array.isArray(r.assets) && r.assets.some((a) => a.name.endsWith('.apk'))) ||
      releases[0];
    const asset = findApkAsset(latestWithApks, selectedAbi);

    const tag = latestWithApks.tag_name;
    document.getElementById('hero-version-text').textContent = `Latest release: ${tag}`;
    document.getElementById('dl-title').textContent = `Download ${tag}`;
    document.getElementById('dl-version').textContent = tag;
    document.getElementById('dl-release-link').href = latestWithApks.html_url;
    document.getElementById('dl-btn-label').textContent = `Download ${selectedAbi} APK`;

    if (asset) {
      const sizeStr = formatMB(asset.size);
      document.getElementById('dl-filename').textContent = asset.name;
      document.getElementById('dl-size').textContent = sizeStr;
      document.getElementById('dl-primary-btn').href = asset.browser_download_url;

      const heroAsset = findApkAsset(latestWithApks, 'arm64-v8a') || asset;
      document.getElementById('hero-download-btn').href = heroAsset.browser_download_url;
      document.getElementById('hero-apk-meta').textContent = `arm64-v8a · ${formatMB(heroAsset.size)}`;
    }
  }

  function renderChangelog() {
    const tabsEl = document.getElementById('release-tabs');
    const detailEl = document.getElementById('release-detail');
    tabsEl.innerHTML = '';

    releases.slice(0, 5).forEach((rel) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'release-tab-btn' + (rel.tag_name === activeRelease.tag_name ? ' active' : '');

      const tag = document.createElement('span');
      tag.className = 'rel-tab-tag';
      tag.textContent = rel.tag_name;

      const date = document.createElement('span');
      date.className = 'rel-tab-date';
      date.textContent = new Date(rel.published_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });

      btn.append(tag, date);
      btn.addEventListener('click', () => {
        activeRelease = rel;
        renderChangelog();
      });
      tabsEl.appendChild(btn);
    });

    const lines = (activeRelease.body || 'No release notes provided.')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*#]+\s*/, '').trim())
      .filter((l) => l && !l.toLowerCase().startsWith("what's new"));

    detailEl.innerHTML = '';
    const h3 = document.createElement('h3');
    h3.textContent = activeRelease.name || activeRelease.tag_name;

    const meta = document.createElement('div');
    meta.className = 'release-meta-line';
    meta.textContent = `Published ${new Date(activeRelease.published_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })}`;

    const ul = document.createElement('ul');
    ul.className = 'release-notes-list';
    lines.forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      ul.appendChild(li);
    });

    const link = document.createElement('a');
    link.href = activeRelease.html_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'text-link';
    link.textContent = `Open ${activeRelease.tag_name} on GitHub →`;

    detailEl.append(h3, meta, ul, link);
  }

  document.querySelectorAll('.abi-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      selectedAbi = pill.dataset.abi;
      document.querySelectorAll('.abi-pill').forEach((p) => {
        p.classList.toggle('active', p === pill);
        p.setAttribute('aria-checked', p === pill ? 'true' : 'false');
      });
      updateDownloadUI();
    });
  });

  const helpToggle = document.getElementById('abi-help-toggle');
  const helpBox = document.getElementById('abi-help-box');
  helpToggle.addEventListener('click', () => {
    const isHidden = helpBox.hasAttribute('hidden');
    if (isHidden) {
      helpBox.removeAttribute('hidden');
      helpToggle.setAttribute('aria-expanded', 'true');
    } else {
      helpBox.setAttribute('hidden', '');
      helpToggle.setAttribute('aria-expanded', 'false');
    }
  });

  async function loadGitHubReleases() {
    try {
      const res = await fetch(RELEASES_API, {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) return;

      releases = data
        .filter((r) => !r.draft)
        .sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
      activeRelease = releases[0];
      updateDownloadUI();
      renderChangelog();
    } catch {
      // Keep fallback data silently when offline or rate-limited
    }
  }

  updateDownloadUI();
  renderChangelog();
  loadGitHubReleases();

  /* ----------------------------------------
   * 3. Copy git clone command & Scroll Reveal
   * -------------------------------------- */
  const copyBtn = document.getElementById('copy-clone-btn');
  const copyLabel = document.getElementById('copy-clone-label');
  const cloneCmd = document.getElementById('clone-command').textContent;

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cloneCmd);
      copyLabel.textContent = 'Copied ✓';
      setTimeout(() => {
        copyLabel.textContent = 'Copy';
      }, 2000);
    } catch {
      copyLabel.textContent = 'Select & Copy';
    }
  });

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = parseInt(entry.target.dataset.delay || '0', 10);
            setTimeout(() => {
              entry.target.classList.add('is-visible');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
