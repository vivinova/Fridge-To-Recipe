import React, { useState } from 'react';

function App() {
  const [input, setInput] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAddIngredient = () => {
    const cleaned = input.trim().toLowerCase();
    if (cleaned !== '' && /^[a-z\s]+$/.test(cleaned) && !ingredients.includes(cleaned)) {
      setIngredients([...ingredients, cleaned]);
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddIngredient();
    }
  };

  const fetchRecipes = async () => {
    if (ingredients.length === 0) return;
  
    setLoading(true);
    const apiKey = 'fb610668bc3e430cbb7f357724c43963'; 
    const query = ingredients.join(',');
  
    try {
      const response = await fetch(
        `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${query}&number=5&apiKey=${apiKey}`
      );
      const data = await response.json();
      const recipesWithLinks = await Promise.all(
        data.map(async (recipe) => {
          const link = await fetchRecipeLink(recipe.id);
          return { ...recipe, sourceUrl: link };
        })
      );
      setRecipes(recipesWithLinks);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipeLink = async (id) => {
    const apiKey = 'fb610668bc3e430cbb7f357724c43963'; // Or use process.env if you've done .env
    try {
      const res = await fetch(`https://api.spoonacular.com/recipes/${id}/information?apiKey=${apiKey}`);
      const data = await res.json();
      return data.sourceUrl; // This is the actual link to the full recipe
    } catch (error) {
      console.error('Error fetching recipe link:', error);
      return '#';
    }
  };
  

  return (
    <div style={{ fontFamily: 'Segoe UI, sans-serif', backgroundColor: '#fdfdfd', minHeight: '100vh' }}>
      {/* HEADER */}
      <div style={{
        background: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
        color: 'white',
        padding: '3rem 1rem',
        textAlign: 'center',
        borderBottomLeftRadius: '30px',
        borderBottomRightRadius: '30px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Fridge to Recipe: A College Student Essential</h1>
        <p style={{ fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
          Enter the ingredients you already have at home, and we’ll show you what recipes you can make! Great for lazy nights, leftovers, or creative cooking.
        </p>
      </div>

      {/* MAIN CONTENT */}
      <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '0 1rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Ingredients List</h2>

        {/* INPUT SECTION */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="e.g. eggs, cheese, spinach"
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #ccc',
              fontSize: '1rem'
            }}
          />
          <button
            onClick={handleAddIngredient}
            style={{
              backgroundColor: '#fda085',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: '0.2s'
            }}
            onMouseOver={(e) => e.target.style.opacity = 0.85}
            onMouseOut={(e) => e.target.style.opacity = 1}
          >
            Add
          </button>
        </div>

        {/* FIND RECIPES BUTTON */}
        <button
          onClick={fetchRecipes}
          disabled={ingredients.length === 0}
          style={{
            marginTop: '20px',
            backgroundColor: ingredients.length === 0 ? '#ccc' : '#84d6a2',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 16px',
            fontWeight: 'bold',
            cursor: ingredients.length === 0 ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.3s ease'
          }}
          title={ingredients.length === 0 ? 'Add some ingredients first!' : 'Find Recipes'}
        >
          Find Recipes
        </button>

        {/* INGREDIENTS LIST */}
        <ul style={{ marginTop: '1.5rem', listStyle: 'none', paddingLeft: 0 }}>
        {ingredients.map((item, index) => (
        <li key={index} style={{
          backgroundColor: '#fff3e6',
          padding: '10px',
          marginBottom: '8px',
          borderRadius: '6px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>{item}</span>
          <button
            onClick={() => setIngredients(ingredients.filter((_, i) => i !== index))}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'red',
              fontSize: '1.2rem',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
            aria-label={`Remove ${item}`}
          >
            ×
          </button>
        </li>
      ))}
        </ul>


        {/* RECIPES LIST */}
        {loading && (
          <p style={{ marginTop: '2rem', textAlign: 'center', fontStyle: 'italic' }}>Loading recipes...</p>)}
        {recipes.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <h2>Recipes You Can Make:</h2>
            {recipes.map((recipe) => (
          <div
            key={recipe.id}
            style={{
              backgroundColor: '#f0f0f0',
              marginTop: '1rem',
              padding: '1rem',
              borderRadius: '10px'
            }}
          >
            <h3>{recipe.title}</h3>
            <img
              src={recipe.image}
              alt={recipe.title}
              style={{ width: '100%', maxWidth: '400px', borderRadius: '10px' }}
            />
            <p>Used ingredients: {recipe.usedIngredientCount}</p>
            <p>Missing ingredients: {recipe.missedIngredientCount}</p>
            <a
              href={recipe.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                marginTop: '10px',
                color: 'white',
                backgroundColor: '#fda085',
                padding: '8px 12px',
                borderRadius: '6px',
                textDecoration: 'none',
                fontWeight: 'bold'
              }}
            >
              See Full Recipe →
            </a>
          </div>
        ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
