/**
 * Calculates age from Date of Birth
 * @param {string|Date} dob - The date of birth
 * @returns {number|string} - The calculated age or 'Not provided'
 */
export const calculateAge = (dob) => {
  if (!dob) return 'Not provided';
  
  const birthDate = new Date(dob);
  const today = new Date();
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age >= 0 ? age : 'Invalid Date';
};

/**
 * Formats date to YYYY-MM-DD for input[type="date"]
 * @param {string|Date} date 
 */
export const formatDateForInput = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};
