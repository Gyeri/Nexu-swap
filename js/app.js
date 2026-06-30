/* ============================================================
   NexusSwap — Main Application Controller
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize canvas particle background
  new ParticleBackground('particleCanvas');
  
  // Initialize wallet manager
  WalletManager.init();
  
  // App State
  const state = {
    activeTab: 'swap',
    walletConnected: false,
    selectedWallet: null,
    
    // Swap page state
    swapFromToken: TOKENS.find(t => t.symbol === 'ETH' && t.chain === 'ethereum'),
    swapToToken: TOKENS.find(t => t.symbol === 'USDC' && t.chain === 'ethereum'),
    swapDirection: 'from', // 'from' or 'to' when opening selector modal
    
    // Bridge page state
    bridgeFromChain: CHAINS.find(c => c.id === 'ethereum'),
    bridgeToChain: CHAINS.find(c => c.id === 'solana'),
    bridgeFromToken: TOKENS.find(t => t.symbol === 'ETH' && t.chain === 'ethereum'),
    bridgeToToken: TOKENS.find(t => t.symbol === 'SOL' && t.chain === 'solana'),
    bridgeDirection: 'from',
    
    // UI elements
    toasts: []
  };

  // -----------------------------------------------------------------
  // 1. ROUTING / TABS
  // -----------------------------------------------------------------
  const navTabs = $$('.nav-tab');
  const pages = $$('.page');

  function navigateTo(tabId) {
    state.activeTab = tabId;
    navTabs.forEach(tab => {
      if (tab.dataset.tab === tabId) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    pages.forEach(page => {
      if (page.classList.contains(`page-${tabId}`)) {
        page.classList.add('page-enter', 'active');
        setTimeout(() => page.classList.remove('page-enter'), 400);
      } else {
        page.classList.remove('active');
      }
    });

    // Refresh specific page content
    if (tabId === 'portfolio') {
      renderPortfolio();
    } else if (tabId === 'pool') {
      renderPools();
    } else if (tabId === 'bridge') {
      updateBridgeUI();
    } else if (tabId === 'swap') {
      updateSwapUI();
    }
  }

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => navigateTo(tab.dataset.tab));
  });

  // -----------------------------------------------------------------
  // 2. WALLET SYSTEM
  // -----------------------------------------------------------------
  const connectWalletBtns = $$('.btn-connect-wallet');
  const walletModal = $('#walletModal');
  const closeWalletModalBtn = $('#closeWalletModal');
  const walletOptionsContainer = $('#walletOptions');
  
  // Connected UI containers
  const headerWalletArea = $('#headerWalletArea');

  function showWalletModal() {
    walletModal.classList.add('open');
  }

  function hideWalletModal() {
    walletModal.classList.remove('open');
  }

  function renderWalletOptions() {
    walletOptionsContainer.innerHTML = '';
    WALLETS.forEach(w => {
      const opt = createElement('div', 'wallet-option');
      opt.innerHTML = `
        <div class="wallet-option-icon" style="background: rgba(255,255,255,0.05);">${w.icon}</div>
        <div class="wallet-option-info">
          <div class="wallet-option-name">${w.name}</div>
          <div class="wallet-option-desc">${w.desc}</div>
        </div>
        ${w.badge ? `<span class="wallet-badge">${w.badge}</span>` : ''}
      `;
      opt.addEventListener('click', () => handleWalletOptionClick(w));
      walletOptionsContainer.appendChild(opt);
    });
  }

  async function handleWalletOptionClick(wallet) {
    hideWalletModal();
    showToast('Connecting', `Opening connection dialog for ${wallet.name}...`, 'pending');
    
    try {
      const res = await WalletManager.connect(wallet.name);
      state.walletConnected = true;
      state.selectedWallet = wallet;
      
      updateWalletConnectedUI();
      showToast('Connected', `Successfully linked to ${wallet.name}!`, 'success');
      
      // Reload active UI
      navigateTo(state.activeTab);
    } catch (err) {
      showToast('Connection Failed', 'User cancelled the connection.', 'error');
    }
  }

  function updateWalletConnectedUI() {
    if (state.walletConnected) {
      const addr = shortenAddress(WalletManager.address);
      const ethBal = formatNumber(WalletManager.getBalance('ETH'), 4);
      
      headerWalletArea.innerHTML = `
        <div class="wallet-connected" id="walletDropdownTrigger">
          <div class="wallet-avatar"></div>
          <div class="wallet-address">${addr}</div>
          <div class="wallet-bal">${ethBal} ETH</div>
        </div>
      `;

      $('#walletDropdownTrigger').addEventListener('click', () => {
        // Simple disconnect on click for ease of prototype demo
        WalletManager.disconnect();
        state.walletConnected = false;
        state.selectedWallet = null;
        updateWalletConnectedUI();
        showToast('Disconnected', 'Wallet disconnected.', 'info');
        navigateTo(state.activeTab);
      });

      // Update button state on Swap card
      const swapBtn = $('#swapSubmitBtn');
      if (swapBtn) {
        swapBtn.disabled = false;
        swapBtn.innerText = 'Swap Now';
      }

      // Update button state on Bridge card
      const bridgeBtn = $('#bridgeSubmitBtn');
      if (bridgeBtn) {
        bridgeBtn.disabled = false;
        bridgeBtn.innerText = 'Bridge Assets';
      }
    } else {
      headerWalletArea.innerHTML = `
        <button class="btn btn-primary btn-connect btn-connect-wallet">Connect Wallet</button>
      `;
      // Re-attach listener
      $('.btn-connect-wallet', headerWalletArea).addEventListener('click', showWalletModal);
      
      const swapBtn = $('#swapSubmitBtn');
      if (swapBtn) {
        swapBtn.disabled = false;
        swapBtn.innerText = 'Connect Wallet to Swap';
      }

      const bridgeBtn = $('#bridgeSubmitBtn');
      if (bridgeBtn) {
        bridgeBtn.disabled = false;
        bridgeBtn.innerText = 'Connect Wallet to Bridge';
      }
    }
  }

  connectWalletBtns.forEach(btn => btn.addEventListener('click', showWalletModal));
  closeWalletModalBtn.addEventListener('click', hideWalletModal);
  renderWalletOptions();

  // -----------------------------------------------------------------
  // 3. TOAST SYSTEM
  // -----------------------------------------------------------------
  const toastContainer = $('#toastContainer');

  function showToast(title, message, type = 'info', duration = 4000) {
    const toast = createElement('div', `toast toast-${type}`);
    toast.innerHTML = `
      <div class="toast-body">
        <div class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : type === 'pending' ? '⏳' : 'ℹ'}</div>
        <div class="toast-content">
          <div class="toast-title">${title}</div>
          <div class="toast-message">${message}</div>
        </div>
      </div>
      <div class="toast-progress"></div>
    `;

    toastContainer.appendChild(toast);
    
    // Auto dismiss
    setTimeout(() => {
      toast.classList.add('animate-slideOutRight');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, duration);
  }

  // -----------------------------------------------------------------
  // 4. TOKEN SELECTOR MODAL
  // -----------------------------------------------------------------
  const tokenModal = $('#tokenModal');
  const closeTokenModalBtn = $('#closeTokenModal');
  const tokenSearchInput = $('#tokenSearch');
  const popularTokensContainer = $('#popularTokens');
  const tokenListContainer = $('#tokenList');

  function openTokenSelector(direction) {
    state.tokenSelectorContext = state.activeTab; // 'swap' or 'bridge'
    state.swapDirection = direction; // 'from' or 'to'
    tokenModal.classList.add('open');
    tokenSearchInput.value = '';
    renderTokenList();
    renderPopularTokens();
    tokenSearchInput.focus();
  }

  function renderPopularTokens() {
    popularTokensContainer.innerHTML = '';
    // Show top 4 popular tokens
    const popular = TOKENS.slice(0, 5);
    popular.forEach(t => {
      const chip = createElement('div', 'popular-chip');
      chip.innerHTML = `
        <span class="chip-icon" style="background: ${t.color}">${t.icon}</span>
        <span>${t.symbol}</span>
      `;
      chip.addEventListener('click', () => selectToken(t));
      popularTokensContainer.appendChild(chip);
    });
  }

  function renderTokenList(query = '') {
    tokenListContainer.innerHTML = '';
    const filtered = TOKENS.filter(t => 
      t.symbol.toLowerCase().includes(query.toLowerCase()) || 
      t.name.toLowerCase().includes(query.toLowerCase())
    );

    filtered.forEach(t => {
      const bal = state.walletConnected ? WalletManager.getBalance(t.symbol) : t.balance;
      const usdVal = formatUSD(bal * t.price);
      
      const item = createElement('div', 'token-list-item');
      item.innerHTML = `
        <div class="token-list-icon" style="background: ${t.color}">${t.icon}</div>
        <div class="token-list-info">
          <div class="token-list-symbol">${t.symbol}</div>
          <div class="token-list-name">${t.name}</div>
        </div>
        <div class="token-list-balance">
          <div class="token-list-amount">${formatNumber(bal, 4)}</div>
          <div class="token-list-usd">${usdVal}</div>
        </div>
      `;
      item.addEventListener('click', () => selectToken(t));
      tokenListContainer.appendChild(item);
    });
  }

  function selectToken(token) {
    tokenModal.classList.remove('open');
    if (state.tokenSelectorContext === 'swap') {
      if (state.swapDirection === 'from') {
        state.swapFromToken = token;
        // Ensure not duplicate
        if (state.swapToToken.symbol === token.symbol) {
          state.swapToToken = TOKENS.find(t => t.symbol !== token.symbol);
        }
      } else {
        state.swapToToken = token;
        if (state.swapFromToken.symbol === token.symbol) {
          state.swapFromToken = TOKENS.find(t => t.symbol !== token.symbol);
        }
      }
      updateSwapUI();
    } else if (state.tokenSelectorContext === 'bridge') {
      if (state.swapDirection === 'from') {
        state.bridgeFromToken = token;
        state.bridgeFromChain = getChain(token.chain);
      } else {
        state.bridgeToToken = token;
        state.bridgeToChain = getChain(token.chain);
      }
      updateBridgeUI();
    }
  }

  tokenSearchInput.addEventListener('input', (e) => {
    renderTokenList(e.target.value);
  });

  closeTokenModalBtn.addEventListener('click', () => tokenModal.classList.remove('open'));

  // -----------------------------------------------------------------
  // 5. SWAP INTERACTION
  // -----------------------------------------------------------------
  const swapFromSelect = $('#swapFromSelect');
  const swapToSelect = $('#swapToSelect');
  const swapFromInput = $('#swapFromInput');
  const swapToInput = $('#swapToInput');
  const swapSubmitBtn = $('#swapSubmitBtn');
  const swapDirectionBtn = $('#swapDirectionBtn');
  const swapDetailsToggle = $('#swapDetailsToggle');
  const swapDetailsContent = $('#swapDetailsContent');

  function updateSwapUI() {
    if (!state.swapFromToken || !state.swapToToken) return;

    // Set selectors
    $('.token-name', swapFromSelect).innerText = state.swapFromToken.symbol;
    $('.token-icon', swapFromSelect).innerText = state.swapFromToken.icon;
    $('.token-icon', swapFromSelect).style.background = state.swapFromToken.color;

    $('.token-name', swapToSelect).innerText = state.swapToToken.symbol;
    $('.token-icon', swapToSelect).innerText = state.swapToToken.icon;
    $('.token-icon', swapToSelect).style.background = state.swapToToken.color;

    // Set balances
    const fromBal = state.walletConnected ? WalletManager.getBalance(state.swapFromToken.symbol) : state.swapFromToken.balance;
    const toBal = state.walletConnected ? WalletManager.getBalance(state.swapToToken.symbol) : state.swapToToken.balance;
    
    $('#swapFromBal').innerText = formatNumber(fromBal, 4);
    $('#swapToBal').innerText = formatNumber(toBal, 4);

    // Calculate outputs
    const inputVal = parseFloat(swapFromInput.value) || 0;
    if (inputVal > 0) {
      const calculation = SwapEngine.calculateOutput(state.swapFromToken.symbol, state.swapToToken.symbol, inputVal);
      swapToInput.value = formatNumber(calculation.output, 6);
      
      // Update details
      $('#detailRate').innerText = `1 ${state.swapFromToken.symbol} = ${formatNumber(calculation.rate, 6)} ${state.swapToToken.symbol}`;
      $('#detailMinReceived').innerText = `${formatNumber(calculation.minReceived, 6)} ${state.swapToToken.symbol}`;
      $('#detailPriceImpact').innerText = `${calculation.priceImpact}%`;
      $('#detailFee').innerText = `${formatNumber(calculation.fee, 6)} ${state.swapFromToken.symbol} (${formatUSD(calculation.feeUSD)})`;
      
      // Update route
      const route = SwapEngine.getRoute(state.swapFromToken.symbol, state.swapToToken.symbol);
      const routeBar = $('#swapRouteBar');
      routeBar.innerHTML = '';
      route.forEach((step, idx) => {
        const stepEl = createElement('span', 'route-step');
        stepEl.innerHTML = `<span class="icon">${step.icon}</span> <span>${step.label}</span>`;
        routeBar.appendChild(stepEl);
        if (idx < route.length - 1) {
          const arrow = createElement('span', 'route-arrow', '→');
          routeBar.appendChild(arrow);
        }
      });
      routeBar.classList.remove('hidden');
    } else {
      swapToInput.value = '';
      $('#swapRouteBar').classList.add('hidden');
      $('#detailRate').innerText = '-';
      $('#detailMinReceived').innerText = '-';
      $('#detailPriceImpact').innerText = '-';
      $('#detailFee').innerText = '-';
    }

    // Set USD valuations
    $('#swapFromUSD').innerText = swapFromInput.value ? formatUSD(inputVal * state.swapFromToken.price) : '$0.00';
    $('#swapToUSD').innerText = swapToInput.value ? formatUSD((parseFloat(swapToInput.value) || 0) * state.swapToToken.price) : '$0.00';

    // Submit button label
    if (!state.walletConnected) {
      swapSubmitBtn.innerText = 'Connect Wallet';
    } else {
      const fromBalVal = WalletManager.getBalance(state.swapFromToken.symbol);
      if (inputVal <= 0) {
        swapSubmitBtn.innerText = 'Enter Amount';
        swapSubmitBtn.disabled = true;
      } else if (inputVal > fromBalVal) {
        swapSubmitBtn.innerText = `Insufficient ${state.swapFromToken.symbol} Balance`;
        swapSubmitBtn.disabled = true;
      } else {
        swapSubmitBtn.innerText = `Swap ${state.swapFromToken.symbol} for ${state.swapToToken.symbol}`;
        swapSubmitBtn.disabled = false;
      }
    }
  }

  swapFromSelect.addEventListener('click', () => openTokenSelector('from'));
  swapToSelect.addEventListener('click', () => openTokenSelector('to'));
  
  swapFromInput.addEventListener('input', updateSwapUI);

  swapDirectionBtn.addEventListener('click', () => {
    const temp = state.swapFromToken;
    state.swapFromToken = state.swapToToken;
    state.swapToToken = temp;
    
    // Animated rotation
    swapDirectionBtn.style.animation = 'none';
    setTimeout(() => {
      swapDirectionBtn.style.animation = 'rotate180 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
    }, 10);

    updateSwapUI();
  });

  swapDetailsToggle.addEventListener('click', () => {
    swapDetailsContent.classList.toggle('hidden');
    const arrow = $('.swap-details-toggle span:last-child');
    if (swapDetailsContent.classList.contains('hidden')) {
      arrow.innerText = '▼';
    } else {
      arrow.innerText = '▲';
    }
  });

  swapSubmitBtn.addEventListener('click', async () => {
    if (!state.walletConnected) {
      showWalletModal();
      return;
    }

    const amount = parseFloat(swapFromInput.value);
    if (!amount || amount <= 0) return;

    swapSubmitBtn.disabled = true;
    swapSubmitBtn.innerHTML = `<span class="loader-ring" style="width: 18px; height: 18px; border-width: 2px;"></span> Processing Swap...`;

    showToast('Transaction Pending', `Swapping ${amount} ${state.swapFromToken.symbol} for ${state.swapToToken.symbol}...`, 'pending');

    try {
      const res = await SwapEngine.executeSwap(state.swapFromToken.symbol, state.swapToToken.symbol, amount);
      showToast('Swap Success', `Successfully swapped ${amount} ${state.swapFromToken.symbol} for ${formatNumber(res.output, 4)} ${state.swapToToken.symbol}!`, 'success');
      
      // Reset inputs & update states
      swapFromInput.value = '';
      swapToInput.value = '';
      
      // Log history
      MOCK_TX_HISTORY.unshift({
        type: 'swap',
        from: state.swapFromToken.symbol,
        to: state.swapToToken.symbol,
        amount: `${amount} ${state.swapFromToken.symbol}`,
        value: formatUSD(amount * state.swapFromToken.price),
        time: 'Just now',
        status: 'completed'
      });

      updateSwapUI();
      updateWalletConnectedUI();
    } catch (err) {
      showToast('Transaction Failed', 'Execution reverted on chain.', 'error');
      updateSwapUI();
    }
  });

  // Quick inputs
  $('#swapHalfBtn').addEventListener('click', () => {
    const bal = state.walletConnected ? WalletManager.getBalance(state.swapFromToken.symbol) : state.swapFromToken.balance;
    swapFromInput.value = (bal / 2).toFixed(6);
    updateSwapUI();
  });

  $('#swapMaxBtn').addEventListener('click', () => {
    const bal = state.walletConnected ? WalletManager.getBalance(state.swapFromToken.symbol) : state.swapFromToken.balance;
    swapFromInput.value = bal.toFixed(6);
    updateSwapUI();
  });

  // -----------------------------------------------------------------
  // 6. BRIDGE INTERACTION
  // -----------------------------------------------------------------
  const bridgeFromChainBox = $('#bridgeFromChainBox');
  const bridgeToChainBox = $('#bridgeToChainBox');
  const bridgeFromSelect = $('#bridgeFromSelect');
  const bridgeToSelect = $('#bridgeToSelect');
  const bridgeFromInput = $('#bridgeFromInput');
  const bridgeToInput = $('#bridgeToInput');
  const bridgeSubmitBtn = $('#bridgeSubmitBtn');

  function updateBridgeUI() {
    if (!state.bridgeFromChain || !state.bridgeToChain || !state.bridgeFromToken || !state.bridgeToToken) return;

    // Chain labels
    $('.bridge-chain-name', bridgeFromChainBox).innerText = state.bridgeFromChain.name;
    $('.chain-icon', bridgeFromChainBox).innerText = state.bridgeFromChain.icon;
    $('.chain-icon', bridgeFromChainBox).style.background = state.bridgeFromChain.color;

    $('.bridge-chain-name', bridgeToChainBox).innerText = state.bridgeToChain.name;
    $('.chain-icon', bridgeToChainBox).innerText = state.bridgeToChain.icon;
    $('.chain-icon', bridgeToChainBox).style.background = state.bridgeToChain.color;

    // Selector tokens
    $('.token-name', bridgeFromSelect).innerText = state.bridgeFromToken.symbol;
    $('.token-icon', bridgeFromSelect).innerText = state.bridgeFromToken.icon;
    $('.token-icon', bridgeFromSelect).style.background = state.bridgeFromToken.color;

    $('.token-name', bridgeToSelect).innerText = state.bridgeToToken.symbol;
    $('.token-icon', bridgeToSelect).innerText = state.bridgeToToken.icon;
    $('.token-icon', bridgeToSelect).style.background = state.bridgeToToken.color;

    // Balances
    const fromBal = state.walletConnected ? WalletManager.getBalance(state.bridgeFromToken.symbol) : state.bridgeFromToken.balance;
    const toBal = state.walletConnected ? WalletManager.getBalance(state.bridgeToToken.symbol) : state.bridgeToToken.balance;
    $('#bridgeFromBal').innerText = formatNumber(fromBal, 4);
    $('#bridgeToBal').innerText = formatNumber(toBal, 4);

    // Compute outputs
    const inputVal = parseFloat(bridgeFromInput.value) || 0;
    if (inputVal > 0) {
      const calculation = SwapEngine.calculateOutput(state.bridgeFromToken.symbol, state.bridgeToToken.symbol, inputVal);
      // Bridge specific penalty or cost simulation
      bridgeToInput.value = formatNumber(calculation.output * 0.995, 6); // Extra 0.5% bridge cost
    } else {
      bridgeToInput.value = '';
    }

    // Submit button label
    if (!state.walletConnected) {
      bridgeSubmitBtn.innerText = 'Connect Wallet';
    } else {
      const fromBalVal = WalletManager.getBalance(state.bridgeFromToken.symbol);
      if (inputVal <= 0) {
        bridgeSubmitBtn.innerText = 'Enter Amount';
        bridgeSubmitBtn.disabled = true;
      } else if (inputVal > fromBalVal) {
        bridgeSubmitBtn.innerText = `Insufficient ${state.bridgeFromToken.symbol} Balance`;
        bridgeSubmitBtn.disabled = true;
      } else {
        bridgeSubmitBtn.innerText = `Bridge to ${state.bridgeToChain.name}`;
        bridgeSubmitBtn.disabled = false;
      }
    }
  }

  bridgeFromSelect.addEventListener('click', () => openTokenSelector('from'));
  bridgeToSelect.addEventListener('click', () => openTokenSelector('to'));
  bridgeFromInput.addEventListener('input', updateBridgeUI);

  bridgeSubmitBtn.addEventListener('click', async () => {
    if (!state.walletConnected) {
      showWalletModal();
      return;
    }

    const amount = parseFloat(bridgeFromInput.value);
    if (!amount || amount <= 0) return;

    bridgeSubmitBtn.disabled = true;
    bridgeSubmitBtn.innerHTML = `<span class="loader-ring" style="width: 18px; height: 18px; border-width: 2px;"></span> Bridging Assets...`;

    showToast('Bridge Initialized', `Relaying ${amount} ${state.bridgeFromToken.symbol} from ${state.bridgeFromChain.name} to ${state.bridgeToChain.name}...`, 'pending');

    try {
      await sleep(2500);
      
      const outAmount = amount * SwapEngine.getRate(state.bridgeFromToken.symbol, state.bridgeToToken.symbol) * 0.995;
      
      WalletManager.deductBalance(state.bridgeFromToken.symbol, amount);
      WalletManager.addBalance(state.bridgeToToken.symbol, outAmount);

      showToast('Bridge Success', `Bridged ${amount} ${state.bridgeFromToken.symbol} in ~2.7s!`, 'success');
      
      bridgeFromInput.value = '';
      bridgeToInput.value = '';

      MOCK_TX_HISTORY.unshift({
        type: 'bridge',
        from: state.bridgeFromToken.symbol,
        to: state.bridgeToToken.symbol,
        amount: `${amount} ${state.bridgeFromToken.symbol}`,
        value: formatUSD(amount * state.bridgeFromToken.price),
        time: 'Just now',
        status: 'completed',
        fromChain: state.bridgeFromChain.name,
        toChain: state.bridgeToChain.name
      });

      updateBridgeUI();
      updateWalletConnectedUI();
    } catch (err) {
      showToast('Bridge Failed', 'Failed to reach Relayer node.', 'error');
      updateBridgeUI();
    }
  });

  // Switch chain boxes for bridge page
  $('#swapChainsBtn').addEventListener('click', () => {
    const tempChain = state.bridgeFromChain;
    state.bridgeFromChain = state.bridgeToChain;
    state.bridgeToChain = tempChain;

    const tempTok = state.bridgeFromToken;
    state.bridgeFromToken = state.bridgeToToken;
    state.bridgeToToken = tempTok;

    updateBridgeUI();
  });

  // -----------------------------------------------------------------
  // 7. POOL INTERACTION
  // -----------------------------------------------------------------
  const poolGrid = $('#poolGrid');
  const positionsList = $('#positionsList');
  const addLiquidityModal = $('#addLiquidityModal');
  const closeLiquidityModal = $('#closeLiquidityModal');

  function renderPools() {
    poolGrid.innerHTML = '';
    POOLS.forEach(p => {
      const token0 = getToken(p.token0);
      const token1 = getToken(p.token1);
      
      const card = createElement('div', 'pool-card');
      card.innerHTML = `
        <div class="pool-pair">
          <div class="pool-icons">
            <span class="token-icon" style="background: ${token0.color}">${token0.icon}</span>
            <span class="token-icon" style="background: ${token1.color}">${token1.icon}</span>
          </div>
          <span class="pool-pair-name">${p.token0} / ${p.token1}</span>
          <span style="font-size: 11px; padding: 2px 6px; background: rgba(255,255,255,0.05); border-radius: 4px; color: var(--text-secondary); margin-left: auto;">${p.fee}% fee</span>
        </div>
        <div class="pool-stats">
          <div>
            <div class="pool-stat-label">TVL</div>
            <div class="pool-stat-value">${formatUSD(p.tvl)}</div>
          </div>
          <div>
            <div class="pool-stat-label">Volume 24h</div>
            <div class="pool-stat-value">${formatUSD(p.volume24h)}</div>
          </div>
          <div>
            <div class="pool-stat-label">APR</div>
            <div class="pool-stat-value green">${p.apr}%</div>
          </div>
        </div>
        <button class="btn btn-secondary btn-full btn-sm" style="margin-top: var(--space-4);" data-pool="${p.token0}-${p.token1}">Add Liquidity</button>
      `;
      
      // Button hook
      $('button', card).addEventListener('click', () => {
        openAddLiquidity(p);
      });

      poolGrid.appendChild(card);
    });

    renderPositions();
  }

  const userPositions = [];

  function renderPositions() {
    positionsList.innerHTML = '';
    if (userPositions.length === 0) {
      positionsList.innerHTML = `
        <div class="positions-empty glass">
          <div>💼 No active liquidity positions found. Provide liquidity to earn fees.</div>
        </div>
      `;
      return;
    }

    userPositions.forEach(pos => {
      const token0 = getToken(pos.token0);
      const token1 = getToken(pos.token1);
      const el = createElement('div', 'pool-card glass-strong hover-lift', `
        <div class="pool-pair">
          <div class="pool-icons">
            <span class="token-icon" style="background: ${token0.color}">${token0.icon}</span>
            <span class="token-icon" style="background: ${token1.color}">${token1.icon}</span>
          </div>
          <span class="pool-pair-name">${pos.token0} / ${pos.token1}</span>
          <span class="badge" style="background: rgba(16,185,129,0.1); color: var(--emerald-400); font-size: 11px; padding: 2px 8px; border-radius: 99px; margin-left: auto;">Earning</span>
        </div>
        <div class="pool-stats">
          <div>
            <div class="pool-stat-label">Your Stake</div>
            <div class="pool-stat-value">${formatUSD(pos.stakeUSD)}</div>
          </div>
          <div>
            <div class="pool-stat-label">Pooled Assets</div>
            <div class="pool-stat-value" style="font-size: 11px;">
              ${pos.amount0} ${pos.token0}<br>${pos.amount1} ${pos.token1}
            </div>
          </div>
          <div>
            <div class="pool-stat-label">Fees Earned</div>
            <div class="pool-stat-value green">${formatUSD(pos.feesEarned)}</div>
          </div>
        </div>
      `);
      positionsList.appendChild(el);
    });
  }

  let selectedPoolToLP = null;
  function openAddLiquidity(pool) {
    if (!state.walletConnected) {
      showWalletModal();
      return;
    }
    selectedPoolToLP = pool;
    addLiquidityModal.classList.add('open');
    $('#lpToken0Label').innerText = pool.token0;
    $('#lpToken1Label').innerText = pool.token1;
    $('#lpToken0Input').value = '';
    $('#lpToken1Input').value = '';
    $('#lpShareOfPool').innerText = '0.00%';
  }

  closeLiquidityModal.addEventListener('click', () => addLiquidityModal.classList.remove('open'));

  // Double inputs logic for LP
  $('#lpToken0Input').addEventListener('input', (e) => {
    if (!selectedPoolToLP) return;
    const val = parseFloat(e.target.value) || 0;
    const rate = SwapEngine.getRate(selectedPoolToLP.token0, selectedPoolToLP.token1);
    $('#lpToken1Input').value = val > 0 ? (val * rate).toFixed(4) : '';
    calculateLPShare(val);
  });

  $('#lpToken1Input').addEventListener('input', (e) => {
    if (!selectedPoolToLP) return;
    const val = parseFloat(e.target.value) || 0;
    const rate = SwapEngine.getRate(selectedPoolToLP.token1, selectedPoolToLP.token0);
    $('#lpToken0Input').value = val > 0 ? (val * rate).toFixed(4) : '';
    calculateLPShare(parseFloat($('#lpToken0Input').value) || 0);
  });

  function calculateLPShare(t0Amount) {
    if (!selectedPoolToLP || t0Amount <= 0) {
      $('#lpShareOfPool').innerText = '0.00%';
      return;
    }
    const valUSD = t0Amount * getToken(selectedPoolToLP.token0).price * 2;
    const share = (valUSD / selectedPoolToLP.tvl) * 100;
    $('#lpShareOfPool').innerText = `${share.toFixed(5)}%`;
  }

  $('#lpSubmitBtn').addEventListener('click', async () => {
    if (!selectedPoolToLP) return;
    const amt0 = parseFloat($('#lpToken0Input').value) || 0;
    const amt1 = parseFloat($('#lpToken1Input').value) || 0;
    if (amt0 <= 0 || amt1 <= 0) return;

    // Check balances
    if (WalletManager.getBalance(selectedPoolToLP.token0) < amt0 || 
        WalletManager.getBalance(selectedPoolToLP.token1) < amt1) {
      showToast('Insufficient Balance', 'You do not have enough assets to supply.', 'error');
      return;
    }

    addLiquidityModal.classList.remove('open');
    showToast('Providing Liquidity', 'Adding liquidity pool shares...', 'pending');

    await sleep(2000);
    
    // Deduct balances
    WalletManager.deductBalance(selectedPoolToLP.token0, amt0);
    WalletManager.deductBalance(selectedPoolToLP.token1, amt1);

    const stakeValUSD = (amt0 * getToken(selectedPoolToLP.token0).price) + (amt1 * getToken(selectedPoolToLP.token1).price);
    
    // Add position
    userPositions.push({
      token0: selectedPoolToLP.token0,
      token1: selectedPoolToLP.token1,
      amount0: amt0.toFixed(4),
      amount1: amt1.toFixed(4),
      stakeUSD: stakeValUSD,
      feesEarned: 0
    });

    MOCK_TX_HISTORY.unshift({
      type: 'add',
      from: selectedPoolToLP.token0,
      to: selectedPoolToLP.token1,
      amount: `${amt0.toFixed(2)} ${selectedPoolToLP.token0} + ${amt1.toFixed(2)} ${selectedPoolToLP.token1}`,
      value: formatUSD(stakeValUSD),
      time: 'Just now',
      status: 'completed'
    });

    showToast('Success', 'Liquidity supplied successfully.', 'success');
    renderPools();
    updateWalletConnectedUI();
  });

  // -----------------------------------------------------------------
  // 8. PORTFOLIO PAGE
  // -----------------------------------------------------------------
  const holdingsTableBody = $('#holdingsTableBody');
  const portfolioHistoryList = $('#portfolioHistoryList');

  function renderPortfolio() {
    // Total value
    const totalUSD = state.walletConnected ? WalletManager.getTotalValueUSD() : 18520.40;
    $('#portfolioTotalUSD').innerText = formatUSD(totalUSD);
    
    // Holdings rendering
    holdingsTableBody.innerHTML = '';
    const activeTokens = TOKENS.filter(t => {
      const bal = state.walletConnected ? WalletManager.getBalance(t.symbol) : t.balance;
      return bal > 0;
    });

    activeTokens.forEach(t => {
      const bal = state.walletConnected ? WalletManager.getBalance(t.symbol) : t.balance;
      const usdVal = bal * t.price;
      const allocation = (usdVal / totalUSD) * 100;
      
      const row = createElement('tr');
      row.innerHTML = `
        <td>
          <div class="holdings-token">
            <span class="token-icon" style="background: ${t.color}">${t.icon}</span>
            <div>
              <div class="token-list-symbol">${t.symbol}</div>
              <div class="token-list-name">${t.name}</div>
            </div>
          </div>
        </td>
        <td class="mono">${formatUSD(t.price)}</td>
        <td class="mono ${t.change24h >= 0 ? 'green' : 'red'}">${t.change24h >= 0 ? '+' : ''}${t.change24h}%</td>
        <td class="mono">${formatNumber(bal, 4)}</td>
        <td class="mono">${formatUSD(usdVal)}</td>
        <td>
          <div class="flex items-center gap-2">
            <div class="chain-dist-bar" style="width: 60px;">
              <div class="chain-dist-fill" style="width: ${allocation}%; background: ${t.color};"></div>
            </div>
            <span class="chain-dist-pct">${allocation.toFixed(1)}%</span>
          </div>
        </td>
      `;
      holdingsTableBody.appendChild(row);
    });

    // History rendering
    portfolioHistoryList.innerHTML = '';
    MOCK_TX_HISTORY.forEach(tx => {
      const el = createElement('div', 'tx-item');
      let icon = '🔄';
      let title = '';
      
      if (tx.type === 'swap') {
        icon = '🔄';
        title = `Swap ${tx.from} for ${tx.to}`;
      } else if (tx.type === 'bridge') {
        icon = '🌉';
        title = `Bridge ${tx.from} (${tx.fromChain} → ${tx.toChain})`;
      } else if (tx.type === 'add') {
        icon = '💼';
        title = `Add ${tx.from}/${tx.to} Liquidity`;
      }

      el.innerHTML = `
        <div class="tx-icon-wrap ${tx.type}">${icon}</div>
        <div class="tx-info">
          <div class="tx-type">${title}</div>
          <div class="tx-time">${tx.time}</div>
        </div>
        <div class="tx-amount">
          <div class="tx-value">${tx.amount}</div>
          <div class="tx-status completed">✓ Completed</div>
        </div>
      `;
      portfolioHistoryList.appendChild(el);
    });

    // Simple chain breakdown
    renderChainBreakdown(activeTokens, totalUSD);
  }

  function renderChainBreakdown(activeTokens, totalUSD) {
    const chainMetrics = {};
    activeTokens.forEach(t => {
      const bal = state.walletConnected ? WalletManager.getBalance(t.symbol) : t.balance;
      const usdVal = bal * t.price;
      chainMetrics[t.chain] = (chainMetrics[t.chain] || 0) + usdVal;
    });

    const chainBreakdownList = $('#chainBreakdownList');
    chainBreakdownList.innerHTML = '';
    
    Object.entries(chainMetrics).forEach(([chainId, val]) => {
      const chain = getChain(chainId);
      if (!chain) return;
      const pct = (val / totalUSD) * 100;
      
      const item = createElement('div', 'chain-dist-item');
      item.innerHTML = `
        <span style="font-size: 14px; min-width: 24px;">${chain.icon}</span>
        <span style="font-size: 13px; font-weight: 500; min-width: 80px;">${chain.name}</span>
        <div class="chain-dist-bar">
          <div class="chain-dist-fill" style="width: ${pct}%; background: ${chain.color}"></div>
        </div>
        <span class="chain-dist-pct">${pct.toFixed(1)}%</span>
      `;
      chainBreakdownList.appendChild(item);
    });
  }

  // -----------------------------------------------------------------
  // 9. LIVE PRICE ENGINE SIMULATION
  // -----------------------------------------------------------------
  // Mutate prices slightly every few seconds to look dynamic
  setInterval(() => {
    TOKENS.forEach(t => {
      if (t.symbol === 'USDC' || t.symbol === 'USDT' || t.symbol === 'DAI') return;
      const pct = randomBetween(-0.15, 0.15); // max 0.15% change
      t.price += t.price * (pct / 100);
      t.change24h += pct;
    });

    // Update pool fees earned slightly if provider has LP stakes
    userPositions.forEach(pos => {
      pos.feesEarned += pos.stakeUSD * randomBetween(0.0001, 0.0005);
    });

    // Live update active views
    if (state.activeTab === 'swap') {
      updateSwapUI();
    } else if (state.activeTab === 'bridge') {
      updateBridgeUI();
    } else if (state.activeTab === 'portfolio') {
      renderPortfolio();
    } else if (state.activeTab === 'pool') {
      renderPositions();
    }
  }, 4000);

  // Initialize UI
  updateWalletConnectedUI();
  navigateTo('swap');
});
