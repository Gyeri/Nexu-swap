/* ============================================================
   NexusSwap — Mock Data
   Tokens, chains, pools, transaction history
   ============================================================ */

const CHAINS = [
  { id: 'ethereum',  name: 'Ethereum',  symbol: 'ETH', icon: '⟠', color: '#627eea' },
  { id: 'solana',    name: 'Solana',    symbol: 'SOL', icon: '◎', color: '#9945ff' },
  { id: 'arbitrum',  name: 'Arbitrum',  symbol: 'ARB', icon: '🔵', color: '#28a0f0' },
  { id: 'base',      name: 'Base',      symbol: 'BASE', icon: '🔷', color: '#0052ff' },
  { id: 'optimism',  name: 'Optimism',  symbol: 'OP', icon: '🔴', color: '#ff0420' },
  { id: 'polygon',   name: 'Polygon',   symbol: 'POL', icon: '🟣', color: '#8247e5' },
  { id: 'bnb',       name: 'BNB Chain', symbol: 'BNB', icon: '🟡', color: '#f0b90b' },
  { id: 'avalanche', name: 'Avalanche', symbol: 'AVAX', icon: '🔺', color: '#e84142' },
];

const TOKENS = [
  { symbol: 'ETH',   name: 'Ethereum',       icon: '⟠', color: '#627eea',  price: 3847.52, change24h: 2.4,  balance: 1.2453,  chain: 'ethereum' },
  { symbol: 'USDC',  name: 'USD Coin',        icon: '💲', color: '#2775ca',  price: 1.00,    change24h: 0.01, balance: 5420.00, chain: 'ethereum' },
  { symbol: 'USDT',  name: 'Tether',          icon: '₮', color: '#26a17b',  price: 1.00,    change24h: -0.02, balance: 2100.00, chain: 'ethereum' },
  { symbol: 'WBTC',  name: 'Wrapped Bitcoin', icon: '₿', color: '#f7931a',  price: 97250.00, change24h: 1.8, balance: 0.0342,  chain: 'ethereum' },
  { symbol: 'SOL',   name: 'Solana',          icon: '◎', color: '#9945ff',  price: 178.45,  change24h: 5.2,  balance: 12.5,    chain: 'solana' },
  { symbol: 'ARB',   name: 'Arbitrum',        icon: '🔵', color: '#28a0f0',  price: 1.12,    change24h: -1.3, balance: 850.0,   chain: 'arbitrum' },
  { symbol: 'OP',    name: 'Optimism',        icon: '🔴', color: '#ff0420',  price: 2.45,    change24h: 3.1,  balance: 420.0,   chain: 'optimism' },
  { symbol: 'MATIC', name: 'Polygon',         icon: '🟣', color: '#8247e5',  price: 0.72,    change24h: -0.8, balance: 1500.0,  chain: 'polygon' },
  { symbol: 'LINK',  name: 'Chainlink',       icon: '⬡', color: '#2a5ada',  price: 18.90,   change24h: 4.5,  balance: 75.0,    chain: 'ethereum' },
  { symbol: 'UNI',   name: 'Uniswap',         icon: '🦄', color: '#ff007a',  price: 11.25,   change24h: 2.8,  balance: 120.0,   chain: 'ethereum' },
  { symbol: 'AAVE',  name: 'Aave',            icon: '👻', color: '#b6509e',  price: 265.30,  change24h: 1.9,  balance: 5.2,     chain: 'ethereum' },
  { symbol: 'DAI',   name: 'Dai',             icon: '◈', color: '#f5ac37',  price: 1.00,    change24h: 0.0,  balance: 800.0,   chain: 'ethereum' },
  { symbol: 'AVAX',  name: 'Avalanche',       icon: '🔺', color: '#e84142',  price: 42.18,   change24h: -2.1, balance: 30.0,    chain: 'avalanche' },
  { symbol: 'BNB',   name: 'BNB',             icon: '🟡', color: '#f0b90b',  price: 612.80,  change24h: 0.6,  balance: 2.1,     chain: 'bnb' },
];

const POOLS = [
  { token0: 'ETH',  token1: 'USDC',  tvl: 284500000, apr: 12.4, volume24h: 45200000, fee: 0.3 },
  { token0: 'WBTC', token1: 'ETH',   tvl: 156000000, apr: 8.7,  volume24h: 23100000, fee: 0.3 },
  { token0: 'ETH',  token1: 'USDT',  tvl: 198700000, apr: 10.2, volume24h: 38900000, fee: 0.3 },
  { token0: 'SOL',  token1: 'USDC',  tvl: 92300000,  apr: 18.5, volume24h: 19800000, fee: 0.25 },
  { token0: 'LINK', token1: 'ETH',   tvl: 42100000,  apr: 15.1, volume24h: 8700000,  fee: 0.3 },
  { token0: 'UNI',  token1: 'ETH',   tvl: 35600000,  apr: 22.3, volume24h: 6500000,  fee: 0.3 },
];

const MOCK_TX_HISTORY = [
  { type: 'swap',   from: 'ETH', to: 'USDC', amount: '0.5 ETH',   value: '$1,923.76', time: '2 min ago',  status: 'completed' },
  { type: 'bridge', from: 'ETH', to: 'ETH',  amount: '1.0 ETH',   value: '$3,847.52', time: '15 min ago', status: 'completed', fromChain: 'Ethereum', toChain: 'Arbitrum' },
  { type: 'swap',   from: 'USDC', to: 'SOL', amount: '500 USDC',  value: '$500.00',   time: '1 hr ago',   status: 'completed' },
  { type: 'add',    from: 'ETH', to: 'USDC', amount: '0.2 ETH',   value: '$769.50',   time: '3 hrs ago',  status: 'completed' },
  { type: 'swap',   from: 'SOL', to: 'USDC', amount: '10 SOL',    value: '$1,784.50', time: '5 hrs ago',  status: 'completed' },
  { type: 'bridge', from: 'USDC', to: 'USDC', amount: '2000 USDC', value: '$2,000.00', time: '1 day ago',  status: 'completed', fromChain: 'Ethereum', toChain: 'Base' },
];

const WALLETS = [
  { name: 'MetaMask',        icon: '🦊', desc: 'Popular',      badge: 'Popular' },
  { name: 'Phantom',         icon: '👻', desc: 'Multi-chain',   badge: 'Recommended' },
  { name: 'OKX Wallet',      icon: '⭕', desc: 'Web3 gateway',  badge: null },
  { name: 'Coinbase Wallet', icon: '🔵', desc: 'Self-custody',  badge: null },
  { name: 'WalletConnect',   icon: '🔗', desc: '500+ wallets',  badge: null },
];

const PROTOCOL_STATS = {
  totalVolume: '$12.4B',
  totalTxns: '8.2M',
  chains: '85+',
  avgTime: '~2.7s',
};
