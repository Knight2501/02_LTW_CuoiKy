// server/src/seeds/recipes.seed.js
import Recipe from '../models/Recipe.js';

const recipes = [
  { title: 'Trứng chiên hành lá', description: 'Món ăn nhanh, dễ làm cho bữa cơm gia đình.', category: 3, author: 1, time: 10, difficulty: 'easy', servings: 2, status: 'approved', ingredients: [['trứng gà', 3, 'quả'], ['hành lá', 2, 'nhánh'], ['nước mắm', 1, 'muỗng cà phê'], ['dầu ăn', 10, 'ml']], steps: ['Đập trứng, thêm nước mắm và hành lá thái nhỏ rồi đánh đều.', 'Làm nóng chảo với dầu ăn, đổ trứng vào chiên vàng hai mặt.'] },
  { title: 'Canh cà chua trứng', description: 'Bát canh thanh nhẹ, phù hợp cho bữa cơm hằng ngày.', category: 1, author: 2, time: 20, difficulty: 'easy', servings: 3, status: 'approved', ingredients: [['trứng gà', 2, 'quả'], ['cà chua', 2, 'quả'], ['hành lá', 2, 'nhánh'], ['muối', 2, 'g']], steps: ['Rửa sạch cà chua, bổ múi cau và thái nhỏ hành lá.', 'Đun sôi nước, cho cà chua vào nấu mềm.', 'Đánh trứng rồi rót từ từ vào nồi, nêm muối và thêm hành lá.'] },
  { title: 'Đậu phụ sốt cà chua', description: 'Đậu phụ mềm kết hợp sốt cà chua đậm đà.', category: 1, author: 1, time: 25, difficulty: 'easy', servings: 2, status: 'approved', ingredients: [['đậu phụ', 300, 'g'], ['cà chua', 3, 'quả'], ['hành lá', 2, 'nhánh'], ['tỏi', 2, 'nhánh'], ['dầu ăn', 15, 'ml']], steps: ['Cắt đậu phụ thành miếng vừa ăn và chiên vàng nhẹ.', 'Phi thơm tỏi, cho cà chua vào đảo đến khi mềm.', 'Thêm đậu phụ, nêm gia vị và đun nhỏ lửa.'] },
  { title: 'Thịt ba chỉ rang cháy cạnh', description: 'Thịt rang thơm, ăn cùng cơm nóng.', category: 3, author: 2, time: 35, difficulty: 'medium', servings: 3, status: 'approved', ingredients: [['thịt ba chỉ', 400, 'g'], ['hành tây', 1, 'củ'], ['nước mắm', 2, 'muỗng canh'], ['đường', 1, 'muỗng cà phê']], steps: ['Thịt ba chỉ rửa sạch, thái miếng vừa ăn.', 'Rang thịt trên chảo đến khi xém cạnh và ra bớt mỡ.', 'Thêm nước mắm, đường và đảo đều đến khi thịt có màu đẹp.'] },
  { title: 'Thịt bò xào hành tây', description: 'Thịt bò mềm xào nhanh cùng hành tây.', category: 2, author: 1, time: 20, difficulty: 'medium', servings: 2, status: 'approved', ingredients: [['thịt bò', 250, 'g'], ['hành tây', 1, 'củ'], ['tỏi', 2, 'nhánh'], ['dầu ăn', 10, 'ml']], steps: ['Thịt bò thái mỏng, hành tây thái múi cau.', 'Phi thơm tỏi, cho thịt bò vào xào nhanh.', 'Thêm hành tây, nêm gia vị và đảo vừa chín.'] },
  { title: 'Rau muống xào tỏi', description: 'Món rau xanh quen thuộc, chế biến đơn giản.', category: 2, author: 2, time: 15, difficulty: 'easy', servings: 2, status: 'approved', ingredients: [['rau muống', 300, 'g'], ['tỏi', 3, 'nhánh'], ['dầu ăn', 15, 'ml'], ['muối', 2, 'g']], steps: ['Nhặt rau muống, rửa sạch và để ráo.', 'Phi thơm tỏi, cho rau vào xào trên lửa lớn.', 'Nêm muối vừa ăn và đảo đến khi rau chín.'] },
  { title: 'Cá basa kho gừng', description: 'Cá kho thơm mùi gừng, dùng với cơm trắng.', category: 3, author: 1, time: 40, difficulty: 'medium', servings: 3, status: 'approved', ingredients: [['cá basa', 500, 'g'], ['gừng', 20, 'g'], ['nước mắm', 2, 'muỗng canh'], ['đường', 1, 'muỗng cà phê']], steps: ['Cá basa làm sạch, cắt khúc và ướp gia vị.', 'Gừng thái sợi, xếp cùng cá vào nồi.', 'Kho nhỏ lửa đến khi cá thấm gia vị.'] },
  { title: 'Bí đỏ nấu canh', description: 'Canh bí đỏ mềm ngọt, dễ ăn.', category: 1, author: 2, time: 25, difficulty: 'easy', servings: 3, status: 'approved', ingredients: [['bí đỏ', 400, 'g'], ['hành lá', 2, 'nhánh'], ['muối', 3, 'g']], steps: ['Bí đỏ gọt vỏ, bỏ hạt và cắt miếng.', 'Đun nước sôi, cho bí đỏ vào nấu mềm.', 'Nêm muối và thêm hành lá trước khi tắt bếp.'] },
  { title: 'Bánh kếp bột mì', description: 'Bánh áp chảo đơn giản cho bữa sáng.', category: 4, author: 1, time: 20, difficulty: 'easy', servings: 2, status: 'approved', ingredients: [['bột mì', 150, 'g'], ['trứng gà', 1, 'quả'], ['đường', 15, 'g']], steps: ['Trộn bột mì, trứng, đường và một ít nước đến khi mịn.', 'Làm nóng chảo chống dính, đổ một lớp bột mỏng.', 'Áp chảo hai mặt bánh đến khi vàng.'] },
  { title: 'Cơm chiên trứng', description: 'Tận dụng cơm nguội để làm món ăn nhanh.', category: 3, author: 2, time: 15, difficulty: 'easy', servings: 2, status: 'pending', ingredients: [['gạo', 300, 'g'], ['trứng gà', 2, 'quả'], ['hành lá', 2, 'nhánh'], ['dầu ăn', 15, 'ml']], steps: ['Nấu cơm và để nguội.', 'Đánh trứng, chiên sơ rồi cho cơm vào đảo tơi.', 'Nêm gia vị, thêm hành lá và đảo đều.'] },
  { title: 'Chè bí đỏ', description: 'Món tráng miệng ngọt dịu.', category: 4, author: 1, time: 35, difficulty: 'medium', servings: 4, status: 'pending', ingredients: [['bí đỏ', 400, 'g'], ['đường', 60, 'g'], ['gừng', 10, 'g']], steps: ['Bí đỏ gọt vỏ, hấp chín rồi nghiền mịn.', 'Nấu bí đỏ cùng nước và đường đến khi sánh.', 'Thêm gừng thái sợi và dùng nóng hoặc lạnh.'] },
  { title: 'Bánh mì chiên giòn', description: 'Thử nghiệm món ăn nhẹ buổi chiều.', category: 3, author: 2, time: 18, difficulty: 'easy', servings: 2, status: 'rejected', rejectReason: 'Thiếu hướng dẫn chi tiết và định lượng nguyên liệu.', ingredients: [['bột mì', 100, 'g'], ['trứng gà', 1, 'quả'], ['đường', 10, 'g']], steps: ['Trộn nguyên liệu thành hỗn hợp.', 'Chiên hỗn hợp trên chảo nóng.'] },
];

export const seedRecipes = async (ctx) => {
  const docs = recipes.map((item) => ({
    title: item.title,
    description: item.description,
    categoryId: ctx.categories[item.category - 1]._id,
    authorId: ctx.users[item.author]._id,
    cookTimeMinutes: item.time,
    difficulty: item.difficulty,
    servings: item.servings,
    coverImageUrl: '',
    ingredients: item.ingredients.map(([name, quantity, unit]) => ({ name, quantity, unit })),
    steps: item.steps.map((content) => ({ content, imageUrl: '' })),
    status: item.status,
    rejectReason: item.rejectReason ?? '',
  }));
  return Recipe.insertMany(docs);
};
