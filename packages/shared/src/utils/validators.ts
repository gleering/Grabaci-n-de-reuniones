export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateAPIKey = (key: string): boolean => {
  return key !== null && key !== undefined && key.trim().length > 0;
};

export const validateCallId = (id: string): boolean => {
  return id !== null && id !== undefined && id.trim().length > 0;
};

export const validateSampleRate = (rate: number): boolean => {
  const validRates = [8000, 16000, 44100, 48000];
  return validRates.includes(rate);
};
