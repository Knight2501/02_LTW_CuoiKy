// client/src/utils/shoppingList.js

export const buildShoppingList = (items = []) => {
  if (!Array.isArray(items)) return [];

  const mergedItems = items.reduce((result, item) => {
    const { recipe, servings } = item ?? {};

    if (!recipe || !Array.isArray(recipe.ingredients)) {
      return result;
    }

    const recipeServings = Number(recipe.servings);
    const selectedServings = Number(servings);

    if (
      !Number.isFinite(recipeServings) ||
      recipeServings <= 0 ||
      !Number.isFinite(selectedServings) ||
      selectedServings <= 0
    ) {
      return result;
    }

    // Quy đổi nguyên liệu theo khẩu phần đã chọn
    const ratio = selectedServings / recipeServings;

    recipe.ingredients.forEach((ingredient) => {
      const name =
        typeof ingredient?.name === 'string'
          ? ingredient.name.trim()
          : '';

      const unit =
        typeof ingredient?.unit === 'string'
          ? ingredient.unit.trim()
          : '';

      const baseQuantity = Number(ingredient?.quantity);

      if (!name || !Number.isFinite(baseQuantity)) {
        return;
      }

      const quantity = baseQuantity * ratio;

      // Tìm nguyên liệu trùng cả tên và đơn vị
      const existing = result.find(
        (item) => item.name === name && item.unit === unit
      );

      if (existing) {
        existing.quantity += quantity;
      } else {
        result.push({ name, unit, quantity });
      }
    });

    return result;
  }, []);

  // Làm tròn 2 chữ số và sắp xếp theo tên
  return mergedItems
    .map(({ name, unit, quantity }) => ({
      name,
      unit,
      quantity: Number(quantity.toFixed(2)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
};