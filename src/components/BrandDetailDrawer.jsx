import React, { useState, useEffect } from "react";
import {
  X,
  Award,
  Layers,
  Tag,
  Trash2,
  Plus,
  AlertCircle,
  Save
} from "lucide-react";

export default function BrandDetailDrawer({
  isOpen,
  brand,
  categories,
  onClose,
  onUpdateBrand,
  onDeleteBrand,
  addToast
}) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [country, setCountry] = useState("");
  const [selectedCats, setSelectedCats] = useState([]);
  const [models, setModels] = useState([]);

  // Inline add model fields
  const [newModelName, setNewModelName] = useState("");
  const [newModelCatId, setNewModelCatId] = useState("");

  useEffect(() => {
    if (brand) {
      setName(brand.name);
      setWebsite(brand.website || "");
      setCountry(brand.country || "");
      setSelectedCats(brand.categories || []);
      setModels(brand.models || []);

      // Default new model category select to first category
      if (brand.categories && brand.categories.length > 0) {
        setNewModelCatId(brand.categories[0]);
      } else {
        setNewModelCatId("");
      }
    }
  }, [brand]);

  // Adjust model cat select if categories list changes
  useEffect(() => {
    if (
      selectedCats.length > 0 &&
      !selectedCats.includes(Number(newModelCatId))
    ) {
      setNewModelCatId(selectedCats[0]);
    }
  }, [selectedCats, newModelCatId]);

  if (!isOpen || !brand) return null;

  const toggleCategory = (catId) => {
    if (selectedCats.includes(catId)) {
      // If we remove a category, check if models exist in it
      const hasModels = models.some((m) => m.categoryId === catId);
      if (hasModels) {
        if (
          !window.confirm(
            "Removing this category will delete all models associated with it under this brand. Continue?"
          )
        ) {
          return;
        }
        // Remove models in this category
        setModels(models.filter((m) => m.categoryId !== catId));
      }
      setSelectedCats(selectedCats.filter((id) => id !== catId));
    } else {
      setSelectedCats([...selectedCats, catId]);
    }
  };

  const handleAddModel = () => {
    const trimmed = newModelName.trim();
    if (!trimmed) {
      addToast("Model name cannot be empty", "error");
      return;
    }
    if (!newModelCatId) {
      addToast("Please select a category for the model", "error");
      return;
    }

    // Check if model already exists under this brand-category
    const exists = models.some(
      (m) =>
        m.name.toLowerCase() === trimmed.toLowerCase() &&
        m.categoryId === Number(newModelCatId)
    );
    if (exists) {
      addToast("Model already exists under this category", "error");
      return;
    }

    const newModel = {
      id: Date.now() + Math.random(),
      name: trimmed,
      categoryId: Number(newModelCatId)
    };

    setModels([...models, newModel]);
    setNewModelName("");
    addToast(`Added model "${trimmed}" to list (unsaved)`, "success");
  };

  const handleDeleteModel = (modelId) => {
    setModels(models.filter((m) => m.id !== modelId));
    addToast("Removed model (unsaved)", "success");
  };

  const handleUpdateModelName = (modelId, newName) => {
    setModels(
      models.map((m) => (m.id === modelId ? { ...m, name: newName } : m))
    );
  };

  const handleSaveChanges = () => {
    if (!name.trim()) {
      addToast("Brand name is required", "error");
      return;
    }
    if (selectedCats.length === 0) {
      addToast("Please select at least one category", "error");
      return;
    }

    onUpdateBrand(brand.id, {
      name: name.trim(),
      website: website.trim(),
      country: country.trim(),
      categories: selectedCats,
      models: models
    });

    onClose();
  };

  const handleDeleteBrandClick = () => {
    if (
      window.confirm(
        `Are you sure you want to delete brand "${brand.name}"? This action cannot be undone.`
      )
    ) {
      onDeleteBrand(brand.id);
      onClose();
    }
  };

  // Group models by category for display
  const activeCategoriesObj = categories.filter((c) =>
    selectedCats.includes(c.id)
  );

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title">
            <h2>Brand Profile</h2>
            <p>Modify details, category mapping, and models</p>
          </div>
          <button className="btn-close-drawer" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="drawer-content">
          {/* Section 1: Basic Information */}
          <div>
            <span className="drawer-section-title">
              <Award size={14} /> Brand Details
            </span>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "14px" }}
            >
              <div>
                <label className="form-label" style={{ fontSize: "0.8rem" }}>
                  Brand Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="drawer-metadata-fields">
                <div>
                  <label className="form-label" style={{ fontSize: "0.8rem" }}>
                    Website URL
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: "0.8rem" }}>
                    Location
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Japan"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Categories mapping */}
          <div>
            <span className="drawer-section-title">
              <Layers size={14} /> Category Associations
            </span>
            <div className="cat-picker-grid">
              {categories.map((cat) => {
                const isActive = selectedCats.includes(cat.id);
                return (
                  <div
                    key={cat.id}
                    className={`cat-picker-item ${isActive ? "active" : ""}`}
                    onClick={() => toggleCategory(cat.id)}
                  >
                    <div className="picker-checkbox">
                      {isActive && (
                        <Check
                          size={10}
                          strokeWidth={3}
                          style={{ color: "#ffffff" }}
                        />
                      )}
                    </div>
                    <span>{cat.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Models management */}
          <div>
            <span className="drawer-section-title">
              <Tag size={14} /> Model Registry
            </span>

            {/* Inline add model form */}
            {selectedCats.length > 0 ? (
              <div
                className="add-model-inline"
                style={{ marginBottom: "16px" }}
              >
                <input
                  type="text"
                  placeholder="New model name..."
                  value={newModelName}
                  onChange={(e) => setNewModelName(e.target.value)}
                  style={{ flex: 1, height: "36px", fontSize: "0.85rem" }}
                  onKeyDown={(e) => e.key === "Enter" && handleAddModel()}
                />

                <select
                  value={newModelCatId}
                  onChange={(e) => setNewModelCatId(e.target.value)}
                  style={{
                    width: "130px",
                    height: "36px",
                    fontSize: "0.85rem",
                    padding: "6px"
                  }}
                >
                  {activeCategoriesObj.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAddModel}
                  style={{ padding: "0 12px", height: "36px" }}
                >
                  <Plus size={14} /> Add
                </button>
              </div>
            ) : (
              <div
                style={{
                  fontSize: "0.85rem",
                  color: "var(--text-muted)",
                  marginBottom: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                <AlertCircle size={14} /> Select a category first to add models.
              </div>
            )}

            {/* List of models, grouped by category */}
            <div className="drawer-models-list">
              {activeCategoriesObj.map((cat) => {
                const catModels = models.filter((m) => m.categoryId === cat.id);
                return (
                  <div
                    key={cat.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      marginBottom: "8px"
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: "var(--text-secondary)",
                        paddingLeft: "4px",
                        textTransform: "uppercase"
                      }}
                    >
                      {cat.name} ({catModels.length})
                    </div>
                    {catModels.length === 0 ? (
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-muted)",
                          paddingLeft: "14px",
                          fontStyle: "italic"
                        }}
                      >
                        No models added
                      </div>
                    ) : (
                      catModels.map((model) => (
                        <div key={model.id} className="drawer-model-row">
                          <input
                            type="text"
                            value={model.name}
                            onChange={(e) =>
                              handleUpdateModelName(model.id, e.target.value)
                            }
                          />
                          <button
                            className="btn-remove-row"
                            onClick={() => handleDeleteModel(model.id)}
                            title="Delete Model"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="btn btn-danger btn-card-action"
            onClick={handleDeleteBrandClick}
          >
            Delete Brand
          </button>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSaveChanges}
            >
              <Save size={16} /> Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Check icon helper
function Check({ size = 10, strokeWidth = 2, style = {} }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  );
}
