import { useState } from "react";

const API_KEY = "82ecd20201cd489395e3835ed508d04f";

const DIETS = ["vegetarian", "vegan", "gluten free", "dairy free"];

const MOCK_RECIPES = [
  {
    id: 1,
    title: "Garlic Pasta",
    image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&q=80",
    readyInMinutes: 25,
    diets: ["vegetarian"],
    summary: "A simple and delicious pasta dish made with garlic, olive oil, and parmesan cheese.",
    extendedIngredients: [
      { original: "400g spaghetti" },
      { original: "6 cloves garlic, minced" },
      { original: "3 tbsp olive oil" },
      { original: "80g parmesan, grated" },
      { original: "Salt and pepper to taste" },
    ],
    analyzedInstructions: [
      {
        steps: [
          { number: 1, step: "Boil salted water and cook spaghetti until al dente." },
          { number: 2, step: "Heat olive oil in a pan and sauté garlic until golden." },
          { number: 3, step: "Toss pasta with garlic oil and parmesan. Serve hot." },
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Tomato Bruschetta",
    image: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400&q=80",
    readyInMinutes: 15,
    diets: ["vegan", "vegetarian"],
    summary: "Classic Italian appetizer with fresh tomatoes and basil on toasted bread.",
    extendedIngredients: [
      { original: "4 tomatoes, diced" },
      { original: "1 baguette, sliced" },
      { original: "Fresh basil" },
      { original: "2 cloves garlic" },
      { original: "2 tbsp olive oil" },
    ],
    analyzedInstructions: [
      {
        steps: [
          { number: 1, step: "Toast baguette slices in the oven at 375°F for 5 minutes." },
          { number: 2, step: "Rub each slice with garlic." },
          { number: 3, step: "Top with diced tomatoes, basil, and a drizzle of olive oil." },
        ],
      },
    ],
  },
  {
    id: 3,
    title: "Roast Chicken",
    image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c7?w=400&q=80",
    readyInMinutes: 75,
    diets: ["gluten free", "dairy free"],
    summary: "Simple oven-roasted chicken with lemon and herbs. Great for a weekend dinner.",
    extendedIngredients: [
      { original: "1 whole chicken" },
      { original: "2 lemons" },
      { original: "Fresh rosemary and thyme" },
      { original: "3 tbsp olive oil" },
      { original: "Salt and pepper" },
    ],
    analyzedInstructions: [
      {
        steps: [
          { number: 1, step: "Preheat oven to 400°F." },
          { number: 2, step: "Rub chicken with olive oil, salt, and pepper. Stuff with lemon and herbs." },
          { number: 3, step: "Roast for 1 hour 15 minutes until juices run clear." },
        ],
      },
    ],
  },
  {
    id: 4,
    title: "Mango Avocado Salad",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80",
    readyInMinutes: 10,
    diets: ["vegan", "vegetarian", "gluten free", "dairy free"],
    summary: "A fresh and colorful salad with mango, avocado, and a simple lime dressing.",
    extendedIngredients: [
      { original: "2 mangoes, cubed" },
      { original: "2 avocados, sliced" },
      { original: "1 red onion, sliced" },
      { original: "Juice of 2 limes" },
      { original: "Fresh cilantro" },
    ],
    analyzedInstructions: [
      {
        steps: [
          { number: 1, step: "Combine mango and avocado in a bowl." },
          { number: 2, step: "Add red onion and cilantro." },
          { number: 3, step: "Drizzle with lime juice and toss gently." },
        ],
      },
    ],
  },
];

export default function App() {
  const [input, setInput] = useState("");
  const [tags, setTags] = useState([]);
  const [dietFilters, setDietFilters] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [searched, setSearched] = useState(false);

  function handleAddIngredients() {
    const newTags = input.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    setTags([...new Set([...tags, ...newTags])]);
    setInput("");
  }

  function removeTag(tag) {
    setTags(tags.filter((t) => t !== tag));
  }

  function toggleDiet(diet) {
    setDietFilters((prev) =>
      prev.includes(diet) ? prev.filter((d) => d !== diet) : [...prev, diet]
    );
  }

  async function handleSearch() {
    if (tags.length === 0) return;
    setLoading(true);
    setSearched(true);

    if (API_KEY === "YOUR_SPOONACULAR_API_KEY") {
      await new Promise((r) => setTimeout(r, 800));
      let results = MOCK_RECIPES.filter((r) =>
        tags.some((tag) =>
          r.extendedIngredients.some((i) => i.original.toLowerCase().includes(tag))
        )
      );
      if (dietFilters.length > 0) {
        results = results.filter((r) =>
          dietFilters.every((d) => r.diets.includes(d))
        );
      }
      setRecipes(results);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${tags.join(",")}&number=12&apiKey=${API_KEY}`
      );
      const data = await res.json();
      const detailed = await Promise.all(
        data.map((r) =>
          fetch(`https://api.spoonacular.com/recipes/${r.id}/information?apiKey=${API_KEY}`).then((r) => r.json())
        )
      );
      setRecipes(detailed);
    } catch (err) {
      alert("Something went wrong fetching recipes. Check your API key.");
    }
    setLoading(false);
  }

  const displayed = dietFilters.length > 0
    ? recipes.filter((r) => dietFilters.every((d) => r.diets.includes(d)))
    : recipes;

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "30px 20px", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ textAlign: "center", marginBottom: "8px" }}>🍽️ Recipe Search</h1>
      <p style={{ textAlign: "center", color: "#666", marginBottom: "30px" }}>
        Enter ingredients you have and find recipes you can make!
      </p>

      {/* Search box */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAddIngredients()}
          placeholder="e.g. garlic, tomato, chicken"
          style={{ flex: 1, padding: "10px", fontSize: "15px", border: "1px solid #ccc", borderRadius: "6px" }}
        />
        <button
          onClick={handleAddIngredients}
          style={{ padding: "10px 18px", background: "#e67e22", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "15px" }}
        >
          Add
        </button>
      </div>

      {/* Ingredient tags */}
      {tags.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
          {tags.map((tag) => (
            <span
              key={tag}
              style={{ background: "#fdebd0", padding: "4px 10px", borderRadius: "20px", fontSize: "13px", border: "1px solid #e59866" }}
            >
              {tag}{" "}
              <button
                onClick={() => removeTag(tag)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#c0392b", fontWeight: "bold", padding: "0 2px" }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Diet filters */}
      <div style={{ marginBottom: "20px" }}>
        <p style={{ marginBottom: "8px", fontWeight: "bold" }}>Filter by diet:</p>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {DIETS.map((diet) => (
            <button
              key={diet}
              onClick={() => toggleDiet(diet)}
              style={{
                padding: "6px 14px",
                borderRadius: "20px",
                border: "1px solid #ccc",
                background: dietFilters.includes(diet) ? "#e67e22" : "#fff",
                color: dietFilters.includes(diet) ? "#fff" : "#333",
                cursor: "pointer",
                fontSize: "13px",
                textTransform: "capitalize",
              }}
            >
              {diet}
            </button>
          ))}
        </div>
      </div>

      {/* Search button */}
      <button
        onClick={handleSearch}
        disabled={tags.length === 0 || loading}
        style={{
          width: "100%",
          padding: "12px",
          background: tags.length === 0 ? "#ccc" : "#e67e22",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          fontSize: "16px",
          cursor: tags.length === 0 ? "not-allowed" : "pointer",
          marginBottom: "30px",
        }}
      >
        {loading ? "Searching..." : "Search Recipes"}
      </button>

      {/* No results message */}
      {!loading && searched && displayed.length === 0 && (
        <p style={{ textAlign: "center", color: "#888" }}>No recipes found. Try different ingredients or filters.</p>
      )}

      {/* Recipe cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
        {displayed.map((recipe) => (
          <div
            key={recipe.id}
            onClick={() => setSelected(recipe)}
            style={{ border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden", cursor: "pointer", background: "#fff" }}
          >
            <img src={recipe.image} alt={recipe.title} style={{ width: "100%", height: "180px", objectFit: "cover" }} />
            <div style={{ padding: "12px" }}>
              <h3 style={{ margin: "0 0 6px", fontSize: "16px" }}>{recipe.title}</h3>
              <p style={{ margin: "0 0 8px", fontSize: "13px", color: "#666" }}>⏱ {recipe.readyInMinutes} minutes</p>
              <p style={{ margin: "0 0 8px", fontSize: "13px", color: "#555", lineHeight: "1.5" }}>
                {recipe.summary.length > 90 ? recipe.summary.slice(0, 90) + "..." : recipe.summary}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                {recipe.diets.map((d) => (
                  <span key={d} style={{ background: "#eafaf1", color: "#1e8449", fontSize: "11px", padding: "2px 8px", borderRadius: "10px", border: "1px solid #a9dfbf" }}>
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recipe detail modal */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", zIndex: 999 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: "#fff", borderRadius: "10px", maxWidth: "620px", width: "100%", maxHeight: "85vh", overflowY: "auto", padding: "24px", position: "relative" }}
          >
            <button
              onClick={() => setSelected(null)}
              style={{ position: "absolute", top: "12px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#333" }}
            >
              ✕
            </button>

            <img src={selected.image} alt={selected.title} style={{ width: "100%", height: "220px", objectFit: "cover", borderRadius: "6px", marginBottom: "16px" }} />
            <h2 style={{ marginBottom: "6px" }}>{selected.title}</h2>
            <p style={{ color: "#888", marginBottom: "10px", fontSize: "14px" }}>⏱ {selected.readyInMinutes} minutes</p>
            <p style={{ color: "#555", marginBottom: "16px", lineHeight: "1.6", fontSize: "14px" }}>{selected.summary}</p>

            <h3 style={{ marginBottom: "10px" }}>Ingredients</h3>
            <ul style={{ paddingLeft: "20px", marginBottom: "20px" }}>
              {selected.extendedIngredients.map((ing, i) => (
                <li key={i} style={{ marginBottom: "4px", fontSize: "14px", color: "#444" }}>{ing.original}</li>
              ))}
            </ul>

            <h3 style={{ marginBottom: "10px" }}>Instructions</h3>
            <ol style={{ paddingLeft: "20px" }}>
              {selected.analyzedInstructions?.[0]?.steps.map((s) => (
                <li key={s.number} style={{ marginBottom: "8px", fontSize: "14px", color: "#444", lineHeight: "1.6" }}>{s.step}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}