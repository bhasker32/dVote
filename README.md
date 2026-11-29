# 🗳️ dVote: Decentralized E-Voting Platform

**Complete Project Report & Architecture Overview**

---

## 1. Introduction 

Traditional electronic voting systems often rely on centralized servers and databases. This creates a "single point of failure"—if the central database is hacked, manipulated, or crashes, the entire election is compromised.

**dVote** solves this problem by completely eliminating the centralized server. Instead, it is a **DApp (Decentralized Application)** built on the blockchain. Every election, candidate, and vote is recorded directly onto a public, immutable cryptographic ledger. It is mathematically impossible to alter a vote once it is cast.

---

## 2. Technology Stack

This project is built using modern, production-grade tools:

### Frontend (User Interface)
*   **React & Vite**: The core framework used to build the fast, interactive user interface.
*   **React Router DOM**: Used to handle multi-page navigation (Home, Elections, Admin) smoothly without refreshing the page.
*   **ethers.js**: The crucial library that acts as the "bridge" connecting the React frontend directly to the blockchain and the user's MetaMask wallet.
*   **Sonner**: A modern toast notification library used to give users real-time feedback (e.g., "Vote Submitted!", "Wallet Connected").
*   **Lucide-React**: A premium open-source icon library used to give the platform a highly professional, native-app aesthetic.

### Blockchain (Backend replacement)
*   **Solidity**: The programming language used to write the smart contract (the strict rules of the election).
*   **Hardhat**: The development environment used to compile, test, and deploy the smart contract.
*   **OpenZeppelin**: An industry-standard security library. We utilized their `Ownable` contract to securely manage Admin privileges.
*   **Polygon Amoy**: The specific blockchain network the project is deployed to. Polygon was chosen for its incredibly fast transaction speeds and low gas fees.

---

## 3. Architecture Deep Dive

### 3.1 The "No Backend" Architecture
In earlier versions of this project, there was an Express/Node.js backend. In a true Web3 architecture, this is considered a security vulnerability. 

We completely **deleted the backend**. Now, the React frontend talks *directly* to the Polygon blockchain using `ethers.js`. This means there is no middleman capable of tampering with the data between the user and the blockchain.

### 3.2 Smart Contract Gas Optimizations
Every time a user modifies data on a blockchain (like voting or adding a candidate), they must pay a "gas fee" to the network. To ensure these fees remain incredibly low, the `VotingPlatform.sol` contract was heavily optimized:
1.  **Struct Packing**: Instead of using default 256-bit integers (`uint256`), we packed our data variables (like `id` and `voteCount`) into `uint32`. This forces the blockchain to store multiple variables inside a single storage slot, drastically reducing gas costs.
2.  **Batch Operations**: Instead of executing a separate transaction to add each individual candidate (which is very expensive), the contract allows the Admin to pass an array of names (`addCandidates(string[])`) and registers all of them in a single, cheap transaction.

---

## 4. Platform Workflow (How it Works)

### Admin Workflow (The Creator)
1.  **Authentication**: The creator connects their MetaMask wallet to the platform. The application reads the smart contract's `owner()` and verifies if the connected wallet is the true deployer.
2.  **The Admin Dashboard**: If verified, a secure "Admin" route is unlocked.
3.  **Election Management**: The Admin can create an election (e.g., "Presidential Election 2026").
4.  **Registering Candidates**: The Admin types a comma-separated list of names (e.g., "Alice, Bob, Charlie"). The platform sends this array to the blockchain.
5.  **Opening the Polls**: The Admin clicks "Start". The blockchain state changes from `active = false` to `active = true`, allowing the public to interact with it.

### Voter Workflow (The Public)
1.  **Wallet Connection**: A user arrives at the site and connects their MetaMask wallet. 
2.  **Viewing Elections**: The frontend automatically queries the blockchain (at no cost) to fetch a list of all currently active elections and their candidates.
3.  **Cryptographic Anonymity**: When the user clicks "Vote" on a candidate, the frontend does *not* send their plain wallet address to the blockchain. Instead, it runs their address through an `ethers.keccak256` hashing algorithm. 
4.  **Casting the Vote**: The platform sends the hashed ID and the candidate ID to the smart contract. The contract verifies that this hash has not voted yet, increments the candidate's vote count, and permanently records the hash to prevent double-voting.

---

## 5. UI/UX & Design Philosophy

The platform is designed to feel like a high-end, futuristic tech startup.

*   **Cinematic Dark Mode**: By default, the application uses a "Deep Obsidian" theme. We placed massive, blurred radial gradients behind frosted glass (`backdrop-filter`) panels to create an intense, atmospheric lighting effect.
*   **Global State Management**: The application uses React's `Context API`. This ensures that when a user connects their wallet or casts a vote, the entire website updates instantly without needing to reload or fetch duplicate data.
*   **Elite Responsiveness**: The grid layouts are mathematically fluid (`repeat(auto-fit)`). On a large desktop monitor, the cards expand cleanly. On a mobile phone, the top navigation bar gracefully disappears and is replaced by an iOS-style fixed "Bottom Navigation Bar", giving it the feel of a native mobile app.

## Repository guide

Decentralized voting application with a React and Vite frontend and Solidity smart contracts built using Hardhat.

### Get the source

```sh
git clone https://github.com/bhasker32/decentralized-voting-dapp.git
cd decentralized-voting-dapp
```

### Contents

- [blockchain](blockchain) directory
- [frontend](frontend) directory

### Setup and use

**blockchain**

Install Node.js and npm. From the repository root, install this component's dependencies.

```sh
cd blockchain
npm ci
```

| Command | Configured action |
| --- | --- |
| `npm run test` | `echo "Error: no test specified" && exit 1` |

The test script is a placeholder and exits with an error.

No application start script is declared in this manifest. Follow the component README and inspect its entry files before launching it.

**frontend**

Install Node.js and npm. From the repository root, install this component's dependencies.

```sh
cd frontend
npm ci
```

| Command | Configured action |
| --- | --- |
| `npm run dev` | `vite` |
| `npm run build` | `vite build` |
| `npm run lint` | `eslint .` |
| `npm run preview` | `vite preview` |

### Documentation scope

This guide reflects the files and package scripts inspected on 29 November 2026. Application commands were not executed during this documentation update. Existing verification reports describe their own tested environments.
