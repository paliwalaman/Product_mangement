import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Award,
  Link,
  Globe,
  Layers,
  Tag,
  Trash2,
  ChevronDown,
  ChevronRight
} from "lucide-react";

// Internal check icon
function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function BrandModal({
  isOpen,
  onClose,
  categories,
  onSave,
  addToast
}) {
  const [brandName, setBrandName] = useState("");
  const [website, setWebsite] = useState("");
  const [country, setCountry] = useState("");
  const [selectedCats, setSelectedCats] = useState([]);
  const [catsOpen, setCatsOpen] = useState(false);

  // Ensure categories panel is closed whenever modal opens
  useEffect(() => {
    if (isOpen) setCatsOpen(false);
  }, [isOpen]);
  // Dynamic model inputs: array of { id, value }
  const [modelRows, setModelRows] = useState([{ id: Date.now(), value: "" }]);

  if (!isOpen) return null;

  /* ── Category toggle ── */
  const toggleCategory = (catId) =>
    setSelectedCats((prev) =>
      prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId]
    );

  /* ── Model row helpers ── */
  const addModelRow = () =>
    setModelRows((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), value: "" }
    ]);

  const removeModelRow = (id) =>
    setModelRows((prev) => prev.filter((row) => row.id !== id));

  const updateModelRow = (id, value) =>
    setModelRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, value } : row))
    );

  /* ── Submit ── */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!brandName.trim()) {
      addToast("Brand name is required", "error");
      return;
    }
    if (selectedCats.length === 0) {
      addToast("Please select at least one category", "error");
      return;
    }

    const filledModels = modelRows.map((r) => r.value.trim()).filter(Boolean);

    onSave({
      brandName: brandName.trim(),
      website: website.trim(),
      country: country.trim(),
      categories: selectedCats,
      models: filledModels
    });

    handleClose();
  };

  const handleClose = () => {
    setBrandName("");
    setWebsite("");
    setCountry("");
    setSelectedCats([]);
    setModelRows([{ id: Date.now(), value: "" }]);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2>Create New Brand</h2>
          <button className="btn-close-drawer" onClick={handleClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Brand Name */}
            <div className="form-group">
              <label className="form-label">
                <Award size={16} /> Brand Name
              </label>
              <input
                type="text"
                placeholder="e.g. Sennheiser"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                required
              />
            </div>

            {/* Website + Location */}
            <div className="drawer-metadata-fields">
              <div className="form-group">
                <label className="form-label">
                  <Link size={16} /> Website URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <Globe size={16} /> Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Germany"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </div>
            </div>

            {/* Categories (collapsible) */}
            <div className="form-group">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                <label
                  className="form-label"
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <Layers size={16} /> Associate Categories
                </label>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setCatsOpen((v) => !v)}
                  aria-expanded={catsOpen}
                >
                  {catsOpen ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}{" "}
                  {catsOpen ? "Collapse" : "Expand"}
                </button>
              </div>

              {catsOpen && (
                <div className="cat-picker-grid">
                  {categories.map((cat) => {
                    const active = selectedCats.includes(cat.id);
                    return (
                      <div
                        key={cat.id}
                        className={`cat-picker-item ${active ? "active" : ""}`}
                        onClick={() => toggleCategory(cat.id)}
                      >
                        <div className="picker-checkbox">
                          {active && <CheckIcon />}
                        </div>
                        <span>{cat.name}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── Dynamic Model Inputs ── */}
            <div className="form-group">
              <label className="form-label">
                <Tag size={16} /> Models
              </label>

              <div className="modal-model-list">
                {modelRows.map((row, idx) => (
                  <div key={row.id} className="modal-model-row">
                    <span className="modal-model-num">{idx + 1}</span>
                    <input
                      type="text"
                      placeholder={`Model name #${idx + 1}`}
                      value={row.value}
                      onChange={(e) => updateModelRow(row.id, e.target.value)}
                    />
                    {modelRows.length > 1 && (
                      <button
                        type="button"
                        className="btn-remove-model-row"
                        onClick={() => removeModelRow(row.id)}
                        title="Remove this model"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Add model button */}
              <button
                type="button"
                className="btn-add-model-row"
                onClick={addModelRow}
              >
                <Plus size={15} /> Add Another Model
              </button>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Brand
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
