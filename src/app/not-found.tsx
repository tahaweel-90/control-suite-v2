export default function NotFound() {
  return (
    <main className="min-h-screen grid place-items-center p-8">
      <div className="text-center space-y-2">
        <div className="text-3xl font-bold">الصفحة غير موجودة</div>
        <p className="text-gray-500">تأكد من صحة الرابط أو عد إلى لوحة التحكم.</p>
        <a href="/dashboard" className="inline-block rounded-xl border bg-white px-4 py-2 text-sm hover:bg-gray-50">
          الرجوع
        </a>
      </div>
    </main>
  );
}
