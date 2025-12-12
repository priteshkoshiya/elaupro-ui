export const fetch_options = {
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    },
};

// Environment-based endpoint configuration
const getEndpoint = () => {
    // Check if we're in a browser environment
    if (typeof window !== 'undefined' && window.location) {
        return window.location.origin + "/api/v1";
    }
    
    // Check for environment variable (for backend/Node.js)
    if (typeof process !== 'undefined' && process.env) {
        if (process.env.REACT_APP_API_BASE_URL) {
            return process.env.REACT_APP_API_BASE_URL;
        }
        if (process.env.API_BASE_URL) {
            return process.env.API_BASE_URL;
        }
    }
    
    // Fallback for development
    return "http://localhost:5000/api/v1";
};

export const endpoint = getEndpoint();