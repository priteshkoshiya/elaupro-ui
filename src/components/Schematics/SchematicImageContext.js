import React, { createContext, useState, useContext, useEffect } from 'react';

const SchematicImageContext = createContext();

export function SchematicImageProvider({ children }) {
  // Cache structure: { [buildingId-actuatorId]: { url: string, timestamp: number } }
  const [imageCache, setImageCache] = useState({});
  
  // Clear expired cache items (older than 30 minutes)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const expireTime = 30 * 60 * 1000;
      
      setImageCache(prevCache => {
        const newCache = {...prevCache};
        let hasChanges = false;
        
        Object.keys(newCache).forEach(key => {
          if (now - newCache[key].timestamp > expireTime) {
            if (newCache[key].url.startsWith('blob:')) {
              URL.revokeObjectURL(newCache[key].url);
            }
            delete newCache[key];
            hasChanges = true;
          }
        });
        
        return hasChanges ? newCache : prevCache;
      });
    }, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Clean up URLs when component unmounts
  useEffect(() => {
    return () => {
      Object.values(imageCache).forEach(item => {
        if (item.url.startsWith('blob:')) {
          URL.revokeObjectURL(item.url);
        }
      });
    };
  }, []);
  
  const addImage = (buildingId, actuatorId, url) => {
    const key = `${buildingId}-${actuatorId}`;
    setImageCache(prev => ({
      ...prev,
      [key]: { url, timestamp: Date.now() }
    }));
  };
  
  const getImage = (buildingId, actuatorId) => {
    const key = `${buildingId}-${actuatorId}`;
    return imageCache[key]?.url;
  };
  
  return (
    <SchematicImageContext.Provider value={{ addImage, getImage }}>
      {children}
    </SchematicImageContext.Provider>
  );
}

export const useSchematicImages = () => useContext(SchematicImageContext);