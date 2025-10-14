// اسکریپت اضافه کردن منوی نمونه

async function addSampleMenu() {
  // ابتدا دسته‌بندی‌ها را اضافه کنیم
  const categories = [
    {
      name: 'غذاهای ایرانی',
      nameEn: 'Persian Food',
      description: 'غذاهای سنتی و اصیل ایرانی',
      priority: 1,
      isActive: true
    },
    {
      name: 'فست فود',
      nameEn: 'Fast Food',
      description: 'انواع ساندویچ، برگر و پیتزا',
      priority: 2,
      isActive: true
    },
    {
      name: 'نوشیدنی‌ها',
      nameEn: 'Beverages',
      description: 'نوشیدنی‌های گرم و سرد',
      priority: 3,
      isActive: true
    },
    {
      name: 'دسرها',
      nameEn: 'Desserts',
      description: 'انواع دسر و شیرینی',
      priority: 4,
      isActive: true
    }
  ];

  const createdCategories = [];
  
  for (const category of categories) {
    try {
      const response = await fetch('http://localhost:3000/api/menu/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(category)
      });
      
      const result = await response.json();
      if (result.success) {
        console.log(`✅ دسته‌بندی اضافه شد: ${category.name}`);
        createdCategories.push(result.data);
      } else {
        console.error(`❌ خطا در ${category.name}:`, result.error);
      }
    } catch (error) {
      console.error(`❌ خطای شبکه در ${category.name}:`, error);
    }
  }

  // حالا آیتم‌های منو را اضافه کنیم
  if (createdCategories.length === 0) {
    console.error('❌ هیچ دسته‌بندی ایجاد نشد');
    return;
  }

  const persianFoodCat = createdCategories.find(c => c.name === 'غذاهای ایرانی');
  const fastFoodCat = createdCategories.find(c => c.name === 'فست فود');
  const beverageCat = createdCategories.find(c => c.name === 'نوشیدنی‌ها');
  const dessertCat = createdCategories.find(c => c.name === 'دسرها');

  console.log('📂 دسته‌بندی‌های ایجاد شده:', createdCategories.map(c => c.name));

  const menuItems = [
    // غذاهای ایرانی
    {
      name: 'چلو کباب کوبیده',
      nameEn: 'Chelo Kabab Koobideh',
      description: 'دو سیخ کوبیده با برنج سفید، گوجه کبابی و سالاد',
      price: 180000,
      categoryId: persianFoodCat?.id,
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
      categoryId: persianFoodCat?.id,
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
      categoryId: persianFoodCat?.id,
      isAvailable: true,
      isSpecial: true,
      priority: 3,
      preparationTime: 30,
      ingredients: 'مرغ، پسته، انار، برنج'
    },
    
    // فست فود
    {
      name: 'چیزبرگر دابل',
      nameEn: 'Double Cheeseburger',
      description: 'برگر دو طبقه با پنیر چدار و سس مخصوص',
      price: 120000,
      categoryId: fastFoodCat?.id,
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
      categoryId: fastFoodCat?.id,
      isAvailable: true,
      isSpecial: true,
      priority: 2,
      preparationTime: 20,
      ingredients: 'خمیر پیتزا، سس گوجه، پپرونی، پنیر موزارلا'
    },
    {
      name: 'ساندویچ کلاب',
      nameEn: 'Club Sandwich',
      description: 'ساندویچ سه طبقه با مرغ، بیکن و سبزیجات',
      price: 95000,
      categoryId: fastFoodCat?.id,
      isAvailable: true,
      isSpecial: false,
      priority: 3,
      preparationTime: 12,
      ingredients: 'نان تست، مرغ، بیکن، کاهو، گوجه'
    },
    
    // نوشیدنی‌ها
    {
      name: 'دوغ سنتی',
      nameEn: 'Traditional Doogh',
      description: 'دوغ خانگی با نعنا و گل گاوزبان',
      price: 25000,
      categoryId: beverageCat?.id,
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
      categoryId: beverageCat?.id,
      isAvailable: true,
      isSpecial: false,
      priority: 2,
      preparationTime: 5,
      ingredients: 'چای سیاه، شکر، نبات'
    },
    {
      name: 'آب انار طبیعی',
      nameEn: 'Fresh Pomegranate Juice',
      description: 'آب انار تازه و طبیعی',
      price: 45000,
      categoryId: beverageCat?.id,
      isAvailable: true,
      isSpecial: true,
      priority: 3,
      preparationTime: 8,
      ingredients: 'انار تازه'
    },
    
    // دسرها
    {
      name: 'فالوده شیرازی',
      nameEn: 'Shirazi Faloodeh',
      description: 'فالوده سنتی با آب لیمو و گلاب',
      price: 35000,
      categoryId: dessertCat?.id,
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
      categoryId: dessertCat?.id,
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
addSampleMenu().then(() => {
  console.log('🎉 منوی نمونه با موفقیت اضافه شد!');
}).catch(error => {
  console.error('❌ خطا در اضافه کردن منو:', error);
});