/*
 * Sayt sozlamalari. Faqat shu faylni o'zgartirasiz.
 *
 * crmUrl  — Medical Hospital Group CRM tizimining manzili (oxirida "/" siz).
 *           Forma so'rovlari shu manzildagi /api/public/lead ga yuboriladi va
 *           CRM'ning Marketing bo'limida yangi lid bo'lib tushadi.
 *           Masalan: "https://crm.sizning-domen.uz"
 *           Bo'sh qoldirilsa, sayt CRM bilan bir manzilda deb olinadi.
 *
 * phone, phoneHref, address, hours, telegram, instagram — bo'sh qoldirsangiz,
 * saytda ko'rinmaydi. To'ldirsangiz, avtomatik chiqadi.
 */
window.CLINIC_CONFIG = {
  crmUrl: "https://medhos-crm.onrender.com",
  phone: "",          // masalan: "+998 90 123 45 67"
  address: "",        // masalan: "Toshkent sh., ... ko'chasi, 1-uy"
  hours: "",          // masalan: "Har kuni 08:00 – 20:00"
  telegram: "",       // masalan: "https://t.me/medicalhospitalgroup"
  instagram: "",      // masalan: "https://instagram.com/medicalhospitalgroup"
};
