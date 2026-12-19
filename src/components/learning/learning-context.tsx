"use client";

import * as React from "react";

type LearningUiContextValue = {
  enrollOpen: boolean;
  paymentOpen: boolean;
  completeOpen: boolean;
  certificateOpen: boolean;
  openEnroll: () => void;
  openPayment: () => void;
  openComplete: () => void;
  openCertificate: () => void;
  setEnrollOpen: (v: boolean) => void;
  setPaymentOpen: (v: boolean) => void;
  setCompleteOpen: (v: boolean) => void;
  setCertificateOpen: (v: boolean) => void;
};

const LearningUiContext = React.createContext<LearningUiContextValue | null>(
  null
);

export function LearningUiProvider({ children }: { children: React.ReactNode }) {
  const [enrollOpen, setEnrollOpen] = React.useState(false);
  const [paymentOpen, setPaymentOpen] = React.useState(false);
  const [completeOpen, setCompleteOpen] = React.useState(false);
  const [certificateOpen, setCertificateOpen] = React.useState(false);

  const value = React.useMemo(
    () => ({
      enrollOpen,
      paymentOpen,
      completeOpen,
      certificateOpen,
      openEnroll: () => setEnrollOpen(true),
      openPayment: () => {
        setEnrollOpen(false);
        setPaymentOpen(true);
      },
      openComplete: () => setCompleteOpen(true),
      openCertificate: () => setCertificateOpen(true),
      setEnrollOpen,
      setPaymentOpen,
      setCompleteOpen,
      setCertificateOpen,
    }),
    [enrollOpen, paymentOpen, completeOpen, certificateOpen]
  );

  return (
    <LearningUiContext.Provider value={value}>
      {children}
    </LearningUiContext.Provider>
  );
}

export function useLearningUi() {
  const ctx = React.useContext(LearningUiContext);
  if (!ctx) {
    throw new Error("useLearningUi must be used within LearningUiProvider");
  }
  return ctx;
}