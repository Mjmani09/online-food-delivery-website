import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FilterRestaurants = ({ onFilterChange }) => {
  const [cuisines, setCuisines] = useState([]);
  const [filters, setFilters] = useState({
    cuisine: 'all',
    minRating: '',
    maxDeliveryTime: ''
  });

  useEffect(() => {
    fetchCuisines();
  }, []);

  const fetchCuisines = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/restaurants/cuisines');
      if (response.data && response.data.length > 0) {
        setCuisines(response.data);
      } else {
        // Fallback cuisines if none found
        setCuisines(['American', 'Italian', 'Indian', 'Fast Food']);
      }
    } catch (error) {
      console.error('Error fetching cuisines:', error);
      // Fallback cuisines on error
      setCuisines(['American', 'Italian', 'Indian', 'Fast Food']);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      cuisine: 'all',
      minRating: '',
      maxDeliveryTime: ''
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  return (
    <div className="filter-section">
      <h2 className="filter-title">Filter Restaurants</h2>
      <div className="filter-container">
        <div className="filter-group">
          <label htmlFor="cuisine">Cuisine</label>
          <select
            id="cuisine"
            value={filters.cuisine}
            onChange={(e) => handleFilterChange('cuisine', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Cuisines</option>
            {cuisines.map((cuisine, index) => (
              <option key={index} value={cuisine}>
                {cuisine}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="minRating">Minimum Rating</label>
          <select
            id="minRating"
            value={filters.minRating}
            onChange={(e) => handleFilterChange('minRating', e.target.value)}
            className="filter-select"
          >
            <option value="">Any Rating</option>
            <option value="4.5">4.5+ Stars</option>
            <option value="4.0">4.0+ Stars</option>
            <option value="3.5">3.5+ Stars</option>
            <option value="3.0">3.0+ Stars</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="maxDeliveryTime">Max Delivery Time (minutes)</label>
          <select
            id="maxDeliveryTime"
            value={filters.maxDeliveryTime}
            onChange={(e) => handleFilterChange('maxDeliveryTime', e.target.value)}
            className="filter-select"
          >
            <option value="">Any Time</option>
            <option value="15">15 minutes</option>
            <option value="20">20 minutes</option>
            <option value="25">25 minutes</option>
            <option value="30">30 minutes</option>
            <option value="35">35 minutes</option>
          </select>
        </div>

        <button className="clear-filters-btn" onClick={clearFilters}>
          Clear Filters
        </button>
      </div>
    </div>
  );
};

export default FilterRestaurants;
