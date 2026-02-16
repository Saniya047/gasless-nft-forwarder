# Gasless NFT Transfer (ERC-721 Meta-Transaction)

## Project Overview
This project implements a **gasless ERC-721 NFT transfer system** using a **relayer-based meta-transaction architecture**.  
Users (e.g., students) can transfer NFTs **without holding ETH**, while a trusted relayer pays the gas fees.

The project was built and tested on a **local Ganache blockchain**.

---

## Folder Structure
```
gasless-nft/
├── contracts/        # Solidity smart contract (GaslessNFT.sol)
├── backend/          # Relayer server (Node.js + ethers.js)
└── frontend/         # React frontend
```

---

## Prerequisites
- Node.js (v18 or later)
- Ganache (local Ethereum blockchain)
- MetaMask browser extension
- Remix IDE (for contract deployment)

---

## Step 1: Start Ganache
1. Open **Ganache**
2. Start a local workspace
3. Note:
   - RPC URL (usually `http://127.0.0.1:8545`)
   - Account addresses and private keys

---

## Step 2: Deploy Smart Contract
1. Open **Remix IDE**
2. Load `GaslessNFT.sol` from the `contracts/` folder
3. Set Solidity compiler to version `0.8.21`
4. Deploy the contract using a Ganache account (Admin)
5. Copy the deployed **contract address**

### Post-deployment (Required)
- Call `setRelayer(relayerAddress)`
- Mint NFT using `mint(to, tokenId)`

---

## Step 3: Backend (Relayer)
```bash
cd backend
npm install
```

Create `.env` file inside `backend/`:
```env
PRIVATE_KEY=RELAYER_PRIVATE_KEY_FROM_GANACHE
CONTRACT_ADDRESS=DEPLOYED_CONTRACT_ADDRESS
RPC_URL=http://127.0.0.1:8545
PORT=3001
```

Run backend:
```bash
node index.js
```

You should see:
```
Relayer running on port 3001
```

---

## Step 4: Frontend (React)
```bash
cd frontend
npm install
npm start
```

1. Open `http://localhost:3000`
2. Connect MetaMask to Ganache network
3. Select the account that owns the NFT

---

## How It Works (Flow)
1. User enters receiver address and token ID
2. User signs a message (no ETH required)
3. Frontend sends signed data to backend relayer
4. Relayer submits transaction and pays gas
5. Smart contract verifies signature and nonce
6. NFT is transferred successfully

---

## Key Features
- Gasless NFT transfers
- Meta-transaction relayer pattern
- Replay protection using nonces
- Secure ECDSA signature verification
- Clean and simple frontend UI

---

## Technologies Used
- Solidity (ERC-721, ECDSA)
- Ganache
- Remix IDE
- Node.js + Express
- ethers.js
- React

---

## Conclusion
This project demonstrates a practical gasless transaction system for NFTs, enabling blockchain interactions without requiring users to hold ETH. It is suitable for applications like **NFT-based certificates** and educational use cases.
