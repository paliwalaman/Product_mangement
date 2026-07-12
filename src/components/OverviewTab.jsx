import React from 'react';
import DashboardStats from './DashboardStats';
import { Clock, BarChart2 } from 'lucide-react';

export default function OverviewTab({ brands, categories, modelsCount, onSelectBrand }) {
  // Sort brands to find recent ones (simulate recent based on index)
  const recentBrands = [...brands].slice(0, 5);

  // Calculate counts per category
  const categoryCounts = categories.map(cat => {
    // Count how many models are associated with this category ID across all brands
    const count = brands.reduce((acc, brand) => {
      const catModels = brand.models.filter(m => m.categoryId === cat.id);
      return acc + catModels.length;
    }, 0);
    return { ...cat, count };
  }).sort((a, b) => b.count - a.count).slice(0, 5); // top 5 categories

  const maxCount = Math.max(...categoryCounts.map(c => c.count), 1);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Visual statistics */}
      <DashboardStats 
        brands={brands} 
        categoriesCount={categories.length} 
        modelsCount={modelsCount}
      />

      <div className="overview-sections">
        {/* Left Section: Recent activity */}
        <div className="glass-panel activity-list">
          <div className="card-header">
            <Clock size={18} />
            <h2>Recent Brands added / modified</h2>
          </div>
          {recentBrands.map(brand => (
            <div key={brand.id} className="activity-item">
              <div>
                <span className="activity-brand">{brand.name}</span>
                <div className="activity-details">
                  {brand.country || 'Unknown location'} • {brand.models.length} Models
                </div>
              </div>
              <button 
                className="btn btn-secondary btn-card-action"
                onClick={() => onSelectBrand(brand)}
              >
                View
              </button>
            </div>
          ))}
        </div>

        {/* Right Section: Category distribution */}
        <div className="glass-panel category-dist-list">
          <div className="card-header">
            <BarChart2 size={18} />
            <h2>Top Categories by Model Count</h2>
          </div>
          {categoryCounts.map(cat => {
            const percentage = (cat.count / maxCount) * 100;
            return (
              <div key={cat.id} className="dist-item">
                <div className="dist-meta">
                  <span className="dist-name">{cat.name}</span>
                  <span className="dist-count">{cat.count} Models</span>
                </div>
                <div className="dist-bar-bg">
                  <div 
                    className="dist-bar-fill" 
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
