import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  Plus,
  ChevronDown,
  ChevronUp,
  MapPin,
  Globe,
  ExternalLink,
  Edit2,
  Trash2,
  Check,
  X,
  Save,
  Tag,
  Award,
  AlertCircle,
  ArrowUpDown,
  ChevronsUpDown,
  ChevronsDownUp,
  Package
} from "lucide-react";

function highlightText(text, query) {
  if (!query || !text) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="search-highlight">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function InlineModelName({ name, onSave, onDelete, searchTerm }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(name);

  useEffect(() => {
    if (!editing) setVal(name);
  }, [name, editing]);

  const commit = () => {
    if (val.trim()) {
      onSave(val.trim());
      setEditing(false);
    }
  };
  const cancel = () => {
    setVal(name);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="acc-model-edit-row">
        <input
          className="acc-model-input"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") cancel();
          }}
          autoFocus
        />
        <button className="btn-inline-save" onClick={commit} title="Save">
          <Check size={11} />
        </button>
        <button className="btn-inline-cancel" onClick={cancel} title="Cancel">
          <X size={11} />
        </button>
      </div>
    );
  }

  return (
    <div className="acc-model-name-row">
      <span className="acc-model-name">
        {searchTerm ? highlightText(name, searchTerm) : name}
      </span>
      <div className="acc-model-actions">
        <button
          className="btn-icon btn-icon-edit"
          onClick={() => setEditing(true)}
          title="Rename"
        >
          <Edit2 size={13} />
        </button>
        <button
          className="btn-icon btn-icon-delete"
          onClick={onDelete}
          title="Delete"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function BrandAccordionPanel({
  brand,
  categories,
  onUpdateBrand,
  onDeleteBrand,
  addToast,
  searchTerm
}) {
  const [name, setName] = useState(brand.name);
  const [website, setWebsite] = useState(brand.website || "");
  const [country, setCountry] = useState(brand.country || "");
  const [selectedCats, setSelectedCats] = useState(brand.categories || []);
  const [models, setModels] = useState(brand.models || []);
  const [newModelInputs, setNewModelInputs] = useState({});
  const [expandedCats, setExpandedCats] = useState(() =>
    (brand.categories || []).reduce((acc, catId) => ({ ...acc, [catId]: false }), {})
  );

  useEffect(() => {
    setName(brand.name);
    setWebsite(brand.website || "");
    setCountry(brand.country || "");
    setSelectedCats(brand.categories || []);
    setModels(brand.models || []);
    setExpandedCats(
      (brand.categories || []).reduce((acc, catId) => ({ ...acc, [catId]: false }), {})
    );
  }, [brand]);

  const brandCats = categories.filter((c) => selectedCats.includes(c.id));

  const isDirty =
    name !== brand.name ||
    website !== (brand.website || "") ||
    country !== (brand.country || "") ||
    JSON.stringify(selectedCats.sort()) !==
      JSON.stringify([...(brand.categories || [])].sort()) ||
    JSON.stringify(models) !== JSON.stringify(brand.models || []);

  const renameModel = (modelId, newName) => {
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, name: newName } : m))
    );
  };

  const deleteModel = (modelId) => {
    setModels((prev) => prev.filter((m) => m.id !== modelId));
  };

  const addModel = (catId) => {
    const val = (newModelInputs[catId] || "").trim();
    if (!val) {
      addToast("Model name cannot be empty", "error");
      return;
    }
    const exists = models.some(
      (m) =>
        m.categoryId === catId && m.name.toLowerCase() === val.toLowerCase()
    );
    if (exists) {
      addToast("Model already exists in this category", "error");
      return;
    }
    setModels((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), name: val, categoryId: catId }
    ]);
    setNewModelInputs((prev) => ({ ...prev, [catId]: "" }));
    addToast(`Added "${val}" — save to persist`, "success");
  };

  const handleSave = () => {
    if (!name.trim()) {
      addToast("Brand name is required", "error");
      return;
    }
    if (selectedCats.length === 0) {
      addToast("Select at least one category", "error");
      return;
    }
    onUpdateBrand(brand.id, {
      name: name.trim(),
      website: website.trim(),
      country: country.trim(),
      categories: selectedCats,
      models
    });
  };

  const handleDelete = () => {
    if (window.confirm(`Delete brand "${brand.name}"? This cannot be undone.`)) {
      onDeleteBrand(brand.id);
    }
  };

  const expandAllCats = () => {
    setExpandedCats(
      brandCats.reduce((acc, cat) => ({ ...acc, [cat.id]: true }), {})
    );
  };

  const collapseAllCats = () => {
    setExpandedCats(
      brandCats.reduce((acc, cat) => ({ ...acc, [cat.id]: false }), {})
    );
  };

  return (
    <div className="acc-expanded-panel" onClick={(e) => e.stopPropagation()}>
      {isDirty && (
        <div className="acc-unsaved-banner">
          <AlertCircle size={14} />
          You have unsaved changes
        </div>
      )}

      <div className="acc-meta-section">
        <span className="drawer-section-title">
          <Award size={13} /> Brand Details
        </span>
        <div className="acc-meta-grid">
          <div className="form-group">
            <label className="form-label acc-form-label">Brand Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter brand name"
            />
          </div>
          <div className="form-group">
            <label className="form-label acc-form-label">Website</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="form-group">
            <label className="form-label acc-form-label">Location</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g. Japan"
            />
          </div>
        </div>
      </div>

      <div className="acc-models-section">
        <div className="acc-models-section-header">
          <span className="drawer-section-title" style={{ marginBottom: 0 }}>
            <Tag size={13} /> Models by Category
          </span>
          {brandCats.length > 0 && (
            <div className="acc-cat-bulk-actions">
              <button type="button" className="btn-text-sm" onClick={expandAllCats}>
                <ChevronsUpDown size={13} /> Expand all
              </button>
              <button type="button" className="btn-text-sm" onClick={collapseAllCats}>
                <ChevronsDownUp size={13} /> Collapse all
              </button>
            </div>
          )}
        </div>

        {brandCats.length === 0 ? (
          <div className="acc-empty-categories">
            <AlertCircle size={14} />
            Select categories above to manage models.
          </div>
        ) : (
          <div className="acc-cat-table-wrapper">
            <table className="acc-cat-table">
              <thead>
                <tr>
                  <th style={{ width: "28%" }}>Category</th>
                  <th>Model</th>
                </tr>
              </thead>
              <tbody>
                {brandCats.map((cat) => {
                  const catModels = models.filter((m) => m.categoryId === cat.id);
                  const isExpanded = expandedCats[cat.id] === true;

                  return (
                    <React.Fragment key={cat.id}>
                      <tr className="acc-cat-header-row">
                        <td colSpan={2}>
                          <button
                            type="button"
                            className="acc-cat-toggle"
                            onClick={() =>
                              setExpandedCats((prev) => ({
                                ...prev,
                                [cat.id]: !prev[cat.id]
                              }))
                            }
                            aria-expanded={isExpanded}
                          >
                            {isExpanded ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                            <strong>{cat.name}</strong>
                            <span className="acc-cat-toggle-count">
                              {catModels.length} model
                              {catModels.length !== 1 ? "s" : ""}
                            </span>
                          </button>
                        </td>
                      </tr>

                      {isExpanded &&
                        catModels.map((model) => (
                          <tr key={model.id} className="acc-model-row">
                            <td colSpan={2}>
                              <InlineModelName
                                name={model.name}
                                searchTerm={searchTerm}
                                onSave={(newName) =>
                                  renameModel(model.id, newName)
                                }
                                onDelete={() => deleteModel(model.id)}
                              />
                            </td>
                          </tr>
                        ))}

                      {isExpanded && catModels.length === 0 && (
                        <tr className="acc-model-row acc-empty-model-row">
                          <td colSpan={2} className="acc-no-models">
                            No models yet
                          </td>
                        </tr>
                      )}

                      {isExpanded && (
                        <tr className="acc-add-model-tr">
                          <td colSpan={2}>
                            <div className="acc-add-model-row">
                              <input
                                className="acc-add-input"
                                type="text"
                                placeholder={`Add model to ${cat.name}...`}
                                value={newModelInputs[cat.id] || ""}
                                onChange={(e) =>
                                  setNewModelInputs((prev) => ({
                                    ...prev,
                                    [cat.id]: e.target.value
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") addModel(cat.id);
                                }}
                              />
                              <button
                                type="button"
                                className="btn btn-primary acc-add-model-btn"
                                onClick={() => addModel(cat.id)}
                              >
                                <Plus size={14} /> Add
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="acc-panel-footer">
        <button
          type="button"
          className="btn btn-danger btn-card-action"
          onClick={handleDelete}
        >
          <Trash2 size={14} /> Delete Brand
        </button>
        <button
          type="button"
          className={`btn btn-primary btn-card-action ${isDirty ? "btn-pulse" : ""}`}
          onClick={handleSave}
          disabled={!isDirty}
        >
          <Save size={14} /> {isDirty ? "Save Changes" : "Saved"}
        </button>
      </div>
    </div>
  );
}

function BrandRow({
  index,
  brand,
  categories,
  onUpdateBrand,
  onDeleteBrand,
  addToast,
  searchTerm,
  isOpen,
  onToggle
}) {
  const brandCats = categories.filter((c) => brand.categories.includes(c.id));

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggle();
    }
  };

  return (
    <div
      className={`acc-brand-row ${isOpen ? "expanded" : ""}`}
      id={`brand-row-${brand.id}`}
    >
      <div
        className="acc-row-header"
        onClick={onToggle}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
      >
        <div className="acc-row-index">{index}</div>

        <div className="acc-row-brand">
          <span className="acc-brand-name">
            {searchTerm ? highlightText(brand.name, searchTerm) : brand.name}
          </span>
          {brand.country && (
            <span className="acc-brand-location">
              <MapPin size={11} />
              {searchTerm
                ? highlightText(brand.country, searchTerm)
                : brand.country}
            </span>
          )}
        </div>

        <div className="acc-row-cats">
          {brandCats.length === 0 ? (
            <span className="acc-no-cats">No categories</span>
          ) : (
            <>
              {brandCats.slice(0, 3).map((c) => (
                <span key={c.id} className="cat-badge">
                  {searchTerm ? highlightText(c.name, searchTerm) : c.name}
                </span>
              ))}
              {brandCats.length > 3 && (
                <span className="cat-badge cat-badge-more">
                  +{brandCats.length - 3}
                </span>
              )}
            </>
          )}
        </div>

        <div className="acc-row-website">
          {brand.website ? (
            <a
              href={
                brand.website.startsWith("http")
                  ? brand.website
                  : `https://${brand.website}`
              }
              className="website-link"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              <Globe size={13} />
              {brand.website
                .replace(/(^\w+:|^)\/\//, "")
                .replace("www.", "")
                .split("/")[0]}
              <ExternalLink size={11} />
            </a>
          ) : (
            <span className="acc-muted-dash">—</span>
          )}
        </div>

        <div className="acc-row-models-count">
          <span className="models-count-badge">
            <Package size={12} />
            {brand.models.length}
          </span>
        </div>

        <div className="acc-row-chevron">
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {isOpen && (
        <BrandAccordionPanel
          brand={brand}
          categories={categories}
          onUpdateBrand={onUpdateBrand}
          onDeleteBrand={onDeleteBrand}
          addToast={addToast}
          searchTerm={searchTerm}
        />
      )}
    </div>
  );
}

export default function ProductTable({
  brands,
  categories,
  onUpdateBrand,
  onDeleteBrand,
  onOpenCreateModal,
  addToast,
  initialExpandedBrandId = null
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCatId, setFilterCatId] = useState("all");
  const [sortBy, setSortBy] = useState("created-desc");
  const [expandedBrandId, setExpandedBrandId] = useState(initialExpandedBrandId);

  useEffect(() => {
    if (initialExpandedBrandId) {
      setExpandedBrandId(initialExpandedBrandId);
      setTimeout(() => {
        const el = document.getElementById(`brand-row-${initialExpandedBrandId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    }
  }, [initialExpandedBrandId]);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return brands.filter((brand) => {
      const matchSearch =
        !q ||
        brand.name.toLowerCase().includes(q) ||
        brand.country?.toLowerCase().includes(q) ||
        brand.website?.toLowerCase().includes(q) ||
        brand.models.some((m) => m.name.toLowerCase().includes(q)) ||
        categories
          .filter((c) => brand.categories.includes(c.id))
          .some((c) => c.name.toLowerCase().includes(q));

      const matchCat =
        filterCatId === "all" || brand.categories.includes(Number(filterCatId));
      return matchSearch && matchCat;
    });
  }, [brands, categories, searchTerm, filterCatId]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    switch (sortBy) {
      case "created-desc":
        return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      case "name-desc":
        return list.sort((a, b) => b.name.localeCompare(a.name));
      case "models-desc":
        return list.sort((a, b) => b.models.length - a.models.length);
      case "models-asc":
        return list.sort((a, b) => a.models.length - b.models.length);
      default:
        return list.sort((a, b) => a.name.localeCompare(b.name));
    }
  }, [filtered, sortBy]);

  const totalModels = useMemo(
    () => sorted.reduce((acc, b) => acc + b.models.length, 0),
    [sorted]
  );

  const toggleBrand = useCallback((brandId) => {
    setExpandedBrandId((prev) => (prev === brandId ? null : brandId));
  }, []);

  const collapseAll = () => setExpandedBrandId(null);

  const clearFilters = () => {
    setSearchTerm("");
    setFilterCatId("all");
    setSortBy("created-desc");
  };

  const hasActiveFilters =
    searchTerm || filterCatId !== "all" || sortBy !== "created-desc";

  return (
    <div className="brands-directory animate-fade-in">
      <div className="brands-stats-bar">
        <div className="brands-stat-pill">
          <Award size={15} />
          <span>
            <strong>{sorted.length}</strong> of {brands.length} brands
          </span>
        </div>
        <div className="brands-stat-pill">
          <Package size={15} />
          <span>
            <strong>{totalModels}</strong> models shown
          </span>
        </div>
        {hasActiveFilters && (
          <button type="button" className="btn-text-sm" onClick={clearFilters}>
            <X size={13} /> Clear filters
          </button>
        )}
      </div>

      <div className="brands-controls">
        <div className="brands-controls-left">
          <div className="search-box-wrapper">
            <Search size={17} className="search-input-icon" />
            <input
              type="text"
              className="brands-search-input"
              placeholder="Search brands, models, locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchTerm("")}
                title="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            className="brands-filter-select"
            value={filterCatId}
            onChange={(e) => setFilterCatId(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="brands-sort-wrapper">
            <ArrowUpDown size={14} className="sort-icon" />
            <select
              className="brands-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="created-desc">Newest first</option>
              <option value="name-asc">Name A → Z</option>
              <option value="name-desc">Name Z → A</option>
              <option value="models-desc">Most models</option>
              <option value="models-asc">Fewest models</option>
            </select>
          </div>
        </div>

        <div className="brands-controls-right">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={collapseAll}
            title="Collapse all"
          >
            <ChevronsDownUp size={15} />
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenCreateModal}
          >
            <Plus size={16} /> Add Brand
          </button>
        </div>
      </div>

      <div className="acc-list-headers">
        <div className="acc-header-index">#</div>
        <div>Brand</div>
        <div>Categories</div>
        <div>Website</div>
        <div>Models</div>
        <div aria-hidden="true" />
      </div>

      {sorted.length === 0 ? (
        <div className="glass-panel empty-table-state">
          <Award size={40} className="empty-state-icon" />
          <h3>No brands found</h3>
          <p>
            {hasActiveFilters
              ? "Try adjusting your search or filters."
              : "Get started by adding your first brand."}
          </p>
          {hasActiveFilters ? (
            <button type="button" className="btn btn-secondary" onClick={clearFilters}>
              Clear filters
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onOpenCreateModal}>
              <Plus size={16} /> Add Brand
            </button>
          )}
        </div>
      ) : (
        <div className="acc-brand-list">
          {sorted.map((brand, idx) => (
            <BrandRow
              key={brand.id}
              index={idx + 1}
              brand={brand}
              categories={categories}
              onUpdateBrand={onUpdateBrand}
              onDeleteBrand={onDeleteBrand}
              addToast={addToast}
              searchTerm={searchTerm}
              isOpen={expandedBrandId === brand.id}
              onToggle={() => toggleBrand(brand.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
