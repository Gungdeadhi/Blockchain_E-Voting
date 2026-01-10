import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import VotingAbi from './Voting.json';

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

function App() {
  const [account, setAccount] = useState("Belum Konek");
  const [contract, setContract] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    };
  }, []);

  const handleAccountsChanged = (accounts) => {
    if (accounts.length > 0) {
      setAccount(accounts[0]);
    } else {
      setAccount("Belum Konek");
    }
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        setAccount(address);

        const tempContract = new ethers.Contract(CONTRACT_ADDRESS, VotingAbi.abi, signer);
        setContract(tempContract);
        
        loadCandidates(tempContract);
      } catch (error) {
        console.error(error);
        alert("Gagal konek wallet!");
      }
    } else {
      alert("Install MetaMask dulu bos!");
    }
  };

  const loadCandidates = async (contractInstance) => {
    try {
      const candidatesList = await contractInstance.getAllCandidates();
      const formatted = candidatesList.map((c) => ({
        id: Number(c.id),
        name: c.name,
        voteCount: Number(c.voteCount)
      }));
      setCandidates(formatted);
    } catch (error) {
      console.error("Gagal ambil data:", error);
    }
  };

  const handleVote = async (id) => {
    if (!contract) return alert("Konek wallet dulu!");
    setStatus("Sedang memproses voting...");
    
    try {
      const tx = await contract.vote(id);
      await tx.wait();
      setStatus("Berhasil memilih! 🎉");
      loadCandidates(contract);
    } catch (error) {
      console.error(error);
      
      if(error.reason) {
          alert("Gagal: " + error.reason);
      } else {
          alert("Gagal vote (Mungkin sudah milih?)");
      }
      setStatus("");
    }
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial", textAlign: "center" }}>
      <h1>🗳️ Sistem E-Voting Blockchain</h1>
      
      <button 
        onClick={connectWallet}
        style={{ padding: "10px 20px", fontSize: "16px", cursor: "pointer" }}
      >
        {account === "Belum Konek" ? "Connect Wallet" : "Terhubung: " + account.substring(0, 6) + "..."}
      </button>

      <p style={{marginTop: "20px", fontWeight: "bold", color: "green"}}>{status}</p>

      <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "40px" }}>
        {candidates.length === 0 ? <p>Klik "Connect Wallet" untuk melihat data.</p> : null}
        
        {candidates.map((candidate) => (
          <div key={candidate.id} style={{ border: "2px solid #333", padding: "30px", borderRadius: "10px", width: "200px" }}>
            <h2>{candidate.name}</h2>
            <h1 style={{ fontSize: "50px", margin: "10px 0" }}>{candidate.voteCount}</h1>
            <p>Suara</p>
            <button 
              onClick={() => handleVote(candidate.id)}
              style={{ padding: "10px 20px", background: "blue", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}
            >
              PILIH SAYA
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;