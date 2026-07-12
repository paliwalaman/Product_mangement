import React from 'react';
import { Layers, Award, Tag, Globe } from 'lucide-react';

export default function DashboardStats({ brands, categoriesCount, modelsCount }) {
  // Calculate total brands
  const totalBrands = brands.length;

  // Calculate unique countries
  const countries = new Set(
    brands
      .map(b => b.country)
      .filter(c => c && c.trim() !== '')
  );
  const totalCountries = countries.size;

  const stats = [
    {
      label: 'Total Brands',
      value: totalBrands,
      icon: Award,
      color: '#6366f1', // Indigo
      bg: 'rgba(99, 102, 241, 0.15)',
    },
    {
      label: 'Categories',
      value: categoriesCount,
      icon: Layers,
      color: '#8b5cf6', // Violet
      bg: 'rgba(139, 92, 246, 0.15)',
    },
    {
      label: 'Total Models',
      value: modelsCount,
      icon: Tag,
      color: '#10b981', // Emerald
      bg: 'rgba(16, 185, 129, 0.15)',
    },
    {
      label: 'Countries',
      value: totalCountries,
      icon: Globe,
      color: '#f59e0b', // Amber
      bg: 'rgba(245, 158, 11, 0.15)',
    },
  ];

  return (
    <div className="stats-grid">
      {stats.map((stat, idx) => {
        const IconComponent = stat.icon;
        return (
          <div key={idx} className="glass-panel stat-card">
            <div 
              className="stat-icon" 
              style={{ backgroundColor: stat.bg, color: stat.color }}
            >
              <IconComponent size={22} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
