import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Check, X, Layers } from 'lucide-react';

function CategoryCard({ category, brands, onUpdateCategory, onDeleteCategory, addToast }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(category.name);

  // Calculate associations
  const associatedBrandsCount = brands.filter(b => b.categories.includes(category.id)).length;
  
  const associatedModelsCount = brands.reduce((acc, b) => {
    const modelsInCat = b.models.filter(m => m.categoryId === category.id).length;
    return acc + modelsInCat;
  }, 0);

  const handleSave = () => {
    const trimmed = tempName.trim();
    if (!trimmed) {
      addToast('Category name cannot be empty', 'error');
      return;
    }
    onUpdateCategory(category.id, trimmed);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempName(category.name);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete the category "${category.name}"? This will remove its association from all brands and delete all models in this category.`)) {
      onDeleteCategory(category.id);
    }
  };

  return (
    <div className="glass-panel category-card">
      <div className="category-card-header">
        {isEditing ? (
          <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
            <input
              type="text"
              className="field-edit-input"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
                if (e.key === 'Escape') handleCancel();
              }}
              autoFocus
            />
            <button className="btn-inline-save" onClick={handleSave}>
              <Check size={12} />
            </button>
            <button className="btn-inline-cancel" onClick={handleCancel}>
              <X size={12} />
            </button>
          </div>
        ) : (
          <h3>{category.name}</h3>
        )}
      </div>

      <div className="category-card-body">
        <div>{associatedBrandsCount} Brands associated</div>
        <div>{associatedModelsCount} Models categorized</div>
      </div>

      {!isEditing && (
        <div className="category-card-actions">
          <button 
            className="btn-icon btn-icon-edit" 
            onClick={() => setIsEditing(true)}
            title="Edit Category Name"
          >
            <Edit2 size={14} />
          </button>
          <button 
            className="btn-icon btn-icon-delete" 
            onClick={handleDelete}
            title="Delete Category"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function CategoryTab({ categories, brands, onAddCategory, onUpdateCategory, onDeleteCategory, addToast }) {
  const [newCatName, setNewCatName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) {
      addToast('Category name cannot be empty', 'error');
      return;
    }

    // Check if category name already exists
    const exists = categories.some(c => c.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      addToast('Category name already exists', 'error');
      return;
    }

    onAddCategory(trimmed);
    setNewCatName('');
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Category controls: search and creation */}
      <div className="brands-controls">
        <div className="search-box-wrapper">
          <Layers size={18} className="search-input-icon" />
          <input
            type="text"
            className="brands-search-input"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Create inline form */}
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="New Category Name..."
            style={{ width: '220px', height: '42px' }}
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" style={{ height: '42px' }}>
            <Plus size={16} /> Create Category
          </button>
        </form>
      </div>

      {categories.length === 0 ? (
        <div className="glass-panel empty-table-state">
          <Layers size={40} className="empty-icon" style={{ color: 'var(--text-muted)' }} />
          <p>No categories found. Create one above!</p>
        </div>
      ) : (
        <div className="categories-grid">
          {filteredCategories.map(cat => (
            <CategoryCard
              key={cat.id}
              category={cat}
              brands={brands}
              onUpdateCategory={onUpdateCategory}
              onDeleteCategory={onDeleteCategory}
              addToast={addToast}
            />
          ))}
        </div>
      )}
    </div>
  );
}
