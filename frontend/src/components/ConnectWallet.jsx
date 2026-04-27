import { connectWallet } from "../services/wallet";
import { useAppContext } from "../context/AppContext";
import { toast } from "sonner";

export default function ConnectWallet() {
  const { address, setAddress } = useAppContext();

  const handleConnect = async () => {
    try {
      const wallet = await connectWallet();
      if (wallet) {
        setAddress(wallet);
        localStorage.setItem("connectedWallet", wallet);
        toast.success("Wallet connected securely!");
      }
    } catch (e) {
      toast.error("Failed to connect wallet.");
    }
  };

  const handleDisconnect = () => {
    setAddress("");
    localStorage.removeItem("connectedWallet");
    toast.info("Wallet disconnected from app.");
  };

  return (
    <div>
      <h2 className="section-heading">Wallet</h2>
      <p className="subtle-text">Connect MetaMask to vote on active elections.</p>

      <div className="wallet-row">
        {!address ? (
          <button className="btn btn-primary" onClick={handleConnect}>
            Connect Wallet
          </button>
        ) : (
          <button className="btn btn-secondary" onClick={handleDisconnect}>
            Disconnect
          </button>
        )}
      </div>

      {address && (
        <div className="wallet-chip">
          Connected: <strong>{address.slice(0, 6)}...{address.slice(-4)}</strong>
        </div>
      )}
    </div>
  );
}