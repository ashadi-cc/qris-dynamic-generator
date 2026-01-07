/**
 * Utility functions for QRIS processing
 */

/**
 * Calculate CRC16 checksum for QRIS string
 */
export const crc16 = (str: string): string => {
  let crc = 0xFFFF;
  const strlen = str.length;
  for (let c = 0; c < strlen; c++) {
    crc ^= str.charCodeAt(c) << 8;
    for (let i = 0; i < 8; i++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
    }
  }
  const hex = (crc & 0xFFFF).toString(16).toUpperCase();
  return hex.padStart(4, '0');
};

/**
 * Validate QRIS string format and checksum
 */
export const validateQrisString = (qrisData: string): { valid: boolean; message?: string } => {
  if (!qrisData || typeof qrisData !== 'string') {
    return { valid: false, message: 'QRIS data must be a non-empty string' };
  }

  if (qrisData.length < 10) {
    return { valid: false, message: 'QRIS data is too short to be valid' };
  }

  // Check if it contains the ID country code (5802ID)
  if (!qrisData.includes('5802ID')) {
    return { valid: false, message: 'Invalid QRIS format: missing country code' };
  }

  // Validate CRC checksum
  if (qrisData.length >= 4) {
    const qrisWithoutCrc = qrisData.substring(0, qrisData.length - 4);
    const providedCrc = qrisData.substring(qrisData.length - 4);
    const calculatedCrc = crc16(qrisWithoutCrc);
    
    if (providedCrc !== calculatedCrc) {
      return { valid: false, message: 'Invalid QRIS: CRC checksum mismatch' };
    }
  }

  return { valid: true };
};

/**
 * Extract merchant name (Tag 59) from QRIS string
 */
export const parseMerchantName = (qrisData: string): string => {
  const tag = '59';
  const tagIndex = qrisData.indexOf(tag);
  if (tagIndex === -1) {
    return 'Merchant'; // Default name if tag not found
  }
  
  try {
    const lengthIndex = tagIndex + tag.length;
    const lengthStr = qrisData.substring(lengthIndex, lengthIndex + 2);
    const length = parseInt(lengthStr, 10);

    if (isNaN(length) || length <= 0) {
      return 'Merchant';
    }

    const valueIndex = lengthIndex + 2;
    const merchantName = qrisData.substring(valueIndex, valueIndex + length);
    return merchantName.trim() || 'Merchant';
  } catch (e) {
    console.error("Failed to parse merchant name:", e);
    return 'Merchant';
  }
};

/**
 * Generate dynamic QRIS from static QRIS
 */
export const generateDynamicQris = (
  staticQris: string,
  amount?: string | number,
  feeType?: 'Persentase' | 'Rupiah',
  feeValue?: string | number
): string => {
  // Validate input
  const validation = validateQrisString(staticQris);
  if (!validation.valid) {
    throw new Error(validation.message || 'Invalid static QRIS data');
  }

  if (staticQris.length < 4) {
    throw new Error('Invalid static QRIS data.');
  }

  // Remove CRC and change indicator from static to dynamic
  const qrisWithoutCrc = staticQris.substring(0, staticQris.length - 4);
  const step1 = qrisWithoutCrc.replace("010211", "010212");
  
  // Split by country code
  const parts = step1.split("5802ID");
  if (parts.length !== 2) {
    throw new Error("QRIS data is not in the expected format (missing '5802ID').");
  }

  // Add amount tag if provided
  let amountTag = "";
  if (amount !== undefined && amount !== null && amount !== '') {
    const amountStr = String(parseInt(String(amount), 10)); // Remove leading zeros and decimals
    if (parseInt(amountStr, 10) > 0) {
      amountTag = "54" + String(amountStr.length).padStart(2, '0') + amountStr;
    }
  }

  // Add fee tag if provided
  let feeTag = "";
  if (feeValue !== undefined && feeValue !== null && feeValue !== '' && parseFloat(String(feeValue)) > 0) {
    if (feeType === 'Rupiah') {
      const feeValueStr = String(parseInt(String(feeValue), 10));
      feeTag = "55020256" + String(feeValueStr.length).padStart(2, '0') + feeValueStr;
    } else if (feeType === 'Persentase') {
      const feeValueStr = String(feeValue);
      feeTag = "55020357" + String(feeValueStr.length).padStart(2, '0') + feeValueStr;
    }
  }

  // Construct final payload
  const payload = [parts[0], amountTag, feeTag, "5802ID", parts[1]].join('');
  
  // Calculate and append CRC
  const finalCrc = crc16(payload);
  return payload + finalCrc;
};
