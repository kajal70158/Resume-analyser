import pdf from 'pdf-parse';

/**
 * Harvests readable ASCII text strings from raw binary files (similar to the UNIX 'strings' utility).
 * Extremely useful for extracting text fragments from docx, zip, image metadata, or other binary blobs.
 */
const harvestPrintableStrings = (buffer) => {
  try {
    // Read buffer as standard ascii representation
    const rawAscii = buffer.toString('ascii');
    // Extract sequences of 4 or more consecutive printable characters
    const matches = rawAscii.match(/[\x20-\x7E\r\n\t]{4,}/g);
    
    if (!matches) {
      return 'Generic Binary Data (No printable text blocks identified).';
    }

    // Filter, trim, and join matches together
    return matches
      .map(str => str.trim())
      .filter(str => str.length > 3 && !/^[0-9\s.,;:+\-*\/=<>!@#$%^&*()]+$/.test(str)) // ignore pure numbers/symbols
      .join('\n')
      .replace(/\n+/g, '\n')
      .slice(0, 100000); // Caps it to 100kb of text
  } catch (error) {
    console.error('Error harvesting strings from binary buffer:', error);
    return 'Binary file upload parsed with errors.';
  }
};

export const parseResumeFile = async (fileBuffer, mimeType) => {
  if (!fileBuffer || fileBuffer.length === 0) {
    throw new Error('Empty file uploaded');
  }

  try {
    // 1. Native PDF Parsing
    if (mimeType === 'application/pdf') {
      const parsedData = await pdf(fileBuffer);
      return parsedData.text || '';
    }
    
    // 2. Native Text Parsing (TXT, JSON, HTML, MD, XML, etc.)
    const textMimePrefixes = ['text/', 'application/json', 'application/javascript', 'application/xml'];
    const isTextMime = textMimePrefixes.some(prefix => mimeType.startsWith(prefix));
    
    if (isTextMime) {
      return fileBuffer.toString('utf-8');
    }

    // 3. Fallback: Binary String Harvesting (For Word DOCX, PNG, XLS, etc.)
    console.log(`📡 File type is binary (${mimeType}). Harvesting readable ASCII strings...`);
    const harvestedText = harvestPrintableStrings(fileBuffer);
    
    // Check if we retrieved meaningful text
    if (harvestedText.length < 50) {
      return `File upload: ${mimeType} parsed. Brief metadata detected: ${harvestedText}`;
    }
    
    return harvestedText;
  } catch (error) {
    console.error('Error during file parsing:', error);
    throw new Error(`Failed to parse file: ${error.message}`);
  }
};
