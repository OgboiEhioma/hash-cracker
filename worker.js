// worker.js – runs the hash cracking in background

importScripts('https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js');

let wordlist = [];

// Fetch the wordlist from the server (same folder)
async function loadWordlist() {
  self.postMessage({ type: 'status', message: 'Loading wordlist...' });
  try {
    const response = await fetch('wordlist.txt');
    const text = await response.text();
    wordlist = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    self.postMessage({ type: 'status', message: `Wordlist loaded: ${wordlist.length} passwords.` });
  } catch (err) {
    self.postMessage({ type: 'status', message: 'Failed to load wordlist.' });
    console.error(err);
  }
}

// Hash a string using CryptoJS
function hashWord(word, type) {
  if (type === 'md5') return CryptoJS.MD5(word).toString();
  if (type === 'sha1') return CryptoJS.SHA1(word).toString();
  return null;
}

self.onmessage = async (e) => {
  const { hash, type } = e.data;
  
  // Ensure wordlist is loaded before starting
  if (wordlist.length === 0) {
    await loadWordlist();
  }
  
  const targetHash = hash.toLowerCase();
  self.postMessage({ type: 'status', message: `Cracking ${type.toUpperCase()} hash...` });
  
  for (let i = 0; i < wordlist.length; i++) {
    const candidate = wordlist[i];
    const hashedCandidate = hashWord(candidate, type);
    
    if (hashedCandidate === targetHash) {
      self.postMessage({ type: 'result', found: true, password: candidate });
      return;
    }
    
    // Optional: send progress every 100 attempts (but not needed for UI)
    if (i % 200 === 0) {
      self.postMessage({ type: 'status', message: `Checked ${i+1}/${wordlist.length} passwords...` });
    }
  }
  
  // Not found
  self.postMessage({ type: 'result', found: false, password: null });
};