// api.js
export const saveSearch = async (query) => {
  try {
    const res = await fetch("http://localhost:5000/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });
    return await res.json();
  } catch (err) {
    console.error("Error saving search:", err);
    return null;
  }
};

export const getHistory = async () => {
  try {
    const res = await fetch("http://localhost:5000/history");
    return await res.json();
  } catch (err) {
    console.error("Error fetching history:", err);
    return [];
  }
};
