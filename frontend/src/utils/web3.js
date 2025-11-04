import { ethers } from 'ethers';
import { CONTRACT_ABI } from '../abi'; // make sure abi.js is in the same folder or adjust path

// Replace this with your deployed contract address
const CONTRACT_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';

let provider = null;
let signer = null;
let contract = null;

export const connectWallet = async () => {
  if (!window.ethereum) throw new Error('MetaMask not installed');

  provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send('eth_requestAccounts', []);
  signer = provider.getSigner();
  contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

  // Listen for account or network changes
  window.ethereum.on('accountsChanged', async (accounts) => {
    if (accounts.length > 0) {
      signer = provider.getSigner();
      contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    } else {
      signer = null;
      contract = null;
    }
  });

  window.ethereum.on('chainChanged', () => {
    window.location.reload();
  });

  return { provider, signer, contract };
};

export const getContract = () => {
  if (!contract) {
    // Try to get from global window object as fallback
    if (window.contract) {
      contract = window.contract;
      return contract;
    }
    throw new Error('Contract not initialized. Call connectWallet first.');
  }
  return contract;
};

export const getSigner = () => {
  if (!signer) throw new Error('Signer not initialized. Call connectWallet first.');
  return signer;
};
