// اسکریپت اضافه کردن تنظیمات اولیه AI

async function addInitialSettings() {
  const settings = {
    isEnabled: true,
    defaultLanguage: 'fa',
    responseStyle: 'friendly',
    responseLength: 'medium',
    enableOrdering: true,
    enableReservation: true,
    useEmoji: true,
    supportedLanguages: JSON.stringify(['fa', 'en']),
    systemPrompt: 'شما دستیار هوشمند رستوران A-DROP هستید. به صورت دوستانه و مفید پاسخ دهید.',
    fallbackMessage: 'متاسفانه در حال حاضر نمی‌توانم کمکتان کنم. لطفاً با پشتیبانی تماس بگیرید.'
  };

  try {
    const response = await fetch('http://localhost:3000/api/ai/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(settings)
    });
    
    const result = await response.json();
    if (result.success) {
      console.log('✅ تنظیمات AI با موفقیت اضافه شد');
    } else {
      console.error('❌ خطا در اضافه کردن تنظیمات:', result.error);
    }
  } catch (error) {
    console.error('❌ خطای شبکه:', error);
  }
}

// اجرای اسکریپت
addInitialSettings().then(() => {
  console.log('🎉 تنظیمات اولیه AI تکمیل شد!');
}).catch(error => {
  console.error('❌ خطا:', error);
});