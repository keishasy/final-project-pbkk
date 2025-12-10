import React, { createContext, useContext, useState } from "react";
import ShippingAddressModal from "../components/shipping-address-modal";

// create context
const AddressModalContext = createContext(null);

// custom hook to use modal context
export const useAddressModal = () => useContext(AddressModalContext);

export const AddressModalProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false); // modal state

  const openModal = () => setIsOpen(true); // show modal
  const closeModal = () => setIsOpen(false); // hide modal

  return (
    <AddressModalContext.Provider value={{ isOpen, openModal, closeModal }}>
      {children}
      {/* render modal globally */}
      <ShippingAddressModal isOpen={isOpen} onClose={closeModal} />
    </AddressModalContext.Provider>
  );
};
