const ENCRYPTION_KEY = "v-32-character-ultra-secure-key!";
 
/**
* Encrypts a plain text string using AES-GCM
*/
export async function encryptData(text: string): Promise<string> {
  if (!text) return "";
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(ENCRYPTION_KEY),
    { name: "AES-GCM" },
    false,
    ["encrypt"]
  );
 
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    keyMaterial,
    data
  );
 
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);
  
  return btoa(String.fromCharCode(...combined));
}
 
/**
* Decrypts an AES-GCM encrypted Base64 string
*/
export async function decryptData(encryptedBase64: string): Promise<string> {
  if (!encryptedBase64) return "";
  try {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    
    // Convert Base64 back to Uint8Array
    const combined = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
    
    // Extract the IV and the actual encrypted data
    const iv = combined.slice(0, 12);
    const data = combined.slice(12);
 
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      encoder.encode(ENCRYPTION_KEY),
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );
 
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      keyMaterial,
      data
    );
 
    return decoder.decode(decrypted);
  } catch (error) {
    console.error("Decryption failed:", error);
    return ""; // Return empty string if decryption fails (e.g., wrong key or corrupted data)
  }
}