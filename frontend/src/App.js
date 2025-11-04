import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { connectWallet } from './utils/web3';
import { CONTRACT_ABI } from './abi';
import AdminPanel from './components/AdminPanel';
import StudentView from './components/StudentView';
import './App.css';

// Replace this with your deployed contract address
const CONTRACT_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [view, setView] = useState('student');
  const [message, setMessage] = useState('');

  useEffect(() => {
    checkWalletConnection();

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', checkWalletConnection);
      window.ethereum.on('chainChanged', () => window.location.reload());
    }
  }, []);

  const checkWalletConnection = async () => {
    if (!window.ethereum) {
      setMessage('MetaMask not installed');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });

      if (accounts.length > 0) {
        const connectedAccount = accounts[0];
        setAccount(connectedAccount);

        // Initialize contract if not already done
        let contractInstance = contract;
        if (!contractInstance) {
          const provider = new ethers.providers.Web3Provider(window.ethereum);
          const signer = provider.getSigner();
          contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
          setContract(contractInstance);
          window.contract = contractInstance; // global fallback
        }

        // Check admin / owner role
        let finalIsAdmin = false;
        try {
          console.log('Checking admin status for:', connectedAccount);
          const adminStatus = await contractInstance.admins(connectedAccount);
          const ownerAddress = await contractInstance.owner();
          const isOwner = connectedAccount.toLowerCase() === ownerAddress.toLowerCase();
          finalIsAdmin = adminStatus || isOwner;
          console.log('Admin status:', finalIsAdmin, 'Owner:', isOwner);
        } catch (error) {
          console.error('Error checking admin status:', error);
          // Fallback to known deployer address (for local testing)
          const deployerAddress = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
          finalIsAdmin = connectedAccount.toLowerCase() === deployerAddress.toLowerCase();
          console.log('Fallback admin check:', finalIsAdmin);
        }

        setIsAdmin(finalIsAdmin);
        setView(finalIsAdmin ? 'admin' : 'student');
        setMessage('');
      } else {
        setMessage('Wallet not connected');
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
      setMessage('Error connecting wallet');
    }
  };

  const connectWalletHandler = async () => {
    try {
      const { contract: contractInstance, signer } = await connectWallet();
      const signerAddress = await signer.getAddress();
      setAccount(signerAddress);
      setContract(contractInstance);
      window.contract = contractInstance;

      // Check admin or owner role
      let finalIsAdmin = false;
      try {
        console.log('Checking admin status for:', signerAddress);
        const adminStatus = await contractInstance.admins(signerAddress);
        const ownerAddress = await contractInstance.owner();
        const isOwner = signerAddress.toLowerCase() === ownerAddress.toLowerCase();
        finalIsAdmin = adminStatus || isOwner;
        console.log('Admin status:', finalIsAdmin, 'Owner:', isOwner);
      } catch (error) {
        console.error('Error checking admin status:', error);
        const deployerAddress = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
        finalIsAdmin = signerAddress.toLowerCase() === deployerAddress.toLowerCase();
        console.log('Fallback admin check:', finalIsAdmin);
      }

      setIsAdmin(finalIsAdmin);
      setView(finalIsAdmin ? 'admin' : 'student');
      setMessage('');
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setMessage('Failed to connect wallet');
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Decentralized Attendance Tracker</h1>

        {!account ? (
          <button onClick={connectWalletHandler}>Connect Wallet</button>
        ) : (
          <div>
            <p>Connected: {account}</p>
            <div className="view-toggle">
              <button onClick={() => setView('student')}>Student View</button>
              {isAdmin && <button onClick={() => setView('admin')}>Admin View</button>}
            </div>
          </div>
        )}

        {message && <p>{message}</p>}
      </header>

      <main>
        {account && contract && (
          <>
            {view === 'admin' && isAdmin ? (
              <AdminPanel account={account} contract={contract} />
            ) : (
              <StudentView account={account} contract={contract} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
