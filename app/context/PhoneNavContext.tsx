import React, { createContext, useContext, useState, ReactNode } from 'react';

type PhoneNavContextValue = {
  phoneOpen: boolean;
  openPhone: () => void;
  closePhone: () => void;
  togglePhone: () => void;
};

const PhoneNavContext = createContext<PhoneNavContextValue | undefined>(undefined);

export function PhoneNavProvider({ children }: { children: ReactNode }) {
  const [phoneOpen, setPhoneOpen] = useState(false);

  const openPhone = () => setPhoneOpen(true);
  const closePhone = () => setPhoneOpen(false);
  const togglePhone = () => setPhoneOpen((v) => !v);

  return (
    <PhoneNavContext.Provider value={{ phoneOpen, openPhone, closePhone, togglePhone }}>
      {children}
    </PhoneNavContext.Provider>
  );
}

export function usePhoneNav() {
  const ctx = useContext(PhoneNavContext);
  if (!ctx) throw new Error('usePhoneNav must be used within PhoneNavProvider');
  return ctx;
}

export default PhoneNavContext;
