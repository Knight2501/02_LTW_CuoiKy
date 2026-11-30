// client/src/utils/shoppingList.js

const normalizeText = (value) =>
  typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';

// Tổng hợp danh sách nguyên liệu cần mua bằng reduce, gộp theo name + unit
export const buildShoppingList = (items = []) => {
  if (!Array.isArray(items)) return [];

  const merged = items.reduce((acc, item) => {
    const { recipe, servings } = item ?? {};
    if (!recipe || !Array.isArray(recipe.ingredients)) {
      return acc;
    }

    const recipeServings = Number(recipe.servings);
    const selectedServings = Number(servings ?? recipe.servings);

    if (
      !Number.isFinite(recipeServings) ||
      recipeServings <= 0 ||
      !Number.isFinite(selectedServings) ||
      selectedServings <= 0
    ) {
      return acc;
    }

    // Quy đổi theo khẩu phần đã chọn: ingredient.quantity × (item.servings / recipe.servings)
    const ratio = selectedServings / recipeServings;

    recipe.ingredients.forEach((ingredient) => {
      const name = normalizeText(ingredient?.name);
      const unit = normalizeText(ingredient?.unit);
      const baseQuantity = Number(ingredient?.quantity);

      if (!name || !Number.isFinite(baseQuantity) || baseQuantity < 0) {
        return;
      }

      const quantity = baseQuantity * ratio;
      const key = `${name.toLowerCase()}|${unit.toLowerCase()}`;
      const existing = acc[key];

      acc[key] = existing
        ? { ...existing, quantity: existing.quantity + quantity }
        : { name, unit, quantity };
    });

    return acc;
  }, {});

  // Làm tròn 2 chữ số thập phân và sắp xếp theo tên
  return Object.values(merged)
    .map(({ name, unit, quantity }) => ({
      name,
      unit,
      quantity: Number(quantity.toFixed(2)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
};
