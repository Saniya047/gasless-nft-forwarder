import { ethers } from "ethers";
import { useState } from "react";

const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS;
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// minimal ABI for nonce
const READ_ABI = [
  "function nonces(address) view returns (uint256)"
];

function App() {
  const [to, setTo] = useState("");
  const [tokenId, setTokenId] = useState("");
  const [loading, setLoading] = useState(false);

  const sendGasless = async () => {
    try {
      setLoading(true);

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const from = await signer.getAddress();

      const network = await provider.getNetwork();
      const chainId = network.chainId;

      const readContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        READ_ABI,
        provider
      );

      const nonce = Number(await readContract.nonces(from));

      // 🔐 EXACT hash used in contract
      const hash = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(
          ["uint256","address","address","address","uint256","uint256"],
          [
            chainId,
            CONTRACT_ADDRESS,
            from,
            to,
            Number(tokenId),
            nonce
          ]
        )
      );

      const signature = await signer.signMessage(
        ethers.getBytes(hash)
      );

      const res = await fetch(`${BACKEND_URL}/relay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request: {
            from,
            to,
            tokenId: Number(tokenId),
            nonce
          },
          signature
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert("✅ Gasless transfer success\n" + data.txHash);
    } catch (e) {
      alert("❌ " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
  <div
    style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f5f7fa, #c3cfe2)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Arial, sans-serif"
    }}
  >
    <div
      style={{
        background: "#ffffff",
        padding: "30px",
        borderRadius: "12px",
        width: "420px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.1)"
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
        🚀 Gasless NFT Transfer
      </h2>

      <label style={{ fontSize: "14px", fontWeight: "bold" }}>
        Receiver Address
      </label>
      <input
        placeholder="0x..."
        onChange={e => setTo(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          marginTop: "5px",
          marginBottom: "15px",
          borderRadius: "6px",
          border: "1px solid #ccc"
        }}
      />

      <label style={{ fontSize: "14px", fontWeight: "bold" }}>
        Token ID
      </label>
      <input
        placeholder="e.g. 1"
        onChange={e => setTokenId(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          marginTop: "5px",
          marginBottom: "20px",
          borderRadius: "6px",
          border: "1px solid #ccc"
        }}
      />

      <button
        onClick={sendGasless}
        disabled={loading}
        style={{
          width: "100%",
          padding: "12px",
          borderRadius: "8px",
          border: "none",
          background: loading ? "#aaa" : "#4f46e5",
          color: "#fff",
          fontSize: "16px",
          fontWeight: "bold",
          cursor: loading ? "not-allowed" : "pointer",
          transition: "0.2s"
        }}
      >
        {loading ? "⏳ Sending..." : "Send Gasless 🚀"}
      </button>

      <p
        style={{
          marginTop: "15px",
          textAlign: "center",
          fontSize: "12px",
          color: "#666"
        }}
      >
        No ETH required • Powered by Relayer
      </p>
    </div>
  </div>
);

}

export default App;
