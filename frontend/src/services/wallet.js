import { ethers } from "ethers";
import { toast } from "sonner";

export const connectWallet = async () => {
  if (!window.ethereum) {
    toast.error("MetaMask not installed. Please install it to use this app.");
    return null;
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    return address;
  } catch (error) {
    console.error(error);
    if (error.code === 4001) {
      toast.error("User rejected the connection request.");
    } else {
      toast.error("Failed to connect wallet.");
    }
    return null;
  }
};