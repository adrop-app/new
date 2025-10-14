// اسکریپت ساده برای اضافه کردن آیتم‌های منو

async function addSimpleMenu() {
  // ابتدا دسته‌بندی‌ها را دریافت کنیم
  const categoriesResponse = await fetch('http://localhost:3000/api/menu/categories');
  const categoriesResult = await categoriesResponse.json();
  
  if (!categoriesResult.success || categoriesResult.categories.length === 0) {
    console.log('❌ دسته‌بندی‌ها یافت نشدند');
    return;
  }
  
  const categories = categoriesResult.categories;
  console.log('📂 دسته‌بندی‌های موجود:', categories.length);
  
  // استفاده از اولین دسته‌بندی‌ها
  const categoryId1 = categories[0]?.id;
  const categoryId2 = categories[1]?.id;
  const categoryId3 = categories[2]?.id;
  const categoryId4 = categories[3]?.id;

  const menuItems = [
    {
      name: 'چلو کباب کوبیده',
      nameEn: 'Chelo Kabab Koobideh',
      description: 'دو سیخ کوبیده با برنج سفید، گوجه کبابی و سالاد',
      price: 180000,
      categoryId: categoryId1,
      isAvailable: true,
      isSpecial: true,
      priority: 1,
      preparationTime: 25,
      ingredients: 'گوشت چرخ کرده، برنج، گوجه، پیاز'
    },
    {
      name: 'قورمه سبزی',
      nameEn: 'Ghormeh Sabzi',
      description: 'خورش سنتی ایرانی با سبزی‌های معطر و لوبیا قرمز',
      price: 150000,
      categoryId: categoryId1,
      isAvailable: true,
      isSpecial: false,
      priority: 2,
      preparationTime: 20,
      ingredients: 'گوشت، سبزی قورمه، لوبیا قرمز، برنج'
    },
    {
      name: 'فسنجان',
      nameEn: 'Fesenjan',
      description: 'خورش مرغ با پسته و انار',
      price: 170000,
      categoryId: categoryId1,
      isAvailable: true,
      isSpecial: true,
      priority: 3,
      preparationTime: 30,
      ingredients: 'مرغ، پسته، انار، برنج'
    },
    {
      name: 'چیزبرگر دابل',
      nameEn: 'Double Cheeseburger',
      description: 'برگر دو طبقه با پنیر چدار و سس مخصوص',
      price: 120000,
      categoryId: categoryId2,
      isAvailable: true,
      isSpecial: false,
      priority: 1,
      preparationTime: 15,
      ingredients: 'نان برگر، گوشت، پنیر چدار، خیارشور، پیاز'
    },
    {
      name: 'پیتزا پپرونی',
      nameEn: 'Pepperoni Pizza',
      description: 'پیتزا کلاسیک با پپرونی و پنیر موزارلا',
      price: 200000,
      categoryId: categoryId2,
      isAvailable: true,
      isSpecial: true,
      priority: 2,
      preparationTime: 20,
      ingredients: 'خمیر پیتزا، سس گوجه، پپرونی، پنیر موزارلا'
    },
    {
      name: 'دوغ سنتی',
      nameEn: 'Traditional Doogh',
      description: 'دوغ خانگی با نعنا و گل گاوزبان',
      price: 25000,
      categoryId: categoryId3,
      isAvailable: true,
      isSpecial: false,
      priority: 1,
      preparationTime: 3,
      ingredients: 'ماست، نعنا، نمک، آب گازدار'
    },
    {
      name: 'چای سنتی',
      nameEn: 'Traditional Tea',
      description: 'چای سیاه ایرانی با شکر و نبات',
      price: 15000,
      categoryId: categoryId3,
      isAvailable: true,
      isSpecial: false,
      priority: 2,
      preparationTime: 5,
      ingredients: 'چای سیاه، شکر، نبات'
    },
    {
      name: 'فالوده شیرازی',
      nameEn: 'Shirazi Faloodeh',
      description: 'فالوده سنتی با آب لیمو و گلاب',
      price: 35000,
      categoryId: categoryId4,
      isAvailable: true,
      isSpecial: false,
      priority: 1,
      preparationTime: 10,
      ingredients: 'نشاسته، آب لیمو، گلاب، شکر'
    },
    {
      name: 'بستنی زعفرانی',
      nameEn: 'Saffron Ice Cream',
      description: 'بستنی سنتی با زعفران و پسته',
      price: 55000,
      categoryId: categoryId4,
      isAvailable: true,
      isSpecial: true,
      priority: 2,
      preparationTime: 5,
      ingredients: 'شیر، زعفران، پسته، شکر'
    }
  ];

  for (const item of menuItems) {
    try {
      const response = await fetch('http://localhost:3000/api/menu/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item)
      });
      
      const result = await response.json();
      if (result.success) {
        console.log(`✅ آیتم منو اضافه شد: ${item.name} - ${item.price.toLocaleString()} تومان`);
      } else {
        console.error(`❌ خطا در ${item.name}:`, result.error);
      }
    } catch (error) {
      console.error(`❌ خطای شبکه در ${item.name}:`, error);
    }
  }
}

// اجرای اسکریپت
addSimpleMenu().then(() => {
  console.log('🎉 منوی نمونه با موفقیت اضافه شد!');
}).catch(error => {
  console.error('❌ خطا در اضافه کردن منو:', error);
});