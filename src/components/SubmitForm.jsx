import { useState } from 'react';
import { searchSite, submit, fileToPayload } from '../api.js';
import { StoreIcon, CalendarIcon, ImageIcon, SearchIcon, UploadCloudIcon } from './Icons.jsx';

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

  const fileList = Array.from(files);

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <h2>Thông tin biên bản</h2>
        <p>Điền đầy đủ thông tin rồi đính kèm ảnh/file biên bản</p>
      </div>

      <label>
        <span className="field-label">
          <span className="field-icon purple">
            <StoreIcon />
          </span>
          Site
        </span>
        <div className="site-row">
          <input
            type="text"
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
            <SearchIcon />
            {searching ? 'Đang tìm...' : 'Tìm kiếm'}
          </button>
        </div>
      </label>

      <label>
        <span className="field-label">
          <span className="field-icon purple">
            <StoreIcon />
          </span>
          Tên cửa hàng
        </span>
        <input type="text" value={storeName} readOnly placeholder="Tự động điền sau khi tìm kiếm" />
      </label>

      <label>
        <span className="field-label">
          <span className="field-icon green">
            <StoreIcon />
          </span>
          Miền
        </span>
        <input type="text" value={region} readOnly />
      </label>

      <label>
        <span className="field-label">
          <span className="field-icon green">
            <CalendarIcon />
          </span>
          Ngày kiểm kê
        </span>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>

      <label>
        <span className="field-label">
          <span className="field-icon orange">
            <ImageIcon />
          </span>
          Ảnh / file đính kèm
        </span>
        <div className="file-drop">
          <input
            type="file"
            multiple
            accept="image/*,application/pdf"
            onChange={(e) => setFiles(e.target.files)}
            required
          />
          <div className="file-drop-icon">
            <UploadCloudIcon />
          </div>
          <strong>
            {fileList.length > 0
              ? `Đã chọn ${fileList.length} file`
              : 'Chạm để chụp ảnh hoặc chọn file'}
          </strong>
          <span>Hỗ trợ ảnh (JPG, PNG) và PDF, chọn được nhiều file</span>
        </div>
      </label>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Đang nộp...' : 'Nộp biên bản'}
      </button>
    </form>
  );
}
