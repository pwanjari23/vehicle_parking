export const calculateFee = (entryTime, exitTime) => {
  const diffMs = new Date(exitTime) - new Date(entryTime);

  const hours = Math.ceil(diffMs / (1000 * 60 * 60)); 

  const ratePerHour = 20;

  return Math.max(hours * ratePerHour, 20);
};