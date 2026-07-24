import { useState } from 'react';
import { searchSite, submit, fileToPayload } from '../api.js';

function yesterdayIsoDate() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function SubmitForm({ session, onAuthExpired }) {
  const [site, setSite] = useState('');
  const [storeName, setStoreName] = useState('');
  const [region, setRegion] = useState('');
  const [date, setDate] = useState(yesterdayIsoDate());
  const [files, setFiles] = useState([]);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  function isAuthError(message) {
    return /het han|dang nhap lai/i.test(message);
  }

  async function handleSearch() {
    setError('');
    setSuccess(null);
    if (!site.trim()) {
      setError('Nhập mã Site trước khi tìm kiếm');
      return;
    }
    setSearching(true);
    try {
      const res = await searchSite(site.trim(), session.token);
      setStoreName(res.name);
      setRegion(res.region);
    } catch (err) {
      setStoreName('');
      setRegion('');
      setError(err.message);
      if (isAuthError(err.message)) onAuthExpired();
    } finally {
      setSearching(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess(null);

    if (!storeName) {
      setError('Vui lòng tìm kiếm và chọn đúng cửa hàng trước khi nộp');
      return;
    }
    if (files.length === 0) {
      setError('Chưa chọn ảnh/file đính kèm');
      return;
    }

    setSubmitting(true);
    try {
      const filePayloads = await Promise.all(Array.from(files).map(fileToPayload));
      const res = await submit({
        site: site.trim(),
        name: storeName,
        region,
        date,
        files: filePayloads,
        token: session.token,
      });
      setSuccess(`Nộp thành công ${res.links.length} file.`);
      setSite('');
      setStoreName('');
      setRegion('');
      setDate(yesterdayIsoDate());
      setFiles([]);
      e.target.reset();
    } catch (err) {
      setError(err.message);
      if (isAuthError(err.message)) onAuthExpired();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Thông tin biên bản</h2>

      <label>
        Site
        <div className="site-row">
          <input
            value={site}
            onChange={(e) => {
              setSite(e.target.value);
              setStoreName('');
              setRegion('');
            }}
            placeholder="Nhập mã cửa hàng (Site)"
            required
          />
          <button type="button" onClick={handleSearch} disabled={searching}>
            {searching ? 'Đang tìm...' : 'Tìm kiếm'}
          </button>
        </div>
      </label>

      <label>
        Tên cửa hàng
        <input value={storeName} readOnly placeholder="Tự động điền sau khi tìm kiếm" />
      </label>

      <label>
        Miền
        <input value={region} readOnly />
      </label>

      <label>
        Ngày kiểm kê
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>

      <label>
        Ảnh / file đính kèm
        <input
          type="file"
          multiple
          accept="image/*,application/pdf"
          onChange={(e) => setFiles(e.target.files)}
          required
        />
      </label>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Đang nộp...' : 'Nộp biên bản'}
      </button>
    </form>
  );
}
