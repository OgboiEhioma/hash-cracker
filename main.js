// main.js – orchestrates the UI and the Web Worker

let crackWorker = null;

const hashInput = document.getElementById('hashInput');
const hashTypeSelect = document.getElementById('hashType');
const crackBtn = document.getElementById('crackBtn');
const resultDiv = document.getElementById('result');
const statusDiv = document.getElementById('status');

function initWorker() {
  if (crackWorker) {
    crackWorker.terminate();
  }
  crackWorker = new Worker('worker.js');
  
  crackWorker.onmessage = (e) => {
    const data = e.data;
    if (data.type === 'status') {
      statusDiv.innerText = data.message;
    } else if (data.type === 'result') {
      if (data.found) {
        resultDiv.innerHTML = `✅ Password found: <strong>${data.password}</strong>`;
        statusDiv.innerText = 'Cracking finished.';
      } else {
        resultDiv.innerHTML = `❌ Password not found in wordlist.`;
        statusDiv.innerText = 'Try a larger wordlist.';
      }
      crackBtn.disabled = false;
    }
  };
  
  crackWorker.onerror = (err) => {
    console.error('Worker error', err);
    statusDiv.innerText = 'Worker error – check console.';
    crackBtn.disabled = false;
  };
}

crackBtn.addEventListener('click', () => {
  const hash = hashInput.value.trim();
  const hashType = hashTypeSelect.value;
  
  if (!hash) {
    resultDiv.innerHTML = '⚠️ Please enter a hash.';
    return;
  }
  
  // Basic format validation (MD5=32 hex, SHA1=40 hex)
  if (hashType === 'md5' && !/^[a-fA-F0-9]{32}$/.test(hash)) {
    resultDiv.innerHTML = '⚠️ Invalid MD5 hash (must be 32 hex characters).';
    return;
  }
  if (hashType === 'sha1' && !/^[a-fA-F0-9]{40}$/.test(hash)) {
    resultDiv.innerHTML = '⚠️ Invalid SHA1 hash (must be 40 hex characters).';
    return;
  }
  
  resultDiv.innerHTML = '🔄 Cracking... (this may take a few seconds)';
  statusDiv.innerText = 'Loading wordlist and comparing...';
  crackBtn.disabled = true;
  
  // (Re)init worker to ensure clean state
  initWorker();
  crackWorker.postMessage({ hash, type: hashType });
});

// Initial worker creation
initWorker();