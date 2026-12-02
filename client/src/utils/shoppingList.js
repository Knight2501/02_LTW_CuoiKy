// client/src/utils/shoppingList.js
// Gộp nguyên liệu của cả tuần theo (name + unit).
// Số lượng = ingredient.quantity × (item.servings / recipe.servings), làm tròn 2 chữ số, sắp theo tên.
export const buildShoppingList = (items = []) => {
  const merged = items.reduce((acc, item) => {
    const recipe = item.recipe;
    if (!recipe || !recipe.servings) return acc;
    const ratio = item.servings / recipe.servings;
    (recipe.ingredients ?? []).forEach(({ name, unit = '', quantity }) => {
      const key = `${name}|${unit}`;
      const current = acc[key] ?? { name, unit, quantity: 0 };
      acc[key] = { ...current, quantity: current.quantity + quantity * ratio };
    });
    return acc;
  }, {});

  return Object.values(merged)
    .map((entry) => ({ ...entry, quantity: Math.round(entry.quantity * 100) / 100 }))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi') || a.unit.localeCompare(b.unit, 'vi'));
};
