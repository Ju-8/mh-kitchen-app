'use server'

import * as webpush from 'web-push'
import { supabase } from './supabase'

// إعداد مفاتيح VAPID
webpush.setVapidDetails(
  'mailto:j10537551@gmail.com', // ضع بريدك الإلكتروني هنا
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

// دالة لإرسال الإشعارات للطلبات القادمة
export async function sendUpcomingOrderNotifications() {
  try {
    // 1. جلب جميع اشتراكات الإشعارات المحفوظة
    const { data: subscriptions, error: subError } = await supabase
      .from('push_subscriptions')
      .select('subscription')

    if (subError || !subscriptions || subscriptions.length === 0) {
      return { success: false, message: 'لا توجد اشتراكات إشعارات مسجلة.' }
    }

    // 2. حساب الطلبات التي باقي لها 3 أيام أو أقل (نفس المنطق الذي استخدمناه في الصفحة الرئيسية)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { data: orders, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .not('delivery_date', 'is', null) // فقط الطلبات التي لها تاريخ تسليم

    if (orderError || !orders) {
      return { success: false, message: 'حدث خطأ في جلب الطلبات.' }
    }

    const upcomingOrders = orders.filter((order) => {
      const deliveryDate = new Date(order.delivery_date)
      const diffTime = deliveryDate.getTime() - today.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays >= 0 && diffDays <= 3
    })

    if (upcomingOrders.length === 0) {
      return { success: true, message: 'لا توجد طلبات قادمة تحتاج إلى تنبيه.' }
    }

    // 3. تجهيز نص الإشعار
    const orderNames = upcomingOrders.map(o => o.customer_name).join('، ')
    const payload = JSON.stringify({
      title: '⚠️ تنبيه: طلبات قادمة!',
      body: `لديك ${upcomingOrders.length} طلب(ات) مطلوبة قريباً: ${orderNames}`,
      icon: '/logo.png',
    })

    // 4. إرسال الإشعار لكل الاشتراكات
    let sentCount = 0
    for (const sub of subscriptions) {
      try {
        await webpush.sendNotification(sub.subscription, payload)
        sentCount++
      } catch (err) {
        console.error('فشل إرسال الإشعار لهذا الاشتراك:', err)
        // إذا كان الاشتراك منتهي الصلاحية، يمكن حذفه من قاعدة البيانات
      }
    }

    return { success: true, message: `تم إرسال الإشعارات بنجاح إلى ${sentCount} جهاز.` }

  } catch (error) {
    console.error('خطأ عام في إرسال الإشعارات:', error)
    return { success: false, message: 'حدث خطأ غير متوقع.' }
  }
}