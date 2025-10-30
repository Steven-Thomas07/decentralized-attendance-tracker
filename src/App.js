import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { connectWallet, getContract } from './utils/web3';
import AdminPanel from './components/AdminPanel';
import StudentView from './components/StudentView';
import './App.css';

function App() {
  const [account, setAccount] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [contract, setContract] = useState(null);
  const [view, setView] = useState('student'); // 'admin' or 'student'

  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          const contractInstance = getContract();
          setContract(contractInstance);
          await checkAdminStatus(accounts[0], contractInstance);
        }
      } catch (error) {
        console.error('Error checking wallet connection:', error);
      }
    }
  };

  const checkAdminStatus = async (userAccount, contractInstance) => {
    try {
      const adminStatus = await contractInstance.admins(userAccount);
      setIsAdmin(adminStatus);
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const handleConnectWallet = async () => {
    try {
      const account = await connectWallet();
      setAccount(account);
      const contractInstance = getContract();
      setContract(contractInstance);
      await checkAdminStatus(account, contractInstance);
    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Decentralized Attendance Tracker</h1>
        {!account ? (
          <button onClick={handleConnectWallet} className="connect-btn">
            Connect Wallet
          </button>
        ) : (
          <div className="account-info">
            <p>Connected: {account.slice(0, 6)}...{account.slice(-4)}</p>
            {isAdmin && (
              <div className="view-toggle">
                <button
                  onClick={() => setView('admin')}
                  className={view === 'admin' ? 'active' : ''}
                >
                  Admin View
                </button>
                <button
                  onClick={() => setView('student')}
                  className={view === 'student' ? 'active' : ''}
                >
                  Student View
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="App-main">
        {!account ? (
          <div className="connect-prompt">
            <h2>Please connect your MetaMask wallet to continue</h2>
            <p>This DApp requires MetaMask to interact with the blockchain.</p>
          </div>
        ) : view === 'admin' && isAdmin ? (
          <AdminPanel contract={contract} account={account} />
        ) : (
          <StudentView contract={contract} account={account} />
        )}
      </main>
    </div>
  );
}

export default App;
