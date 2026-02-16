require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");

const app = express();
app.use(cors());
app.use(express.json());

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

// 🔑 RELAYER WALLET
const relayer = new ethers.Wallet(
  process.env.PRIVATE_KEY,
  provider
);

// 🔥 ONLY ABI WE NEED
const ABI = [
  "function execute((address from,address to,uint256 tokenId,uint256 nonce), bytes signature)"
];

// 🔥 CONTRACT CONNECTED TO RELAYER
const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS,
  ABI,
  relayer
);

app.post("/relay", async (req, res) => {
  try {
    const { request, signature } = req.body;

    console.log("Relay request:", request);

    // 🚨 THIS IS THE KEY FIX
    const tx = await contract.execute(
      [
        request.from,
        request.to,
        request.tokenId,
        request.nonce
      ],
      signature
    );

    console.log("TX sent:", tx.hash);
    await tx.wait();

    res.json({ success: true, txHash: tx.hash });
  } catch (err) {
    console.error("Relay error:", err.reason || err.message);
    res.status(500).json({
      error: err.reason || err.message
    });
  }
});

app.listen(process.env.PORT, () => {
  console.log("Relayer running on port", process.env.PORT);
});
