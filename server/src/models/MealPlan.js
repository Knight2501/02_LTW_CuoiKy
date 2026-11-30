import mongoose from 'mongoose';

const { Schema } = mongoose;

const itemSchema = new Schema(
  {
    day: { type: Number, required: true, min: 0, max: 6 }, // 0 = Thứ Hai ... 6 = Chủ Nhật
    meal: { type: String, enum: ['breakfast', 'lunch', 'dinner'], required: true },
    recipeId: { type: Schema.Types.ObjectId, ref: 'Recipe', required: true },
    servings: { type: Number, default: 1, min: 1, max: 50 },
  },
  { _id: false }
);

const mealPlanSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    weekStart: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // ngày Thứ Hai, "YYYY-MM-DD"
    items: { type: [itemSchema], default: [] },
  },
  { timestamps: true }
);

mealPlanSchema.index({ userId: 1, weekStart: 1 }, { unique: true });

export default mongoose.model('MealPlan', mealPlanSchema);
