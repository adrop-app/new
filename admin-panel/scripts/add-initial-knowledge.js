// اسکریپت اضافه کردن دانش اولیه AI

async function addInitialKnowledge() {
  const knowledgeItems = [
    {
      type: 'restaurant_info',
      title: 'اطلاعات اصلی رستوران',
      data: {
        name: 'رستوران A-DROP',
        description: 'رستوران مدرن با غذاهای ایرانی و بین‌المللی',
        phone: '021-12345678',
        address: 'تهران، خیابان ولیعصر، پلاک 123',
        website: 'https://a-drop.com'
      },
      language: 'fa',
      isActive: true,
      priority: 10,
      version: '1.0'
    },
    {
      type: 'restaurant_info',
      title: 'ساعت کاری',
      data: {
        content: 'رستوران A-DROP: شنبه تا پنج‌شنبه از ساعت 12 تا 23، جمعه‌ها از ساعت 14 تا 23'
      },
      language: 'fa',
      isActive: true,
      priority: 9,
      version: '1.0'
    },
    {
      type: 'policies',
      title: 'خدمات تحویل',
      data: {
        content: 'تحویل غذا در شعاع 5 کیلومتری رستوران رایگان است. زمان تحویل بین 30 تا 45 دقیقه می‌باشد.'
      },
      language: 'fa',
      isActive: true,
      priority: 8,
      version: '1.0'
    },
    {
      type: 'faq',
      title: 'روش‌های پرداخت',
      data: {
        content: 'ما پرداخت نقدی، کارت بانکی و پرداخت آنلاین (درگاه بانک) قبول می‌کنیم.'
      },
      language: 'fa',
      isActive: true,
      priority: 7,
      version: '1.0'
    },
    {
      type: 'ordering',
      title: 'راهنمای سفارش',
      data: {
        content: 'برای سفارش می‌توانید از سایت، تلفن یا حضور در رستوران اقدام کنید. حداقل مبلغ سفارش 50000 تومان است.'
      },
      language: 'fa',
      isActive: true,
      priority: 6,
      version: '1.0'
    },
    {
      type: 'reservation',
      title: 'راهنمای رزرو میز',
      data: {
        content: 'برای رزرو میز لطفاً حداقل 2 ساعت قبل از زمان مورد نظر با شماره 021-12345678 تماس بگیرید.'
      },
      language: 'fa',
      isActive: true,
      priority: 5,
      version: '1.0'
    }
  ];

  for (const item of knowledgeItems) {
    try {
      const response = await fetch('http://localhost:3000/api/ai/knowledge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item)
      });
      
      const result = await response.json();
      if (result.success) {
        console.log(`✅ اضافه شد: ${item.title}`);
      } else {
        console.error(`❌ خطا در ${item.title}:`, result.error);
      }
    } catch (error) {
      console.error(`❌ خطای شبکه در ${item.title}:`, error);
    }
  }
}

// اجرای اسکریپت
addInitialKnowledge().then(() => {
  console.log('🎉 تمام دانش‌های اولیه اضافه شدند!');
}).catch(error => {
  console.error('❌ خطا در اضافه کردن دانش‌ها:', error);
});