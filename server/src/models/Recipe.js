import mongoose from 'mongoose';

const { Schema } = mongoose;

const ingredientSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, lowercase: true, maxlength: 60 },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: '', trim: true, maxlength: 20 },
  },
  { _id: false }
);

const stepSchema = new Schema(
  {
    content: { type: String, required: true, trim: true, maxlength: 1000 },
    imageUrl: { type: String, default: '' },
  },
  { _id: false }
);

const recipeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    cookTimeMinutes: { type: Number, required: true, min: 1, max: 1440 },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    servings: { type: Number, default: 2, min: 1, max: 50 },
    coverImageUrl: { type: String, default: '' },
    ingredients: { type: [ingredientSchema], default: [] },
    steps: { type: [stepSchema], default: [] },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectReason: { type: String, default: '' },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

recipeSchema.index({ status: 1, createdAt: -1 });
recipeSchema.index({ 'ingredients.name': 1 });
recipeSchema.index({ authorId: 1 });
recipeSchema.index({ categoryId: 1 });

export default mongoose.model('Recipe', recipeSchema);
