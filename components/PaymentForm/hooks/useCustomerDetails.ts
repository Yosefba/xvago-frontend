import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/authContext';

export interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationality: string;
  nationalityName?: string;
}

interface UseCustomerDetailsReturn {
  customerDetails: CustomerDetails;
  handleInputChange: (field: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleNationalityChange: (countryCode: string, countryName: string) => void;
  isDetailsLocked: boolean;
  lockDetails: () => void;
  unlockDetails: () => void;
  resetTrigger: number;
}

/**
 * Custom hook to manage customer details state and locking behavior
 */
export const useCustomerDetails = (): UseCustomerDetailsReturn => {
  const { user } = useAuth();
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    nationality: '',
    nationalityName: '',
  });

  // Autofill form with user details when user is logged in
  useEffect(() => {
    if (user) {
      // Defer setState to avoid synchronous setState in effect
      requestAnimationFrame(() => {
        setCustomerDetails(prev => ({
          ...prev,
          firstName: user.firstName || prev.firstName,
          lastName: user.lastName || prev.lastName,
          email: user.email || prev.email,
          phone: user.phone || prev.phone,
        }));
      });
    }
  }, [user]);

  const [isDetailsLocked, setIsDetailsLocked] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);

  const handleInputChange = (field: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomerDetails(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleNationalityChange = useCallback((countryCode: string, countryName: string) => {
    setCustomerDetails(prev => ({
      ...prev,
      nationality: countryCode,
      nationalityName: countryName,
    }));
  }, []);

  // Memoize lockDetails to prevent unnecessary re-renders and effect triggers
  const lockDetails = useCallback(() => {
    setIsDetailsLocked(true);
  }, []);

  // Memoize unlockDetails to prevent unnecessary re-renders and effect triggers
  const unlockDetails = useCallback(() => {
    setIsDetailsLocked(false);
    // Increment reset trigger to clear payment state
    setResetTrigger(prev => prev + 1);
  }, []);

  return {
    customerDetails,
    handleInputChange,
    handleNationalityChange,
    isDetailsLocked,
    lockDetails,
    unlockDetails,
    resetTrigger,
  };
};
