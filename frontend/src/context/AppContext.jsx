import React, { createContext, useContext, useState, useEffect } from "react";
import { checkIsAdmin, getElections } from "../services/blockchain";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [address, setAddress] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [elections, setElections] = useState([]);
  const [loadingElections, setLoadingElections] = useState(true);

  // Initialize Wallet & Admin state
  useEffect(() => {
    const savedWallet = localStorage.getItem("connectedWallet") || "";
    
    const verifyUser = async (addr) => {
      setAddress(addr);
      if (addr) {
        const adminStatus = await checkIsAdmin(addr);
        setIsAdmin(adminStatus);
        localStorage.setItem("connectedWallet", addr);
      } else {
        setIsAdmin(false);
        localStorage.removeItem("connectedWallet");
      }
    };

    verifyUser(savedWallet);

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        const nextAccount = accounts?.[0] || "";
        verifyUser(nextAccount);
      });
      return () => {
        window.ethereum.removeAllListeners("accountsChanged");
      };
    }
  }, []);

  // Initialize and load Elections
  const refreshElections = async () => {
    setLoadingElections(true);
    try {
      const data = await getElections();
      setElections(data);
    } catch (error) {
      console.error("Failed to refresh elections:", error);
    } finally {
      setLoadingElections(false);
    }
  };

  useEffect(() => {
    refreshElections();
  }, []);

  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };

  return (
    <AppContext.Provider value={{
      address, 
      setAddress, 
      isAdmin, 
      elections, 
      loadingElections, 
      refreshElections,
      theme,
      toggleTheme
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
