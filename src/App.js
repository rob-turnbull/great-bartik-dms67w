import { useState, useEffect, useRef } from "react";

const CATEGORIES = [
  "Image Generation",
  "LLM / Chat",
  "Writing",
  "Roleplay",
  "Productivity",
  "Other",
];

const SAMPLE_PROMPTS = [
  {
    id: "sample-1",
    title: "Cinematic Fog Portrait",
    text: "Portrait of a weathered lighthouse keeper, shot on Hasselblad 500C, golden hour, thick coastal fog rolling in, dramatic rim lighting, 85mm f/1.4, film grain, muted teal and amber palette, photorealistic --ar 2:3 --style raw --v 6",
    category: "Image Generation",
    tags: ["portrait", "cinematic", "midjourney"],
    image: null,
    createdAt: Date.now() - 86400000,
  },
  {
    id: "sample-2",
    title: "Devil's Advocate Thinker",
    text: "For every idea I share, argue the strongest possible case AGAINST it. Don't soften the critique. Be rigorous, specific, and cite real failure modes. After the critique, give me one question I should be able to answer before proceeding.",
    category: "LLM / Chat",
    tags: ["productivity", "critical thinking"],
    image: null,
    createdAt: Date.now() - 172800000,
  },
];

const ClipboardIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);
const PlusIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const SearchIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const TrashIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
  </svg>
);
const ImageIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);
const XIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const EditIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const categoryColors = {
  "Image Generation": "#f0a500",
  "LLM / Chat": "#4f9cf9",
  Writing: "#a78bfa",
  Roleplay: "#f472b6",
  Productivity: "#34d399",
  Other: "#9ca3af",
};

