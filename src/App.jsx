import React, { useEffect, useState } from 'react';
import './App.css';
import OverviewTab from './components/OverviewTab';
import ProductTable from './components/ProductTable';
import CategoryTab from './components/CategoryTab';
import ModelTab from './components/ModelTab';
import BrandModal from './components/BrandModal';
import Toast from './components/Toast';

import { 
  Home, 
  Award, 
  Layers, 
  Tag
} from 'lucide-react';

// Static 22 Categories matching original database
const INITIAL_CATEGORIES = [
  { id: 1, name: "Network Player" },
  { id: 2, name: "Network Transport" },
  { id: 3, name: "DAC" },
  { id: 4, name: "Power Amplifier" },
  { id: 5, name: "Pre Amplifier" },
  { id: 6, name: "Integrated Amplifier" },
  { id: 7, name: "Speakers" },
  { id: 8, name: "Cables" },
  { id: 9, name: "Headphones" },
  { id: 10, name: "Systems" },
  { id: 11, name: "Earphone" },
  { id: 12, name: "Adapter" },
  { id: 13, name: "Optical Cable" },
  { id: 14, name: "Headphone Cable" },
  { id: 15, name: "Analog Cable" },
  { id: 16, name: "USB Cable" },
  { id: 17, name: "Amplifier" },
  { id: 18, name: "Source component" },
  { id: 19, name: "AV" },
  { id: 20, name: "Phono" },
  { id: 21, name: "Digital source" },
  { id: 22, name: "Streamer" }
];

