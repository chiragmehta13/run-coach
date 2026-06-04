export async function saveLog(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch(e) {
    console.error('Save failed:', e);
    return false;
  }
}

export async function loadLog(key) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : null;
  } catch(e) {
    return null;
  }
}

export function getAllLogs() {
  const logs = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('log-')) {
      try { logs[key] = JSON.parse(localStorage.getItem(key)); } catch(e) {}
    }
  }
  return logs;
}
