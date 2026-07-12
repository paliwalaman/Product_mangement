import React, { useState, useRef, useEffect } from "react";
import { Plus, Tag, Layers, Award, Globe, Link, X, Check } from "lucide-react";

export default function ProductForm({ categories, onAddProduct, addToast }) {
  const [brandName, setBrandName] = useState("");
  const [website, setWebsite] = useState("");
  const [country, setCountry] = useState("");
  const [selectedCats, setSelectedCats] = useState([]);
  const [catSearch, setCatSearch] = useState("");
  const [showCatDropdown, setShowCatDropdown] = useState(false);
  const [modelInput, setModelInput] = useState("");
  const [models, setModels] = useState([]);

  const catDropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        catDropdownRef.current &&
        !catDropdownRef.current.contains(event.target)
      ) {
        setShowCatDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleCategory = (catId) => {
    if (selectedCats.includes(catId)) {
      setSelectedCats(selectedCats.filter((id) => id !== catId));
    } else {
      setSelectedCats([...selectedCats, catId]);
    }
  };

  // Handle Model Tag Input Keydown
  const handleModelKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = modelInput.trim();
      if (val) {
        if (models.includes(val)) {
          addToast("Model already added to the list", "error");
        } else {
          setModels([...models, val]);
          setModelInput("");
        }
      }
    } else if (e.key === "Backspace" && !modelInput && models.length > 0) {
      setModels(models.slice(0, -1));
    }
  };

  const removeModelTag = (modelToRemove) => {
    setModels(models.filter((m) => m !== modelToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!brandName.trim()) {
      addToast("Brand Name is required", "error");
      return;
    }

    if (selectedCats.length === 0) {
      addToast("Please select at least one category", "error");
      return;
    }

    if (models.length === 0) {
      addToast("Please add at least one model", "error");
      return;
    }

    // Call callback to add product
    const success = onAddProduct({
      brandName: brandName.trim(),
      website: website.trim() || "",
      country: country.trim() || "",
      categories: selectedCats,
      models: models
    });

    if (success) {
      // Clear form on success
      handleReset();
    }
  };

  const handleReset = () => {
    setBrandName("");
    setWebsite("");
    setCountry("");
    setSelectedCats([]);
    setModels([]);
    setModelInput("");
    setCatSearch("");
    setShowCatDropdown(false);
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(catSearch.toLowerCase())
  );

  return (
    <div className="glass-panel product-form-container">
      <div className="card-header">
        <Plus size={20} />
        <h2>Add New Product</h2>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Brand Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="brand-name-input">
            <Award size={16} /> Brand Name
          </label>
          <input
            id="brand-name-input"
            type="text"
            placeholder="e.g. Sennheiser, Sony"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            required
          />
        </div>

        {/* Website URL */}
        <div className="form-group">
          <label className="form-label" htmlFor="website-url-input">
            <Link size={16} /> Website URL
          </label>
          <input
            id="website-url-input"
            type="url"
            placeholder="e.g. https://www.sony.com"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {/* Location */}
        <div className="form-group">
          <label className="form-label" htmlFor="location-country-input">
            <Globe size={16} /> Location
          </label>
          <input
            id="location-country-input"
            type="text"
            placeholder="e.g. Japan, Germany"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
        </div>

        {/* Categories (Custom Searchable Combobox) */}
        <div className="form-group">
          <label className="form-label">
            <Layers size={16} /> Select Categories
          </label>
          <div className="multi-select-container" ref={catDropdownRef}>
            <div
              className="multi-select-trigger"
              onClick={() => setShowCatDropdown(!showCatDropdown)}
            >
              {selectedCats.length === 0 ? (
                <span className="trigger-placeholder">
                  Select categories...
                </span>
              ) : (
                selectedCats.map((catId) => {
                  const cat = categories.find((c) => c.id === catId);
                  return (
                    <span key={catId} className="selected-badge">
                      {cat?.name}
                      <span
                        className="badge-remove"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCategory(catId);
                        }}
                      >
                        <X size={12} />
                      </span>
                    </span>
                  );
                })
              )}
            </div>

            {showCatDropdown && (
              <div className="multi-select-dropdown">
                <div className="dropdown-search-box">
                  <input
                    type="text"
                    placeholder="Search categories..."
                    value={catSearch}
                    onChange={(e) => setCatSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    autoFocus
                  />
                </div>
                <div className="dropdown-options">
                  {filteredCategories.length === 0 ? (
                    <div
                      style={{
                        padding: "12px",
                        color: "var(--text-muted)",
                        fontSize: "0.85rem",
                        textAlign: "center"
                      }}
                    >
                      No categories found
                    </div>
                  ) : (
                    filteredCategories.map((cat) => {
                      const isSelected = selectedCats.includes(cat.id);
                      return (
                        <div
                          key={cat.id}
                          className={`dropdown-option ${isSelected ? "selected" : ""}`}
                          onClick={() => toggleCategory(cat.id)}
                        >
                          <div className="option-checkbox">
                            {isSelected && <Check size={10} strokeWidth={3} />}
                          </div>
                          <span>{cat.name}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Models Tag Builder */}
        <div className="form-group">
          <label className="form-label">
            <Tag size={16} /> Models
          </label>
          <div className="model-tags-container">
            {models.map((m) => (
              <span key={m} className="model-tag">
                {m}
                <span
                  className="model-tag-remove"
                  onClick={() => removeModelTag(m)}
                >
                  <X size={12} />
                </span>
              </span>
            ))}
            <input
              type="text"
              className="model-tag-input"
              placeholder={
                models.length === 0
                  ? "Type model & press Enter"
                  : "Add another..."
              }
              value={modelInput}
              onChange={(e) => setModelInput(e.target.value)}
              onKeyDown={handleModelKeyDown}
            />
          </div>
          <p className="model-helper-text">
            Separate multiple models by pressing Enter or comma (,).
          </p>
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Save Product
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
          >
            Clear Form
          </button>
        </div>
      </form>
    </div>
  );
}
