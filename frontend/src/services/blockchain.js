import { ethers } from "ethers";

const CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS ||
  "0xc3Bfefe1b5D6676971f9d53c34a7e53693b70ef2";

const AMOY_CHAIN_ID = 80002n;
const AMOY_CHAIN_ID_HEX = "0x13882";

const FEE_OVERRIDES = {
  maxPriorityFeePerGas: ethers.parseUnits('30', 'gwei'),
  maxFeePerGas: ethers.parseUnits('40', 'gwei')
};

const VOTING_ABI = [
  // Read
  "function owner() view returns (address)",
  "function electionCount() view returns (uint32)",
  "function getElection(uint32 electionId) view returns (uint32 id, string title, bool active, uint32 candidateCount)",
  "function getCandidate(uint32 electionId, uint32 candidateId) view returns (uint32 id, string name, uint32 voteCount)",
  
  // Write
  "function vote(uint32 _electionId, uint32 _candidateId, bytes32 _voterHash)",
  "function createElection(string memory _title)",
  "function addCandidates(uint32 _electionId, string[] memory _names)",
  "function startElection(uint32 _electionId)",
  "function endElection(uint32 _electionId)",
  "function deleteElection(uint32 _electionId)"
];

async function ensureAmoyNetwork() {
  if (!window.ethereum) throw new Error("MetaMask not installed");
  
  const provider = new ethers.BrowserProvider(window.ethereum);
  const network = await provider.getNetwork();

  if (network.chainId === AMOY_CHAIN_ID) {
    return provider;
  }

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: AMOY_CHAIN_ID_HEX }]
    });
  } catch (switchError) {
    if (switchError?.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [{
          chainId: AMOY_CHAIN_ID_HEX,
          chainName: "Polygon Amoy",
          rpcUrls: ["https://rpc-amoy.polygon.technology/"],
          nativeCurrency: { name: "POL", symbol: "POL", decimals: 18 },
          blockExplorerUrls: ["https://amoy.polygonscan.com/"]
        }]
      });
    } else {
      throw switchError;
    }
  }
  return new ethers.BrowserProvider(window.ethereum);
}

export async function getProvider() {
  if (window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  return new ethers.JsonRpcProvider("https://rpc-amoy.polygon.technology/");
}

export async function checkIsAdmin(address) {
  try {
    const provider = await getProvider();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, VOTING_ABI, provider);
    const ownerAddress = await contract.owner();
    return ownerAddress.toLowerCase() === address.toLowerCase();
  } catch (e) {
    console.error("Failed to check admin status:", e);
    return false;
  }
}

export async function getElections() {
  try {
    const provider = await getProvider();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, VOTING_ABI, provider);
    
    const count = await contract.electionCount();
    const elections = [];
    
    for (let i = 1; i <= count; i++) {
      const el = await contract.getElection(i);
      if (BigInt(el.id) === 0n) continue;
      
      const candidates = [];
      for (let j = 1; j <= el.candidateCount; j++) {
        const c = await contract.getCandidate(i, j);
        candidates.push({
          id: c.id.toString(),
          name: c.name,
          votes: c.voteCount.toString()
        });
      }
      
      elections.push({
        id: el.id.toString(),
        title: el.title,
        active: el.active,
        candidates
      });
    }
    
    return elections;
  } catch (e) {
    console.error("Failed to get elections from chain:", e);
    return [];
  }
}

export async function castVoteOnChain(electionId, candidateId) {
  const provider = await ensureAmoyNetwork();
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const signerAddress = await signer.getAddress();
  
  const contract = new ethers.Contract(CONTRACT_ADDRESS, VOTING_ABI, signer);
  const voterHash = ethers.keccak256(ethers.toUtf8Bytes(signerAddress.toLowerCase()));
  
  const tx = await contract.vote(electionId, candidateId, voterHash, FEE_OVERRIDES);
  const receipt = await tx.wait();
  
  return { txHash: receipt.hash, mode: "with-uint32-hash", voterIdUsed: signerAddress };
}

// Admin Methods
export async function createElection(title) {
  const provider = await ensureAmoyNetwork();
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, VOTING_ABI, signer);
  const tx = await contract.createElection(title, FEE_OVERRIDES);
  await tx.wait();
}

export async function addCandidates(electionId, names) {
  const provider = await ensureAmoyNetwork();
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, VOTING_ABI, signer);
  const tx = await contract.addCandidates(electionId, names, FEE_OVERRIDES);
  await tx.wait();
}

export async function startElection(electionId) {
  const provider = await ensureAmoyNetwork();
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, VOTING_ABI, signer);
  const tx = await contract.startElection(electionId, FEE_OVERRIDES);
  await tx.wait();
}

export async function endElection(electionId) {
  const provider = await ensureAmoyNetwork();
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, VOTING_ABI, signer);
  const tx = await contract.endElection(electionId, FEE_OVERRIDES);
  await tx.wait();
}

export async function deleteElection(electionId) {
  const provider = await ensureAmoyNetwork();
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, VOTING_ABI, signer);
  const tx = await contract.deleteElection(electionId, FEE_OVERRIDES);
  await tx.wait();
}
