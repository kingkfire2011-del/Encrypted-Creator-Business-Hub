// Minimal client-side encryption demo using Web Crypto API
// Derivation: PBKDF2 with SHA-256, AES-GCM for encryption

async function deriveKey(password, salt) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

function toBase64(buffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

function fromBase64(str) {
  const bin = atob(str);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

async function encryptPayload(plain, password) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain));

  // Return base64 of salt + iv + ciphertext
  const combined = new Uint8Array(salt.byteLength + iv.byteLength + ciphertext.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.byteLength);
  combined.set(new Uint8Array(ciphertext), salt.byteLength + iv.byteLength);
  return toBase64(combined.buffer);
}

async function decryptPayload(b64, password) {
  const data = new Uint8Array(fromBase64(b64));
  const salt = data.slice(0,16);
  const iv = data.slice(16,28);
  const ciphertext = data.slice(28).buffer;
  const key = await deriveKey(password, salt.buffer);
  const dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return new TextDecoder().decode(dec);
}

// UI wiring
const nameEl = document.getElementById('name');
const titleEl = document.getElementById('title');
const emailEl = document.getElementById('email');
const websiteEl = document.getElementById('website');
const passwordEl = document.getElementById('password');
const payloadEl = document.getElementById('payload');
const encryptBtn = document.getElementById('encrypt');
const decryptBtn = document.getElementById('decrypt');
const downloadBtn = document.getElementById('download');
const uploadBtn = document.getElementById('upload');
const fileInput = document.getElementById('fileInput');
const clearBtn = document.getElementById('clear');

encryptBtn.addEventListener('click', async () => {
  const pwd = passwordEl.value;
  if (!pwd) return alert('Enter a password to encrypt with');
  const obj = {
    name: nameEl.value || '',
    title: titleEl.value || '',
    email: emailEl.value || '',
    website: websiteEl.value || '',
    created: new Date().toISOString()
  };
  const plain = JSON.stringify(obj);
  try {
    encryptBtn.disabled = true;
    const b64 = await encryptPayload(plain, pwd);
    payloadEl.value = b64;
  } catch (e) {
    alert('Encryption failed: ' + e.message);
  } finally { encryptBtn.disabled = false }
});

decryptBtn.addEventListener('click', async () => {
  const pwd = passwordEl.value;
  if (!pwd) return alert('Enter the password used to encrypt');
  const b64 = payloadEl.value.trim();
  if (!b64) return alert('Paste or load a payload first');
  try {
    decryptBtn.disabled = true;
    const json = await decryptPayload(b64, pwd);
    const obj = JSON.parse(json);
    nameEl.value = obj.name || '';
    titleEl.value = obj.title || '';
    emailEl.value = obj.email || '';
    websiteEl.value = obj.website || '';
    alert('Decrypted successfully');
  } catch (e) {
    alert('Decryption failed — wrong password or corrupt payload');
  } finally { decryptBtn.disabled = false }
});

downloadBtn.addEventListener('click', () => {
  const b64 = payloadEl.value.trim();
  if (!b64) return alert('No payload to download');
  const blob = new Blob([b64], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'ecbh-payload.txt';
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
});

uploadBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const text = await f.text();
  payloadEl.value = text.trim();
});

clearBtn.addEventListener('click', () => {
  nameEl.value = titleEl.value = emailEl.value = websiteEl.value = passwordEl.value = payloadEl.value = '';
});
