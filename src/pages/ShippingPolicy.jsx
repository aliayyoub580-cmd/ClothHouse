import React from 'react'
import { Helmet } from 'react-helmet-async'
import PageLayout from '../components/layout/PageLayout'

export default function ShippingPolicy() {
  return (
    <PageLayout>
      <Helmet>
        <title>Shipping Policy – ClothHouse</title>
        <meta name="description" content="Learn about ClothHouse's shipping options, delivery timeframes, and courier partners for Pakistan-wide delivery." />
      </Helmet>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="font-serif text-4xl text-dark-text mb-3">Shipping Policy</h1>
        <p className="font-sans text-sm text-dark-text/40 mb-10">Last updated: July 2026</p>
        <div className="space-y-8">
          {[
            {
              title: 'Delivery Options',
              content: 'We offer three delivery options: PostEx (Rs. 220 — 5–7 business days), M&P Courier (Rs. 280 — 4–5 business days), and TCS Express (Rs. 350 — 3–4 business days). You can select your preferred courier at checkout and your order total will update immediately.',
            },
            {
              title: 'Order Processing',
              content: 'Orders are processed within 1 business day after payment confirmation. For digital payments (JazzCash, Easypaisa), processing begins after your payment screenshot is verified. For Cash on Delivery orders, processing begins immediately.',
            },
            {
              title: 'Nationwide Coverage',
              content: 'We deliver to all cities and towns across Pakistan including Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Quetta, Multan, Faisalabad, and remote areas. Delivery to remote areas may take an additional 1–2 days.',
            },
            {
              title: 'Order Tracking',
              content: 'Once your order is dispatched, you will receive a tracking number via WhatsApp. You can also track your order using the Track Order page on our website. Contact us if you have not received tracking information within 24 hours of dispatch.',
            },
            {
              title: 'Delivery Delays',
              content: 'While we strive to meet all estimated delivery times, delays may occur due to weather conditions, courier issues, or public holidays. ClothHouse is not responsible for delays caused by the courier company after dispatch.',
            },
          ].map(s => (
            <section key={s.title}>
              <h2 className="font-serif text-xl text-dark-text mb-3">{s.title}</h2>
              <p className="font-sans text-sm text-dark-text/65 leading-loose">{s.content}</p>
            </section>
          ))}
        </div>
      </div>
    </PageLayout>
  )
}
