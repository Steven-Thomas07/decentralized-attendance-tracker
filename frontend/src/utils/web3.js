import { ethers } from 'ethers';
import { CONTRACT_ABI } from './abi'; // make sure abi.js is in the same folder or adjust path

// Replace this with your deployed contract address
const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';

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
  if (!contract) throw new Error('Contract not initialized. Call connectWallet first.');
  return contract;
};

export const getSigner = () => {
  if (!signer) throw new Error('Signer not initialized. Call connectWallet first.');
  return signer;
};