// Seed Brand data matching original list
const INITIAL_BRANDS = [
  {
    id: 1465,
    name: "Musical Fidelity",
    website: "https://www.musicalfidelity.com/",
    country: "United Kingdom",
    categories: [17, 3, 6, 20, 4, 5, 7, 22, 10],
    models: [
      { id: 101, name: "A1", categoryId: 17 },
      { id: 102, name: "B1xi", categoryId: 17 },
      { id: 103, name: "LS3-5A", categoryId: 7 },
      { id: 104, name: "LS5-9", categoryId: 7 },
      { id: 105, name: "M2si", categoryId: 6 },
      { id: 106, name: "M3x DAC", categoryId: 3 },
      { id: 107, name: "Nu-Vista Vinyl 2", categoryId: 20 },
      { id: 108, name: "M8s-500s", categoryId: 4 }
    ]
  },
  {
    id: 1462,
    name: "Mogami",
    website: "https://mogamicable.com/",
    country: "Japan",
    categories: [8],
    models: [
      { id: 201, name: "AES TT Patch Cords (Pure Patch PJD)", categoryId: 8 },
      { id: 202, name: "Gold 3.5mm Audio Interconnect Cables", categoryId: 8 },
      { id: 203, name: "Gold Instrument RR", categoryId: 8 },
      { id: 204, name: "Overdrive Guitar Silent R", categoryId: 8 }
    ]
  },
  {
    id: 1455,
    name: "QUAD Electroacoustics",
    website: "https://quad-hifi.co.uk/",
    country: "United Kingdom",
    categories: [9, 6, 4, 5, 7, 22, 10],
    models: [
      { id: 301, name: "Artera Play+", categoryId: 6 },
      { id: 302, name: "ERA-1", categoryId: 9 },
      { id: 303, name: "ESL 2812", categoryId: 7 },
      { id: 304, name: "Artera Pre", categoryId: 5 },
      { id: 305, name: "Artera Stereo", categoryId: 4 }
    ]
  },
  {
    id: 1448,
    name: "Exposure",
    website: "https://exposurehifi.com/#product",
    country: "United Kingdom",
    categories: [3, 6, 20, 4, 5, 10],
    models: [
      { id: 401, name: "2510 Integrated Amplifier", categoryId: 6 },
      { id: 402, name: "3510 CD Player", categoryId: 10 },
      { id: 403, name: "MM Board (3510 Series)", categoryId: 20 },
      { id: 404, name: "XM5 Integrated Amplifier", categoryId: 6 }
    ]
  },
  {
    id: 1447,
    name: "Cyrus",
    website: "https://www.cyrusaudio.com/",
    country: "United Kingdom",
    categories: [4, 6, 3, 5, 22, 10],
    models: [
      { id: 501, name: "40 AMP", categoryId: 6 },
      { id: 502, name: "40 DAC", categoryId: 3 },
      { id: 503, name: "Pre-XR", categoryId: 5 }
    ]
  },
  {
    id: 1446,
    name: "StarTech.com",
    website: "https://www.startech.com/",
    country: "London",
    categories: [12, 8, 16],
    models: [
      { id: 601, name: "107B-USB-HDMI-2", categoryId: 12 },
      { id: 602, name: "USB-C to HDMI Adapter", categoryId: 12 }
    ]
  },
  {
    id: 1445,
    name: "VAN DAMME",
    website: "https://www.van-damme.com/",
    country: "United Kingdom",
    categories: [15, 8],
    models: [
      { id: 701, name: "VAN DAMME BLACK SERIES TOI", categoryId: 15 }
    ]
  },
  {
    id: 1444,
    name: "Adam Audio",
    website: "https://www.adam-audio.com/",
    country: "Germany",
    categories: [7],
    models: [
      { id: 801, name: "3.5\" Woofers & Dual-Sided Passive Radiators", categoryId: 7 }
    ]
  },
  {
    id: 1443,
    name: "Kimber Kable",
    website: "https://www.kimber.com/",
    country: "USA",
    categories: [15, 8],
    models: [
      { id: 901, name: "12TC", categoryId: 15 }
    ]
  },
  {
    id: 1442,
    name: "Genelec",
    website: "https://www.genelec.com/",
    country: "Finland",
    categories: [7],
    models: [
      { id: 1001, name: "1032C SAM™ Studio Monitor", categoryId: 7 }
    ]
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview'); // overview, brands, categories, models
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [expandedBrandId, setExpandedBrandId] = useState(null);
  
  // Modals state
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);

  // Toast Helpers
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const request = async (url, options = {}) => {
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'The request could not be completed.');
    }
    return response.status === 204 ? null : response.json();
  };

  const loadRegistry = async () => {
    const data = await request('/api/bootstrap');
    setBrands(data.brands);
    setCategories(data.categories);
  };

  useEffect(() => {
    loadRegistry().catch(() => {
      setBrands(INITIAL_BRANDS);
      setCategories(INITIAL_CATEGORIES);
      addToast('Database is unavailable. Showing local preview data.', 'error');
    });
  }, []);

  const runMutation = async (action, successMessage) => {
    try {
      await action();
      await loadRegistry();
      addToast(successMessage);
    } catch (error) {
      addToast(error.message, 'error');
    }
  };

  /* --- BRAND CRUD OPERATIONS --- */

  const handleAddBrand = (newBrandData) =>
    runMutation(() => request('/api/brands', { method: 'POST', body: JSON.stringify(newBrandData) }), `Successfully created brand "${newBrandData.brandName}"!`);

  const handleUpdateBrand = (brandId, updatedFields) =>
    runMutation(() => request(`/api/brands/${brandId}`, { method: 'PUT', body: JSON.stringify(updatedFields) }), 'Brand details saved successfully!');

  const handleDeleteBrand = (brandId) => {
    const brandName = brands.find(b => b.id === brandId)?.name || '';
    return runMutation(() => request(`/api/brands/${brandId}`, { method: 'DELETE' }), `Successfully deleted brand "${brandName}"!`);
  };

  /* --- CATEGORY CRUD OPERATIONS --- */

  const handleAddCategory = (name) =>
    runMutation(() => request('/api/categories', { method: 'POST', body: JSON.stringify({ name }) }), `Category "${name}" created successfully!`);

  const handleUpdateCategory = (catId, newName) =>
    runMutation(() => request(`/api/categories/${catId}`, { method: 'PUT', body: JSON.stringify({ name: newName }) }), 'Category renamed successfully!');

  const handleDeleteCategory = (catId) =>
    runMutation(() => request(`/api/categories/${catId}`, { method: 'DELETE' }), 'Category deleted successfully.');

  /* --- MODEL CRUD OPERATIONS --- */

  const handleUpdateModelName = (_brandId, modelId, newName) =>
    runMutation(() => request(`/api/models/${modelId}`, { method: 'PATCH', body: JSON.stringify({ name: newName }) }), 'Model renamed successfully!');

  const handleDeleteModel = (_brandId, modelId) =>
    runMutation(() => request(`/api/models/${modelId}`, { method: 'DELETE' }), 'Model deleted successfully!');

  /* --- RENDER HELPER ACTIONS --- */
  
  const totalModelsCount = brands.reduce((acc, brand) => acc + brand.models.length, 0);

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewTab 
            brands={brands} 
            categories={categories}
            modelsCount={totalModelsCount}
            onSelectBrand={(brand) => {
              setExpandedBrandId(brand.id);
              setActiveTab('brands');
            }}
          />
        );
      case 'brands':
        return (
          <ProductTable 
            brands={brands} 
            categories={categories}
            onUpdateBrand={handleUpdateBrand}
            onDeleteBrand={handleDeleteBrand}
            onOpenCreateModal={() => setIsBrandModalOpen(true)}
            addToast={addToast}
            initialExpandedBrandId={expandedBrandId}
          />
        );
      case 'categories':
        return (
          <CategoryTab
            categories={categories}
            brands={brands}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
            addToast={addToast}
          />
        );
      case 'models':
        return (
          <ModelTab
            brands={brands}
            categories={categories}
            onUpdateModelName={handleUpdateModelName}
            onDeleteModel={handleDeleteModel}
            addToast={addToast}
          />
        );
      default:
        return <div>Tab not found</div>;
    }
  };

  const getTabSubtitle = () => {
    switch (activeTab) {
      case 'overview':
        return "Dashboard summary analytics, distribution volumes, and recent brands.";
      case 'brands':
        return "Browse, filter, and manage your brand directory, website links, locations, and models.";
      case 'categories':
        return "Manage classification categories, edit names, and view model distribution densities.";
      case 'models':
        return "Search, edit, or delete registered product models across all brands and categories.";
      default:
        return "";
    }
  };

  return (
    <div className="dashboard-shell">
      {/* SIDEBAR NAVIGATION */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
          </div>
          <span className="logo-text">Product Registry</span>
        </div>

        <nav className="sidebar-nav">
          <div 
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Home size={18} />
            <span>Overview</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'brands' ? 'active' : ''}`}
            onClick={() => setActiveTab('brands')}
          >
            <Award size={18} />
            <span>Brands Directory</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveTab('categories')}
          >
            <Layers size={18} />
            <span>Categories</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'models' ? 'active' : ''}`}
            onClick={() => setActiveTab('models')}
          >
            <Tag size={18} />
            <span>Models Registry</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <span>Relational CRUD v2.0</span>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="main-content">
        {/* Dynamic Tab Header */}
        <header className="tab-header">
          <div className="tab-title-area">
            <span className="page-eyebrow">Catalog workspace</span>
            <h1 style={{ textTransform: 'capitalize' }}>
              {activeTab === 'brands' ? 'Brands & Products' : activeTab}
            </h1>
            <p>{getTabSubtitle()}</p>
          </div>
          <div className="workspace-status"><span></span> Registry up to date</div>
        </header>

        {/* Render active screen */}
        {renderActiveTab()}
      </main>

      {/* BRAND CREATION MODAL */}
      <BrandModal
        isOpen={isBrandModalOpen}
        onClose={() => setIsBrandModalOpen(false)}
        categories={categories}
        onSave={handleAddBrand}
        addToast={addToast}
      />

      {/* TOAST FEEDBACK ALERTS */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </div>
  );
}
