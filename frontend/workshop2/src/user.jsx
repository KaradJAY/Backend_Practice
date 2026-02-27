import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────
const API = "http://localhost:3000/users";

const SORT_OPTIONS = [
    { value: "default", label: "Default order" },
    { value: "name_asc", label: "Name A→Z" },
    { value: "name_desc", label: "Name Z→A" },
    { value: "country_asc", label: "Country A→Z" },
];

// ─────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────

function validateForm({ name, run, country }) {
    const errors = {};
    if (!name.trim()) errors.name = "Name is required";
    else if (name.trim().length < 2)
        errors.name = "Name must be at least 2 characters";
    else if (name.trim().length > 80)
        errors.name = "Name too long (max 80 chars)";

    if (!run.trim()) errors.run = "RUN is required";

    if (!country.trim()) errors.country = "Country is required";
    else if (country.trim().length < 2)
        errors.country = "Country must be at least 2 characters";

    return errors;
}

// ─────────────────────────────────────────────
// TOAST HOOK
// ─────────────────────────────────────────────
function useToasts() {
    const [toasts, setToasts] = useState([]);
    const add = useCallback((msg, type = "success") => {
        const id = Date.now() + Math.random();
        setToasts((p) => [...p, { id, msg, type }]);
        setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
    }, []);
    const remove = useCallback(
        (id) => setToasts((p) => p.filter((t) => t.id !== id)),
        [],
    );
    return { toasts, add, remove };
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .app {
    min-height: 100vh;
    background: #f5f0e8;
    font-family: 'IBM Plex Sans', sans-serif;
    padding: 48px 20px 80px;
    position: relative;
    overflow-x: hidden;
  }

  .app::before {
    content: '';
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 5px;
    z-index: 100;
    background: repeating-linear-gradient(90deg,
      #1a1a1a 0px,   #1a1a1a 60px,
      #e63946 60px,  #e63946 120px,
      #1a1a1a 120px, #1a1a1a 180px,
      #f4a261 180px, #f4a261 240px
    );
  }

  .wrapper { max-width: 760px; margin: 0 auto; }

  /* MASTHEAD */
  .masthead {
    border-top: 4px solid #1a1a1a;
    border-bottom: 2px solid #1a1a1a;
    padding: 20px 0 16px;
    margin-bottom: 40px;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
  .masthead-title {
    font-family: 'Playfair Display', serif;
    font-size: 48px;
    font-weight: 900;
    color: #1a1a1a;
    line-height: 1;
    letter-spacing: -2px;
  }
  .masthead-title span { color: #e63946; }
  .masthead-meta { font-size: 11px; color: #666; letter-spacing: 2px; text-transform: uppercase; }

  /* LAYOUT */
  .layout {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 0;
    border: 2px solid #1a1a1a;
  }
  .panel { padding: 28px 28px 32px; }
  .panel-left { border-right: 2px solid #1a1a1a; }

  .panel-heading {
    font-family: 'Playfair Display', serif;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #1a1a1a;
    padding-bottom: 16px;
    border-bottom: 1px solid #1a1a1a;
    margin-bottom: 22px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .panel-heading-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #e63946;
    flex-shrink: 0;
  }
  .panel-heading-mode {
    margin-left: auto;
    font-size: 9px;
    letter-spacing: 2px;
    padding: 2px 7px;
    font-family: 'IBM Plex Sans', sans-serif;
    font-weight: 600;
    text-transform: uppercase;
  }
  .mode-new { color: #2ecc71; border: 1px solid rgba(46,204,113,0.4); background: rgba(46,204,113,0.08); }
  .mode-edit { color: #f4a261; border: 1px solid rgba(244,162,97,0.4); background: rgba(244,162,97,0.08); }

  /* FIELDS */
  .field { margin-bottom: 16px; }
  .field-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 2.5px;
    text-transform: uppercase;
    color: #999;
    margin-bottom: 6px;
  }
  .field-error {
    font-size: 9px;
    letter-spacing: 1px;
    color: #e63946;
    font-weight: 500;
    text-transform: none;
  }
  .field-input {
    width: 100%;
    background: transparent;
    border: none;
    border-bottom: 2px solid #1a1a1a;
    padding: 8px 0;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 15px;
    font-weight: 400;
    color: #1a1a1a;
    outline: none;
    transition: border-color 0.2s;
    border-radius: 0;
  }
  .field-input::placeholder { color: #c9c0b0; }
  .field-input:focus { border-bottom-color: #e63946; }
  .field-input.has-error { border-bottom-color: #e63946; }
  .field-input.is-valid { border-bottom-color: #2ecc71; }

  /* CHAR COUNTER */
  .char-count { font-size: 9px; color: #bbb; margin-top: 3px; text-align: right; }
  .char-count.warn { color: #f4a261; }

  /* BUTTONS */
  .btn-group { margin-top: 20px; display: flex; flex-direction: column; gap: 8px; }
  .btn-row { display: flex; gap: 8px; }

  .btn {
    flex: 1;
    padding: 11px 16px;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 2px;
    text-transform: uppercase;
    cursor: pointer;
    border: 2px solid #1a1a1a;
    transition: all 0.15s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    position: relative;
    overflow: hidden;
  }
  .btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .btn:disabled::before { display: none; }
  .btn::before {
    content: '';
    position: absolute;
    inset: 0;
    transform: translateX(-101%);
    transition: transform 0.2s ease;
  }
  .btn:not(:disabled):hover::before { transform: translateX(0); }
  .btn:not(:disabled):active { transform: scale(0.97); }
  .btn > span { position: relative; z-index: 1; }

  .btn-add { background: #1a1a1a; color: #f5f0e8; }
  .btn-add::before { background: #e63946; }
  .btn-add:hover { border-color: #e63946; }

  .btn-update { background: #f4a261; color: #1a1a1a; border-color: #f4a261; }
  .btn-update::before { background: #1a1a1a; }
  .btn-update:hover { color: #f5f0e8; border-color: #1a1a1a; }

  .btn-cancel { background: transparent; color: #999; border-color: #ccc; }
  .btn-cancel::before { background: #eee; }
  .btn-cancel:hover { color: #1a1a1a; border-color: #999; }

  .btn-fetch { background: transparent; color: #1a1a1a; }
  .btn-fetch::before { background: #1a1a1a; }
  .btn-fetch:hover { color: #f5f0e8; }

  /* LOADING SPINNER */
  .spinner {
    width: 12px; height: 12px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: currentColor;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
    display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* RIGHT PANEL */
  .list-panel {
    background: #1a1a1a;
    padding: 0;
    display: flex;
    flex-direction: column;
    min-height: 480px;
  }

  .list-header {
    padding: 16px 20px 14px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .list-header-title {
    font-family: 'Playfair Display', serif;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #f5f0e8;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
  .list-count {
    font-size: 11px; color: #e63946;
    font-family: 'IBM Plex Sans', sans-serif;
    font-weight: 500; letter-spacing: 1px;
    background: rgba(230,57,70,0.12);
    padding: 2px 10px;
    border: 1px solid rgba(230,57,70,0.25);
    flex-shrink: 0;
  }

  /* SEARCH BAR */
  .search-bar {
    flex: 1;
    min-width: 120px;
    display: flex;
    align-items: center;
    gap: 0;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    padding: 5px 10px;
  }
  .search-icon { color: #555; font-size: 12px; flex-shrink: 0; }
  .search-input {
    background: transparent;
    border: none;
    outline: none;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 12px;
    color: #f5f0e8;
    width: 100%;
    padding: 0 6px;
  }
  .search-input::placeholder { color: #444; }
  .search-clear {
    background: none; border: none; cursor: pointer;
    color: #555; font-size: 14px; line-height: 1;
    padding: 0; flex-shrink: 0;
    transition: color 0.15s;
  }
  .search-clear:hover { color: #e63946; }

  /* SORT/FILTER BAR */
  .toolbar {
    padding: 10px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .sort-select {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    color: #888;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 10px;
    letter-spacing: 1px;
    text-transform: uppercase;
    padding: 4px 8px;
    outline: none;
    cursor: pointer;
  }
  .sort-select option { background: #1a1a1a; }

  .filter-country {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    color: #888;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 10px;
    letter-spacing: 1px;
    text-transform: uppercase;
    padding: 4px 8px;
    outline: none;
    cursor: pointer;
    flex: 1;
    min-width: 100px;
  }
  .filter-country option { background: #1a1a1a; }

  .toolbar-count {
    margin-left: auto;
    font-size: 10px;
    color: #444;
    letter-spacing: 1px;
    text-transform: uppercase;
    white-space: nowrap;
  }

  /* LIST */
  .list-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 4px 0;
    max-height: 380px;
  }
  .list-scroll::-webkit-scrollbar { width: 3px; }
  .list-scroll::-webkit-scrollbar-track { background: transparent; }
  .list-scroll::-webkit-scrollbar-thumb { background: #2a2a2a; }

  .user-item {
    padding: 12px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    transition: background 0.15s;
    animation: fadeUp 0.2s ease both;
    cursor: pointer;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(5px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .user-item:hover { background: rgba(255,255,255,0.04); }
  .user-item.selected { background: rgba(244,162,97,0.08); border-left: 2px solid #f4a261; padding-left: 18px; }
  .user-item:last-child { border-bottom: none; }

  .user-top {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .user-index { font-size: 10px; color: #444; font-weight: 600; letter-spacing: 1px; min-width: 22px; }
  .user-name {
    font-family: 'Playfair Display', serif;
    font-size: 15px;
    font-weight: 700;
    color: #f5f0e8;
    flex: 1;
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .user-actions { display: flex; gap: 4px; flex-shrink: 0; }

  .icon-btn {
    width: 26px; height: 26px;
    border: 1px solid;
    background: transparent;
    cursor: pointer;
    font-size: 11px;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
    flex-shrink: 0;
  }
  .icon-btn:active { transform: scale(0.9); }
  .icon-btn-select { color: #f4a261; border-color: rgba(244,162,97,0.3); }
  .icon-btn-select:hover { background: #f4a261; color: #1a1a1a; border-color: #f4a261; }
  .icon-btn-del { color: #e63946; border-color: rgba(230,57,70,0.3); }
  .icon-btn-del:hover { background: #e63946; color: #fff; border-color: #e63946; }

  .user-tags {
    display: flex;
    gap: 5px;
    margin-top: 6px;
    padding-left: 30px;
    flex-wrap: wrap;
  }
  .tag { font-size: 10px; letter-spacing: 1px; padding: 2px 7px; font-weight: 500; }
  .tag-run { color: #f4a261; border: 1px solid rgba(244,162,97,0.25); background: rgba(244,162,97,0.06); }
  .tag-country { color: rgba(245,240,232,0.45); border: 1px solid rgba(255,255,255,0.08); }

  /* EMPTY */
  .empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 24px;
    text-align: center;
  }
  .empty-rule { width: 40px; height: 2px; background: #2a2a2a; margin: 0 auto 16px; }
  .empty-text { font-size: 11px; color: #3a3a3a; letter-spacing: 1.5px; text-transform: uppercase; line-height: 2; }

  /* LIST FOOTER / BULK */
  .list-footer {
    padding: 10px 20px;
    border-top: 1px solid rgba(255,255,255,0.06);
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .bulk-info { font-size: 10px; color: #555; letter-spacing: 1px; text-transform: uppercase; flex: 1; }
  .btn-bulk-del {
    background: rgba(230,57,70,0.1);
    border: 1px solid rgba(230,57,70,0.3);
    color: #e63946;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    padding: 5px 12px;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn-bulk-del:hover { background: #e63946; color: #fff; }
  .btn-select-all {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.1);
    color: #555;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    padding: 5px 10px;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn-select-all:hover { color: #f5f0e8; border-color: rgba(255,255,255,0.25); }

  /* LOADING OVERLAY */
  .loading-overlay {
    position: absolute;
    inset: 0;
    background: rgba(26,26,26,0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }
  .loading-spinner-lg {
    width: 24px; height: 24px;
    border: 3px solid rgba(255,255,255,0.1);
    border-top-color: #f4a261;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  /* CONFIRM MODAL */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    animation: fadeIn 0.15s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .modal {
    background: #f5f0e8;
    border: 3px solid #1a1a1a;
    padding: 32px 36px;
    max-width: 380px;
    width: 90%;
    animation: slideUp 0.2s ease;
  }
  @keyframes slideUp { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  .modal-title {
    font-family: 'Playfair Display', serif;
    font-size: 22px;
    font-weight: 900;
    color: #1a1a1a;
    margin-bottom: 10px;
    letter-spacing: -0.5px;
  }
  .modal-body {
    font-size: 13px;
    color: #555;
    line-height: 1.7;
    margin-bottom: 24px;
  }
  .modal-body strong { color: #1a1a1a; }
  .modal-actions { display: flex; gap: 10px; }
  .btn-confirm-del {
    flex: 1;
    background: #e63946; color: #fff;
    border: 2px solid #e63946;
    padding: 11px;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 11px; font-weight: 600;
    letter-spacing: 2px; text-transform: uppercase;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn-confirm-del:hover { background: #c0303b; border-color: #c0303b; }
  .btn-confirm-cancel {
    flex: 1;
    background: transparent; color: #1a1a1a;
    border: 2px solid #1a1a1a;
    padding: 11px;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 11px; font-weight: 600;
    letter-spacing: 2px; text-transform: uppercase;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn-confirm-cancel:hover { background: #1a1a1a; color: #f5f0e8; }

  /* TOASTS */
  .toast-container {
    position: fixed;
    bottom: 28px; right: 24px;
    display: flex; flex-direction: column; gap: 8px;
    z-index: 300;
  }
  .toast {
    display: flex; align-items: center; gap: 10px;
    padding: 12px 18px;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 12px; font-weight: 500;
    letter-spacing: 0.5px;
    border: 2px solid;
    min-width: 220px; max-width: 340px;
    animation: toastIn 0.2s ease both;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  .toast::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0;
    height: 2px;
    animation: toastBar 3.5s linear forwards;
  }
  @keyframes toastIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes toastBar { from { width: 100%; } to { width: 0%; } }
  .toast-success { background: #f5f0e8; border-color: #2ecc71; color: #1a1a1a; }
  .toast-success::after { background: #2ecc71; }
  .toast-error { background: #f5f0e8; border-color: #e63946; color: #1a1a1a; }
  .toast-error::after { background: #e63946; }
  .toast-info { background: #f5f0e8; border-color: #6aafe6; color: #1a1a1a; }
  .toast-info::after { background: #6aafe6; }
  .toast-icon { font-size: 14px; flex-shrink: 0; }

  /* FOOTER */
  .footer {
    margin-top: 20px;
    padding-top: 14px;
    border-top: 1px solid #c9c0b0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
  .footer-text { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: #aaa; }
  .footer-live { display: flex; align-items: center; gap: 6px; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: #aaa; }
  .live-dot { width: 6px; height: 6px; border-radius: 50%; background: #2ecc71; animation: blink 1.5s ease-in-out infinite; }
  .live-dot.error { background: #e63946; }
  @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }

  @media (max-width: 620px) {
    .masthead-title { font-size: 34px; }
    .layout { grid-template-columns: 1fr; }
    .panel-left { border-right: none; border-bottom: 2px solid #1a1a1a; }
    .list-panel { min-height: 300px; }
    .modal { padding: 24px 20px; }
  }
`;

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function DBInteraction() {
    // Data
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [apiOk, setApiOk] = useState(true);
    const [hasFetched, setHasFetched] = useState(false);

    // Form
    const [name, setName] = useState("");
    const [run, setRun] = useState("");
    const [country, setCountry] = useState("");
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [editingId, setEditingId] = useState(null);
    const [formLoading, setFormLoading] = useState(false);

    // Selection
    const [selectedIds, setSelectedIds] = useState(new Set());

    // Search / Sort / Filter
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("default");
    const [filterCountry, setFilterCountry] = useState("all");

    // Confirm modal
    const [confirm, setConfirm] = useState(null); // { type: 'single'|'bulk', id?, label }

    const { toasts, add: toast, remove: removeToast } = useToasts();
    const nameRef = useRef(null);

    // ── Derived: unique countries for filter
    const countryOptions = [
        ...new Set(users.map((u) => u.country).filter(Boolean)),
    ].sort();

    // ── Derived: filtered + sorted list
    const visibleUsers = (() => {
        let list = [...users];

        if (search.trim()) {
            const q = search.trim().toLowerCase();
            list = list.filter(
                (u) =>
                    (u.name || "").toLowerCase().includes(q) ||
                    (u.run || "").toLowerCase().includes(q) ||
                    (u.country || "").toLowerCase().includes(q),
            );
        }

        if (filterCountry !== "all") {
            list = list.filter((u) => u.country === filterCountry);
        }

        if (sort === "name_asc")
            list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        if (sort === "name_desc")
            list.sort((a, b) => (b.name || "").localeCompare(a.name || ""));
        if (sort === "country_asc")
            list.sort((a, b) =>
                (a.country || "").localeCompare(b.country || ""),
            );

        return list;
    })();

    // ── Validate on field change after touched
    useEffect(() => {
        if (Object.keys(touched).length > 0) {
            const e = validateForm({ name, run, country });
            const filtered = {};
            Object.keys(touched).forEach((k) => {
                if (e[k]) filtered[k] = e[k];
            });
            setErrors(filtered);
        }
    }, [name, run, country, touched]);

    // ── API CALLS ──
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await axios.get(API);
            setUsers(Array.isArray(res.data) ? res.data : []);
            setHasFetched(true);
            setApiOk(true);
            setSelectedIds(new Set());
        } catch (err) {
            setApiOk(false);
            const msg = err.response
                ? `Server error ${err.response.status}`
                : "Cannot reach server. Is it running?";
            toast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    const addUser = async () => {
        const allTouched = { name: true, run: true, country: true };
        setTouched(allTouched);
        const e = validateForm({ name, run, country });
        setErrors(e);
        if (Object.keys(e).length > 0) {
            toast("Please fix the form errors", "error");
            return;
        }
        setFormLoading(true);
        try {
            await axios.post(API, {
                name: name.trim(),
                run: run.trim(),
                country: country.trim(),
            });
            toast(`"${name.trim()}" added successfully`, "success");
            resetForm();
            await fetchUsers();
        } catch (err) {
            if (err.response?.status === 409)
                toast("A user with this RUN already exists", "error");
            else toast("Failed to add user. Please try again.", "error");
        } finally {
            setFormLoading(false);
        }
    };

    const startEdit = (user) => {
        setEditingId(user.id);
        setName(user.name || "");
        setRun(user.run || "");
        setCountry(user.country || "");
        setErrors({});
        setTouched({});
        nameRef.current?.focus();
        toast(`Editing "${user.name}"`, "info");
    };

    const updateUser = async () => {
        const allTouched = { name: true, run: true, country: true };
        setTouched(allTouched);
        const e = validateForm({ name, run, country });
        setErrors(e);
        if (Object.keys(e).length > 0) {
            toast("Please fix the form errors", "error");
            return;
        }
        setFormLoading(true);
        try {
            await axios.put(`${API}/${editingId}`, {
                name: name.trim(),
                run: run.trim(),
                country: country.trim(),
            });
            toast(`"${name.trim()}" updated successfully`, "success");
            resetForm();
            await fetchUsers();
        } catch (err) {
            if (err.response?.status === 404)
                toast("User not found — it may have been deleted", "error");
            else toast("Failed to update user.", "error");
        } finally {
            setFormLoading(false);
        }
    };

    const confirmDelete = (user) => {
        setConfirm({
            type: "single",
            id: user.id,
            label: user.name || `User #${user.id}`,
        });
    };

    const confirmBulkDelete = () => {
        setConfirm({
            type: "bulk",
            label: `${selectedIds.size} selected user${selectedIds.size > 1 ? "s" : ""}`,
        });
    };

    const executeDelete = async () => {
        if (!confirm) return;
        setConfirm(null);
        if (confirm.type === "single") {
            try {
                await axios.delete(`${API}/${confirm.id}`);
                setUsers((prev) => prev.filter((u) => u.id !== confirm.id));
                setSelectedIds((prev) => {
                    const s = new Set(prev);
                    s.delete(confirm.id);
                    return s;
                });
                if (editingId === confirm.id) resetForm();
                toast(`"${confirm.label}" deleted`, "success");
            } catch (err) {
                if (err.response?.status === 404) {
                    setUsers((prev) => prev.filter((u) => u.id !== confirm.id));
                    toast("User was already removed", "info");
                } else toast("Failed to delete user.", "error");
            }
        } else {
            const ids = [...selectedIds];
            const results = await Promise.allSettled(
                ids.map((id) => axios.delete(`${API}/${id}`)),
            );
            const failed = results.filter(
                (r) => r.status === "rejected",
            ).length;
            setUsers((prev) => prev.filter((u) => !selectedIds.has(u.id)));
            setSelectedIds(new Set());
            if (failed > 0)
                toast(
                    `Deleted ${ids.length - failed} users. ${failed} failed.`,
                    "error",
                );
            else toast(`Deleted ${ids.length} users`, "success");
        }
    };

    const resetForm = () => {
        setName("");
        setRun("");
        setCountry("");
        setErrors({});
        setTouched({});
        setEditingId(null);
    };

    // ── SELECTION ──
    const toggleSelect = (id, e) => {
        e.stopPropagation();
        setSelectedIds((prev) => {
            const s = new Set(prev);
            s.has(id) ? s.delete(id) : s.add(id);
            return s;
        });
    };

    const selectAll = () => {
        if (selectedIds.size === visibleUsers.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(visibleUsers.map((u) => u.id)));
        }
    };

    // ── FIELD HELPERS ──
    const touch = (field) => setTouched((p) => ({ ...p, [field]: true }));
    const inputClass = (field) => {
        const val = { name, run, country }[field];
        if (!touched[field]) return "field-input";
        if (errors[field]) return "field-input has-error";
        if (val.trim()) return "field-input is-valid";
        return "field-input";
    };

    // ─────────────────────────────────────────────
    // RENDER
    // ─────────────────────────────────────────────
    return (
        <>
            <style>{styles}</style>

            {/* ── CONFIRM MODAL ── */}
            {confirm && (
                <div className="modal-overlay" onClick={() => setConfirm(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-title">Confirm Delete</div>
                        <div className="modal-body">
                            Are you sure you want to delete{" "}
                            <strong>{confirm.label}</strong>? This action cannot
                            be undone.
                        </div>
                        <div className="modal-actions">
                            <button
                                className="btn-confirm-cancel"
                                onClick={() => setConfirm(null)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-confirm-del"
                                onClick={executeDelete}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TOASTS ── */}
            <div className="toast-container">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`toast toast-${t.type}`}
                        onClick={() => removeToast(t.id)}
                    >
                        <span className="toast-icon">
                            {t.type === "success"
                                ? "✓"
                                : t.type === "error"
                                  ? "✕"
                                  : "ℹ"}
                        </span>
                        {t.msg}
                    </div>
                ))}
            </div>

            <div className="app">
                <div className="wrapper">
                    {/* MASTHEAD */}
                    <div className="masthead">
                        <div className="masthead-title">
                            DB<span>·</span>CRUD
                        </div>
                        <div className="masthead-meta">
                            User Management System · v2.0
                        </div>
                    </div>

                    <div className="layout">
                        {/* ── LEFT: FORM ── */}
                        <div className="panel panel-left">
                            <div className="panel-heading">
                                <span className="panel-heading-dot" />
                                {editingId ? "Edit Record" : "New Record"}
                                <span
                                    className={`panel-heading-mode ${editingId ? "mode-edit" : "mode-new"}`}
                                >
                                    {editingId ? "EDIT" : "NEW"}
                                </span>
                            </div>

                            {/* Name */}
                            <div className="field">
                                <label className="field-label">
                                    Full Name
                                    {errors.name && touched.name && (
                                        <span className="field-error">
                                            {errors.name}
                                        </span>
                                    )}
                                </label>
                                <input
                                    ref={nameRef}
                                    className={inputClass("name")}
                                    type="text"
                                    placeholder="e.g. María González"
                                    value={name}
                                    maxLength={80}
                                    onChange={(e) => setName(e.target.value)}
                                    onBlur={() => touch("name")}
                                />
                                {name.length > 60 && (
                                    <div
                                        className={`char-count ${name.length > 72 ? "warn" : ""}`}
                                    >
                                        {name.length}/80
                                    </div>
                                )}
                            </div>

                            {/* RUN */}
                            <div className="field">
                                <label className="field-label">
                                    RUN
                                    {errors.run && touched.run && (
                                        <span className="field-error">
                                            {errors.run}
                                        </span>
                                    )}
                                </label>
                                <input
                                    className={inputClass("run")}
                                    type="text"
                                    placeholder="e.g. 12345678-9"
                                    value={run}
                                    onChange={(e) => setRun(e.target.value)}
                                    onBlur={() => touch("run")}
                                />
                            </div>

                            {/* Country */}
                            <div className="field">
                                <label className="field-label">
                                    Country
                                    {errors.country && touched.country && (
                                        <span className="field-error">
                                            {errors.country}
                                        </span>
                                    )}
                                </label>
                                <input
                                    className={inputClass("country")}
                                    type="text"
                                    placeholder="e.g. Chile"
                                    value={country}
                                    maxLength={60}
                                    onChange={(e) => setCountry(e.target.value)}
                                    onBlur={() => touch("country")}
                                />
                            </div>

                            {/* Buttons */}
                            <div className="btn-group">
                                {editingId ? (
                                    <div className="btn-row">
                                        <button
                                            className="btn btn-update"
                                            onClick={updateUser}
                                            disabled={formLoading}
                                        >
                                            <span>
                                                {formLoading ? (
                                                    <span className="spinner" />
                                                ) : (
                                                    "✎ Update"
                                                )}
                                            </span>
                                        </button>
                                        <button
                                            className="btn btn-cancel"
                                            onClick={resetForm}
                                            disabled={formLoading}
                                        >
                                            <span>✕ Cancel</span>
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        className="btn btn-add"
                                        onClick={addUser}
                                        disabled={formLoading}
                                    >
                                        <span>
                                            {formLoading ? (
                                                <span className="spinner" />
                                            ) : (
                                                "＋ Add Record"
                                            )}
                                        </span>
                                    </button>
                                )}
                                <button
                                    className="btn btn-fetch"
                                    onClick={fetchUsers}
                                    disabled={loading}
                                >
                                    <span>
                                        {loading ? (
                                            <>
                                                <span className="spinner" />{" "}
                                                Loading…
                                            </>
                                        ) : (
                                            "↻ Load All Users"
                                        )}
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* ── RIGHT: LIST ── */}
                        <div
                            className="list-panel"
                            style={{ position: "relative" }}
                        >
                            {/* Header */}
                            <div className="list-header">
                                <div className="list-header-title">
                                    <span className="panel-heading-dot" />
                                    Records
                                </div>
                                <span className="list-count">
                                    {users.length} total
                                </span>
                                <div className="search-bar">
                                    <span className="search-icon">⌕</span>
                                    <input
                                        className="search-input"
                                        type="text"
                                        placeholder="Search…"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                    />
                                    {search && (
                                        <button
                                            className="search-clear"
                                            onClick={() => setSearch("")}
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Toolbar */}
                            {users.length > 0 && (
                                <div className="toolbar">
                                    <select
                                        className="sort-select"
                                        value={sort}
                                        onChange={(e) =>
                                            setSort(e.target.value)
                                        }
                                    >
                                        {SORT_OPTIONS.map((o) => (
                                            <option
                                                key={o.value}
                                                value={o.value}
                                            >
                                                {o.label}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className="filter-country"
                                        value={filterCountry}
                                        onChange={(e) =>
                                            setFilterCountry(e.target.value)
                                        }
                                    >
                                        <option value="all">
                                            All countries
                                        </option>
                                        {countryOptions.map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                    {(search || filterCountry !== "all") && (
                                        <span className="toolbar-count">
                                            {visibleUsers.length} shown
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Loading overlay */}
                            {loading && (
                                <div className="loading-overlay">
                                    <div className="loading-spinner-lg" />
                                </div>
                            )}

                            {/* Empty / List */}
                            {!hasFetched ? (
                                <div className="empty">
                                    <div className="empty-rule" />
                                    <div className="empty-text">
                                        No records loaded
                                        <br />
                                        Press "Load All Users"
                                    </div>
                                </div>
                            ) : visibleUsers.length === 0 ? (
                                <div className="empty">
                                    <div className="empty-rule" />
                                    <div className="empty-text">
                                        {search || filterCountry !== "all"
                                            ? "No results match your filter"
                                            : "No records in database"}
                                    </div>
                                </div>
                            ) : (
                                <div className="list-scroll">
                                    {visibleUsers.map((u, i) => (
                                        <div
                                            key={u.id}
                                            className={`user-item${selectedIds.has(u.id) ? " selected" : ""}`}
                                            onClick={() => startEdit(u)}
                                        >
                                            <div className="user-top">
                                                <span className="user-index">
                                                    #
                                                    {String(i + 1).padStart(
                                                        2,
                                                        "0",
                                                    )}
                                                </span>
                                                <span className="user-name">
                                                    {u.name || (
                                                        <em
                                                            style={{
                                                                color: "#555",
                                                            }}
                                                        >
                                                            Unnamed
                                                        </em>
                                                    )}
                                                </span>
                                                <div className="user-actions">
                                                    <button
                                                        className="icon-btn icon-btn-select"
                                                        title={
                                                            selectedIds.has(
                                                                u.id,
                                                            )
                                                                ? "Deselect"
                                                                : "Select"
                                                        }
                                                        onClick={(e) =>
                                                            toggleSelect(
                                                                u.id,
                                                                e,
                                                            )
                                                        }
                                                    >
                                                        {selectedIds.has(u.id)
                                                            ? "◼"
                                                            : "◻"}
                                                    </button>
                                                    <button
                                                        className="icon-btn icon-btn-del"
                                                        title="Delete"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            confirmDelete(u);
                                                        }}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="user-tags">
                                                {u.run && (
                                                    <span className="tag tag-run">
                                                        {u.run}
                                                    </span>
                                                )}
                                                {u.country && (
                                                    <span className="tag tag-country">
                                                        {u.country}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Bulk footer */}
                            {users.length > 0 && (
                                <div className="list-footer">
                                    <span className="bulk-info">
                                        {selectedIds.size > 0
                                            ? `${selectedIds.size} selected`
                                            : "Click row to edit · ◻ to select"}
                                    </span>
                                    <button
                                        className="btn-select-all"
                                        onClick={selectAll}
                                    >
                                        {selectedIds.size ===
                                            visibleUsers.length &&
                                        visibleUsers.length > 0
                                            ? "Deselect all"
                                            : "Select all"}
                                    </button>
                                    {selectedIds.size > 0 && (
                                        <button
                                            className="btn-bulk-del"
                                            onClick={confirmBulkDelete}
                                        >
                                            Delete {selectedIds.size}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* FOOTER */}
                    <div className="footer">
                        <span className="footer-text">
                            localhost:3000 / users
                        </span>
                        <span className="footer-live">
                            <span
                                className={`live-dot${apiOk ? "" : " error"}`}
                            />
                            {apiOk ? "API Ready" : "API Unreachable"}
                        </span>
                    </div>
                </div>
            </div>
        </>
    );
}