export default function PromptVault() {
  const [prompts, setPrompts] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeTags, setActiveTags] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [copied, setCopied] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: "",
    text: "",
    category: "Image Generation",
    tags: "",
    image: null,
  });
  const fileRef = useRef();

  useEffect(() => {
    loadPrompts();
  }, []);

  function loadPrompts() {
    setLoading(true);
    try {
      const stored = localStorage.getItem("promptvault-prompts");
      if (stored) {
        setPrompts(JSON.parse(stored));
      } else {
        setPrompts(SAMPLE_PROMPTS);
        localStorage.setItem(
          "promptvault-prompts",
          JSON.stringify(SAMPLE_PROMPTS)
        );
      }
    } catch {
      setPrompts(SAMPLE_PROMPTS);
    }
    setLoading(false);
  }

  function savePrompts(updated) {
    setPrompts(updated);
    try {
      localStorage.setItem("promptvault-prompts", JSON.stringify(updated));
    } catch (e) {
      console.error("Storage error", e);
    }
  }

  function openAdd() {
    setForm({
      title: "",
      text: "",
      category: "Image Generation",
      tags: "",
      image: null,
    });
    setEditingPrompt(null);
    setShowModal(true);
  }

  function openEdit(p) {
    setForm({
      title: p.title,
      text: p.text,
      category: p.category,
      tags: p.tags.join(", "),
      image: p.image,
    });
    setEditingPrompt(p.id);
    setShowModal(true);
  }

  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm((f) => ({ ...f, image: ev.target.result }));
    reader.readAsDataURL(file);
  }

  function handleSubmit() {
    if (!form.title.trim() || !form.text.trim()) return;
    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (editingPrompt) {
      const updated = prompts.map((p) =>
        p.id === editingPrompt
          ? {
              ...p,
              title: form.title,
              text: form.text,
              category: form.category,
              tags,
              image: form.image,
            }
          : p
      );
      savePrompts(updated);
    } else {
      const newPrompt = {
        id: `p-${Date.now()}`,
        title: form.title,
        text: form.text,
        category: form.category,
        tags,
        image: form.image,
        createdAt: Date.now(),
      };
      savePrompts([newPrompt, ...prompts]);
    }
    setShowModal(false);
  }

  function deletePrompt(id) {
    savePrompts(prompts.filter((p) => p.id !== id));
    if (expandedId === id) setExpandedId(null);
  }

  function copyPrompt(text, id) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  function toggleTag(tag) {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  const allTags = [...new Set(prompts.flatMap((p) => p.tags))];

  const filtered = prompts.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.text.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchTags =
      activeTags.length === 0 || activeTags.every((t) => p.tags.includes(t));
    return matchSearch && matchCat && matchTags;
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0d0d0f",
        color: "#e8e6e3",
        fontFamily: "'Georgia', serif",
        padding: "0",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0d0d0f; } ::-webkit-scrollbar-thumb { background: #2a2a2e; border-radius: 3px; }
        .prompt-card { background: #141416; border: 1px solid #222226; border-radius: 12px; transition: border-color 0.2s, transform 0.2s; cursor: pointer; overflow: hidden; }
        .prompt-card:hover { border-color: #383840; transform: translateY(-2px); }
        .tag-chip { background: #1e1e22; border: 1px solid #2e2e34; border-radius: 20px; padding: 3px 10px; font-size: 11px; color: #888; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; white-space: nowrap; }
        .tag-chip:hover { border-color: #555; color: #ccc; }
        .tag-chip.active { background: #1e2535; border-color: #4f9cf9; color: #4f9cf9; }
        .cat-btn { background: transparent; border: 1px solid #2a2a2e; border-radius: 8px; padding: 6px 14px; color: #777; cursor: pointer; transition: all 0.15s; font-size: 12px; font-family: 'DM Sans', sans-serif; white-space: nowrap; }
        .cat-btn:hover { border-color: #444; color: #ccc; }
        .cat-btn.active { background: #1e1e22; border-color: #555; color: #e8e6e3; }
        .icon-btn { background: transparent; border: none; color: #555; cursor: pointer; padding: 6px; border-radius: 6px; transition: all 0.15s; display: flex; align-items: center; justify-content: center; }
        .icon-btn:hover { background: #1e1e22; color: #ccc; }
        .add-btn { background: #f0a500; border: none; color: #0d0d0f; border-radius: 10px; padding: 10px 20px; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 7px; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
        .add-btn:hover { background: #ffc133; transform: translateY(-1px); }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.75); backdrop-filter: blur(4px); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal { background: #141416; border: 1px solid #2a2a2e; border-radius: 16px; padding: 32px; width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; }
        .input-field { background: #0d0d0f; border: 1px solid #2a2a2e; border-radius: 8px; padding: 10px 14px; color: #e8e6e3; width: 100%; font-size: 14px; font-family: 'DM Sans', sans-serif; transition: border-color 0.15s; outline: none; }
        .input-field:focus { border-color: #4f9cf9; }
        .input-field::placeholder { color: #444; }
        textarea.input-field { resize: vertical; min-height: 120px; line-height: 1.6; }
        select.input-field { cursor: pointer; }
        .submit-btn { background: #f0a500; border: none; color: #0d0d0f; border-radius: 8px; padding: 11px 24px; font-size: 14px; font-weight: 600; cursor: pointer; width: 100%; font-family: 'DM Sans', sans-serif; transition: background 0.15s; }
        .submit-btn:hover { background: #ffc133; }
        .copy-btn { background: #1e1e22; border: 1px solid #2a2a2e; border-radius: 7px; padding: 6px 12px; color: #888; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 5px; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
        .copy-btn:hover { border-color: #555; color: #ccc; }
        .copy-btn.copied { border-color: #34d399; color: #34d399; }
        .img-upload { border: 1.5px dashed #2a2a2e; border-radius: 8px; padding: 16px; text-align: center; cursor: pointer; color: #555; font-size: 13px; transition: border-color 0.15s; font-family: 'DM Sans', sans-serif; }
        .img-upload:hover { border-color: #444; color: #888; }
        .search-wrap { position: relative; }
        .search-wrap svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #444; }
        .search-input { background: #141416; border: 1px solid #222226; border-radius: 10px; padding: 10px 14px 10px 36px; color: #e8e6e3; font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none; width: 100%; transition: border-color 0.15s; }
        .search-input:focus { border-color: #383840; }
        .search-input::placeholder { color: #444; }
        .label { font-size: 11px; color: #555; letter-spacing: 0.08em; text-transform: uppercase; font-family: 'DM Sans', sans-serif; margin-bottom: 8px; }
        .empty { text-align: center; padding: 80px 20px; color: #444; font-family: 'DM Sans', sans-serif; }
      `}</style>

      {/* Header */}
      <div
        style={{
          borderBottom: "1px solid #1a1a1e",
          padding: "24px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          background: "#0d0d0f",
          zIndex: 10,
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "26px",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#f0f0ee",
            }}
          >
            Prompt<span style={{ color: "#f0a500" }}>Vault</span>
          </h1>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "12px",
              color: "#444",
              marginTop: "2px",
            }}
          >
            {prompts.length} prompts stored
          </p>
        </div>
        <button className="add-btn" onClick={openAdd}>
          <PlusIcon /> Add Prompt
        </button>
      </div>

      <div
        style={{ padding: "28px 32px", maxWidth: "1100px", margin: "0 auto" }}
      >
        {/* Search */}
        <div className="search-wrap" style={{ marginBottom: "20px" }}>
          <SearchIcon />
          <input
            className="search-input"
            placeholder="Search prompts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category filter */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            marginBottom: "16px",
          }}
        >
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              className={`cat-btn ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Tag filter */}
        {allTags.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: "6px",
              flexWrap: "wrap",
              marginBottom: "28px",
            }}
          >
            {allTags.map((tag) => (
              <span
                key={tag}
                className={`tag-chip ${
                  activeTags.includes(tag) ? "active" : ""
                }`}
                onClick={() => toggleTag(tag)}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="empty">Loading your vault...</div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <p style={{ fontSize: "32px", marginBottom: "12px" }}>🔍</p>
            <p>No prompts found</p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "16px",
            }}
          >
            {filtered.map((p) => {
              const isExpanded = expandedId === p.id;
              const catColor = categoryColors[p.category] || "#9ca3af";
              return (
                <div
                  key={p.id}
                  className="prompt-card"
                  onClick={() => setExpandedId(isExpanded ? null : p.id)}
                >
                  {/* Image */}
                  {p.image && (
                    <div
                      style={{
                        height: "180px",
                        overflow: "hidden",
                        borderBottom: "1px solid #222226",
                      }}
                    >
                      <img
                        src={p.image}
                        alt=""
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                  )}
                  <div style={{ padding: "18px" }}>
                    {/* Category badge */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "10px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "10px",
                          fontFamily: "'DM Sans', sans-serif",
                          color: catColor,
                          background: `${catColor}18`,
                          border: `1px solid ${catColor}30`,
                          borderRadius: "20px",
                          padding: "2px 9px",
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                        }}
                      >
                        {p.category}
                      </span>
                      <div
                        style={{ display: "flex", gap: "4px" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          className="icon-btn"
                          onClick={() => openEdit(p)}
                          title="Edit"
                        >
                          <EditIcon />
                        </button>
                        <button
                          className="icon-btn"
                          onClick={() => deletePrompt(p.id)}
                          title="Delete"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <h3
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: "17px",
                        fontWeight: 700,
                        marginBottom: "10px",
                        lineHeight: 1.3,
                        color: "#f0f0ee",
                      }}
                    >
                      {p.title}
                    </h3>

                    {/* Prompt text */}
                    <p
                      style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: "13px",
                        color: "#777",
                        lineHeight: 1.6,
                        marginBottom: "14px",
                        display: "-webkit-box",
                        WebkitLineClamp: isExpanded ? "unset" : 3,
                        WebkitBoxOrient: "vertical",
                        overflow: isExpanded ? "visible" : "hidden",
                      }}
                    >
                      {p.text}
                    </p>

                    {/* Tags + copy */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "8px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          gap: "5px",
                          flexWrap: "wrap",
                        }}
                      >
                        {p.tags.map((t) => (
                          <span
                            key={t}
                            className="tag-chip"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTag(t);
                            }}
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                      <button
                        className={`copy-btn ${
                          copied === p.id ? "copied" : ""
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          copyPrompt(p.text, p.id);
                        }}
                      >
                        <ClipboardIcon /> {copied === p.id ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "28px",
              }}
            >
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "22px",
                }}
              >
                {editingPrompt ? "Edit Prompt" : "New Prompt"}
              </h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}>
                <XIcon />
              </button>
            </div>

            <div
              style={{ display: "flex", flexDirection: "column", gap: "18px" }}
            >
              <div>
                <div className="label">Title</div>
                <input
                  className="input-field"
                  placeholder="Give it a memorable name..."
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
              </div>

              <div>
                <div className="label">Prompt</div>
                <textarea
                  className="input-field"
                  placeholder="Paste your prompt here..."
                  value={form.text}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, text: e.target.value }))
                  }
                />
              </div>

              <div>
                <div className="label">Category</div>
                <select
                  className="input-field"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                >
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="label">Tags (comma separated)</div>
                <input
                  className="input-field"
                  placeholder="portrait, cinematic, midjourney..."
                  value={form.tags}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, tags: e.target.value }))
                  }
                />
              </div>

              <div>
                <div className="label">Image (optional)</div>
                {form.image ? (
                  <div style={{ position: "relative" }}>
                    <img
                      src={form.image}
                      alt=""
                      style={{
                        width: "100%",
                        height: "160px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                    <button
                      className="icon-btn"
                      style={{
                        position: "absolute",
                        top: "8px",
                        right: "8px",
                        background: "rgba(0,0,0,0.7)",
                      }}
                      onClick={() => setForm((f) => ({ ...f, image: null }))}
                    >
                      <XIcon />
                    </button>
                  </div>
                ) : (
                  <div
                    className="img-upload"
                    onClick={() => fileRef.current.click()}
                  >
                    <ImageIcon style={{ marginBottom: "6px" }} />
                    <p>Click to attach an image</p>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleImageUpload}
                    />
                  </div>
                )}
              </div>

              <button className="submit-btn" onClick={handleSubmit}>
                {editingPrompt ? "Save Changes" : "Add to Vault"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
