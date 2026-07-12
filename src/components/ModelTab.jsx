import React, { useState } from "react";
import {
  Search,
  Layers,
  Edit,
  Trash2,
  Check,
  X,
  AlertCircle,
  ChevronDown,
  ChevronRight
} from "lucide-react";

function ModelTableRow({ model, onUpdateModelName, onDeleteModel }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(model.name);

  const handleSave = () => {
    const trimmed = tempName.trim();
    if (!trimmed) return;
    onUpdateModelName(model.brandId, model.id, trimmed);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempName(model.name);
    setIsEditing(false);
  };

  return (
    <tr className="models-table-row">
      <td className="models-table-name">
        {isEditing ? (
          <div className="table-row-editing">
            <input
              type="text"
              className="field-edit-input"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
                if (e.key === "Escape") handleCancel();
              }}
              autoFocus
            />
            <button
              className="btn-inline-save"
              type="button"
              onClick={handleSave}
            >
              <Check size={11} />
            </button>
            <button
              className="btn-inline-cancel"
              type="button"
              onClick={handleCancel}
            >
              <X size={11} />
            </button>
          </div>
        ) : (
          <button
            className="table-name-button"
            type="button"
            onClick={() => setIsEditing(true)}
          >
            {model.name}
          </button>
        )}
      </td>
      <td>{model.brandName}</td>
      <td>{model.categoryName}</td>
      <td className="models-table-actions">
        {!isEditing && (
          <>
            <button
              className="btn-icon btn-icon-edit"
              type="button"
              onClick={() => setIsEditing(true)}
              title="Rename Model"
            >
              <Edit size={14} />
            </button>
            <button
              className="btn-icon btn-icon-delete"
              type="button"
              onClick={() => onDeleteModel(model.brandId, model.id)}
              title="Delete Model"
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
      </td>
    </tr>
  );
}

export default function ModelTab({
  brands,
  categories,
  onUpdateModelName,
  onDeleteModel
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBrandId, setSelectedBrandId] = useState("all");
  const [selectedCatId, setSelectedCatId] = useState("all");
  const [openCategories, setOpenCategories] = useState(() => new Set());

  const toggleCategoryOpen = (id) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const enrichedModels = brands.flatMap((brand) =>
    brand.models.map((model) => ({
      ...model,
      brandId: brand.id,
      brandName: brand.name,
      categoryName:
        categories.find((c) => c.id === model.categoryId)?.name ||
        "Uncategorized"
    }))
  );

  const categoriesWithProducts = categories
    .map((category) => ({
      ...category,
      models: enrichedModels.filter((model) => model.categoryId === category.id)
    }))
    .filter((category) => category.models.length > 0);

  const filteredModels = enrichedModels.filter((model) => {
    const matchesSearch =
      model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      model.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      model.categoryName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand =
      selectedBrandId === "all" || model.brandId === Number(selectedBrandId);
    const matchesCategory =
      selectedCatId === "all" || model.categoryId === Number(selectedCatId);
    return matchesSearch && matchesBrand && matchesCategory;
  });

  const visibleCategories = categories
    .map((category) => ({
      ...category,
      models: filteredModels.filter((model) => model.categoryId === category.id)
    }))
    .filter((category) => category.models.length > 0);

  const brandsWithModels = brands.filter((brand) => brand.models.length > 0);

  return (
    <div
      className="animate-fade-in"
      style={{ display: "flex", flexDirection: "column", gap: "24px" }}
    >
      <div className="brands-controls">
        <div className="search-box-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            className="brands-search-input"
            placeholder="Search models..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          <select
            value={selectedBrandId}
            onChange={(e) => setSelectedBrandId(e.target.value)}
            style={{ width: "180px" }}
          >
            <option value="all">All Brands</option>
            {brandsWithModels.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>

          <select
            value={selectedCatId}
            onChange={(e) => setSelectedCatId(e.target.value)}
            style={{ width: "180px" }}
          >
            <option value="all">All Categories</option>
            {categoriesWithProducts.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visibleCategories.length === 0 ? (
        <div className="glass-panel empty-table-state">
          <AlertCircle
            size={40}
            className="empty-icon"
            style={{ color: "var(--text-muted)" }}
          />
          <p>No models found matching the filters.</p>
        </div>
      ) : (
        <div className="models-category-grid">
          {visibleCategories.map((category) => (
            <section
              key={category.id}
              className="models-category-block glass-panel"
            >
              <div className="models-category-header">
                <button
                  type="button"
                  className="category-toggle-btn"
                  onClick={() => toggleCategoryOpen(category.id)}
                  aria-expanded={openCategories.has(category.id)}
                >
                  {openCategories.has(category.id) ? (
                    <ChevronDown
                      size={16}
                      style={{ marginRight: 8, color: "var(--primary)" }}
                    />
                  ) : (
                    <ChevronRight
                      size={16}
                      style={{ marginRight: 8, color: "var(--primary)" }}
                    />
                  )}
                  <strong>{category.name}</strong>
                </button>

                <span className="category-model-count">
                  {category.models.length} models
                </span>
              </div>

              {openCategories.has(category.id) && (
                <div className="models-category-table-wrapper">
                  <table className="models-by-category-table">
                    <thead>
                      <tr>
                        <th>Model</th>
                        <th>Brand</th>
                        <th>Category</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {category.models.map((model) => (
                        <ModelTableRow
                          key={`${model.brandId}-${model.id}`}
                          model={model}
                          onUpdateModelName={onUpdateModelName}
                          onDeleteModel={onDeleteModel}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
