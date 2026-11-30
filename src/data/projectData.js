export const projectData = {
  bitcoin: { founder: 'Satoshi Nakamoto', projectType: 'Decentralized digital currency', blockchain: 'Bitcoin', category: 'Layer 1', description: 'The original decentralized peer-to-peer digital currency and settlement network.', officialWebsite: 'https://bitcoin.org', verifiedFounder: true },
  ethereum: { founder: 'Vitalik Buterin, Gavin Wood, and co-founders', projectType: 'Smart contract platform', blockchain: 'Ethereum', category: 'Layer 1', description: 'A programmable blockchain supporting smart contracts, applications, and digital assets.', officialWebsite: 'https://ethereum.org', verifiedFounder: true },
  tether: { founder: 'Founders and leadership not clearly identified', projectType: 'Stablecoin', blockchain: 'Multi-chain', category: 'Stablecoin', description: 'A fiat-backed stablecoin designed to maintain a value close to one US dollar.', officialWebsite: 'https://tether.to', verifiedFounder: false },
  'binancecoin': { founder: 'Changpeng Zhao and Yi He', projectType: 'Exchange and ecosystem token', blockchain: 'BNB Chain', category: 'Exchange', description: 'The native asset of the BNB Chain ecosystem and Binance-affiliated services.', officialWebsite: 'https://bnbchain.org', verifiedFounder: true },
  ripple: { founder: 'Chris Larsen and Jed McCaleb', projectType: 'Payment network', blockchain: 'XRPL', category: 'Payments', description: 'A blockchain and payment network designed for fast cross-border value transfer.', officialWebsite: 'https://xrpl.org', verifiedFounder: true },
  solana: { founder: 'Anatoly Yakovenko and Raj Gokal', projectType: 'Smart contract platform', blockchain: 'Solana', category: 'Layer 1', description: 'A high-throughput blockchain for decentralized applications and digital assets.', officialWebsite: 'https://solana.com', verifiedFounder: true },
  usdcoin: { founder: 'Circle leadership team', projectType: 'Stablecoin', blockchain: 'Multi-chain', category: 'Stablecoin', description: 'A regulated stablecoin issued by Circle, designed to track the US dollar.', officialWebsite: 'https://www.circle.com/usdc', verifiedFounder: true },
  dogecoin: { founder: 'Billy Markus and Jackson Palmer', projectType: 'Community-driven digital currency', blockchain: 'Dogecoin', category: 'Layer 1', description: 'A proof-of-work digital currency with a broad, community-led ecosystem.', officialWebsite: 'https://dogecoin.com', verifiedFounder: true },
  cardano: { founder: 'Charles Hoskinson', projectType: 'Smart contract platform', blockchain: 'Cardano', category: 'Layer 1', description: 'A proof-of-stake blockchain platform supporting decentralized applications.', officialWebsite: 'https://cardano.org', verifiedFounder: true },
  avalanche: { founder: 'Emin Gun Sirer, Kevin Sekniqi, and Ted Yin', projectType: 'Smart contract platform', blockchain: 'Avalanche', category: 'Layer 1', description: 'A platform for decentralized applications and custom blockchain networks.', officialWebsite: 'https://avax.network', verifiedFounder: true },
  chainlink: { founder: 'Sergey Nazarov and Steve Ellis', projectType: 'Oracle network', blockchain: 'Multi-chain', category: 'Infrastructure', description: 'A decentralized oracle network connecting blockchains with external data.', officialWebsite: 'https://chain.link', verifiedFounder: true },
}

export function getProjectInfo(id) {
  return projectData[id] || {
    founder: 'Founder information is not clearly available.',
    projectType: 'Community-led or project information not clearly identified',
    blockchain: 'Not clearly identified',
    category: 'Digital asset',
    description: 'Project details are not available in the curated local dataset.',
    officialWebsite: null,
    verifiedFounder: false,
  }
}
