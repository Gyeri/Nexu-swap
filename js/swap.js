/* ============================================================
   NexusSwap — Swap Logic & Price Engine
   ============================================================ */

const SwapEngine = {
  slippage: 0.5, // percent
  fromToken: null,
  toToken: null,
  fromAmount: 0,

  setSlippage(val) { this.slippage = val; },

  getRate(fromSymbol, toSymbol) {
    const from = getToken(fromSymbol);
    const to = getToken(toSymbol);
    if (!from || !to || to.price === 0) return 0;
    return from.price / to.price;
  },

  calculateOutput(fromSymbol, toSymbol, amount) {
    const rate = this.getRate(fromSymbol, toSymbol);
    const output = amount * rate;
    const priceImpact = Math.min(amount * 0.001, 5); // mock impact
    const fee = amount * 0.003; // 0.3% fee
    const minReceived = output * (1 - this.slippage / 100);
    return {
      output: output * (1 - 0.003), // minus fee
      rate,
      priceImpact: priceImpact.toFixed(2),
      fee,
      feeUSD: fee * (getToken(fromSymbol)?.price || 0),
      minReceived,
      gasEstimate: '$1.24',
      estimatedTime: '~2.7s',
    };
  },

  async executeSwap(fromSymbol, toSymbol, amount) {
    // Simulate swap execution
    await sleep(2000);
    const result = this.calculateOutput(fromSymbol, toSymbol, amount);
    WalletManager.deductBalance(fromSymbol, amount);
    WalletManager.addBalance(toSymbol, result.output);
    return result;
  },

  getRoute(fromSymbol, toSymbol) {
    const from = getToken(fromSymbol);
    const to = getToken(toSymbol);
    if (!from || !to) return [];
    if (from.chain === to.chain) {
      return [
        { label: fromSymbol, icon: from.icon, type: 'token' },
        { label: 'NexusSwap', icon: '⚡', type: 'dex' },
        { label: toSymbol, icon: to.icon, type: 'token' },
      ];
    }
    return [
      { label: fromSymbol, icon: from.icon, type: 'token' },
      { label: 'NexusSwap', icon: '⚡', type: 'dex' },
      { label: 'Bridge', icon: '🌉', type: 'bridge' },
      { label: toSymbol, icon: to.icon, type: 'token' },
    ];
  },
};
