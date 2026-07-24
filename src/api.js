const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL;

/**
 * Goi backend Apps Script.
 * Luu y: dung Content-Type 'text/plain' (khong phai application/json) de
 * trinh duyet KHONG gui preflight OPTIONS - Apps Script Web App khong xu ly
 * duoc preflight, neu dung application/json request se bi loi CORS.
 */
async function callApi(action, payload = {}) {
  if (!APPS_SCRIPT_URL) {
    throw new Error(
      'Chua cau hinh VITE_APPS_SCRIPT_URL. Tao file .env.production theo mau .env.example.'
    );
  }
  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, ...payload }),
  });
  if (!res.ok) {
    throw new Error('Loi mang: ' + res.status);
  }
  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error || 'Co loi xay ra');
  }
  return json;
}

export function login(username, password) {
  return callApi('login', { username, password });
}

export function searchSite(site, token) {
  return callApi('searchSite', { site, token });
}

export function submit({ site, name, region, date, files, token }) {
  return callApi('submit', { site, name, region, date, files, token });
}

/** Doc 1 file thanh { name, mimeType, base64 } de gui len server. */
export function fileToPayload(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64 = dataUrl.substring(dataUrl.indexOf(',') + 1);
      resolve({ name: file.name, mimeType: file.type, base64 });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
