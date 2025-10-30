import React, { useState, useEffect } from 'react';
import { connectWallet, getContract } from './utils/web3';
import AdminPanel from './components/AdminPanel';
import StudentView from './components/StudentView';
import './App.css';

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [view, setView] = useState('student'); // 'student' or 'admin'
  const [message, setMessage] = useState('');

  useEffect(() => {
    // On mount, check wallet connection
    checkWalletConnection();

    // Listen for account or network changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', () => {
        checkWalletConnection();
      });
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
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

        const contractInstance = getContract();
        setContract(contractInstance);

        // Check if user is admin or owner
        try {
          const adminStatus = await contractInstance.admins(connectedAccount);
          const ownerAddress = await contractInstance.owner();
          const isOwner = connectedAccount.toLowerCase() === ownerAddress.toLowerCase();

          setIsAdmin(adminStatus || isOwner);
        } catch (error) {
          console.error('Error checking admin status:', error);
          setIsAdmin(false);
        }

        // Set default view based on role
        setView(isAdmin ? 'admin' : 'student');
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
      await connectWallet();
      const contractInstance = getContract();
      const signerAddress = await contractInstance.signer.getAddress();
      setAccount(signerAddress);
      setContract(contractInstance);

      // Check if user is admin or owner
      try {
        const adminStatus = await contractInstance.admins(signerAddress);
        const ownerAddress = await contractInstance.owner();
        const isOwner = signerAddress.toLowerCase() === ownerAddress.toLowerCase();

        setIsAdmin(adminStatus || isOwner);
      } catch (error) {
        console.error('Error checking admin status:', error);
        setIsAdmin(false);
      }

      setView(isAdmin ? 'admin' : 'student');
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
