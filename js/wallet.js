/* ============================================================
   NexusSwap — Wallet Simulation
   ============================================================ */

const WalletManager = {
  connected: false,
  address: '0x7a23Bf4C8eD91aF20c19bE8dF4e12C9d3a52f4e1',
  selectedChain: 'ethereum',
  balances: {},

  init() {
    this.balances = {};
    TOKENS.forEach(t => {
      this.balances[t.symbol] = t.balance;
    });
  },

  connect(walletName) {
    return new Promise(resolve => {
      setTimeout(() => {
        this.connected = true;
        this.init();
        resolve({ address: this.address, chain: this.selectedChain });
      }, 1500);
    });
  },

  disconnect() {
    this.connected = false;
    this.balances = {};
  },

  getBalance(symbol) {
    return this.balances[symbol] || 0;
  },

  deductBalance(symbol, amount) {
    if (this.balances[symbol] !== undefined) {
      this.balances[symbol] = Math.max(0, this.balances[symbol] - amount);
    }
  },

  addBalance(symbol, amount) {
    if (this.balances[symbol] !== undefined) {
      this.balances[symbol] += amount;
    } else {
      this.balances[symbol] = amount;
    }
  },

  getTotalValueUSD() {
    let total = 0;
    for (const [symbol, bal] of Object.entries(this.balances)) {
      const token = getToken(symbol);
      if (token) total += bal * token.price;
    }
    return total;
  },
};
