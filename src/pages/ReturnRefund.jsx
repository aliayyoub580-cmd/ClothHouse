import React from 'react'
import { Helmet } from 'react-helmet-async'
import PageLayout from '../components/layout/PageLayout'

export default function ReturnRefund() {
  return (
    <PageLayout>
      <Helmet>
        <title>Return & Exchange Policy – ClothHouse</title>
        <meta name="description" content="Read ClothHouse's return and exchange policy for Pakistani women's clothing." />
      </Helmet>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="font-serif text-4xl text-dark-text mb-3">Return & Exchange Policy</h1>
        <p className="font-sans text-sm text-dark-text/40 mb-10">Last updated: July 2026</p>
        <div className="space-y-8">
          {[
            {
              title: 'Exchange Eligibility',
              content: 'We accept exchanges within 7 days of delivery for unstitched suits in original, unused condition with original packaging. Stitched suits may be exchanged for sizing issues within 48 hours of delivery, provided the item is unworn and in original condition.',
            },
            {
              title: 'How to Request an Exchange',
              content: 'Contact us on WhatsApp (+92 300 1234567) with your order number, photos of the item, and your reason for exchange. Our team will respond within 24 hours to arrange the exchange process.',
            },
            {
              title: 'Refund Policy',
              content: 'Refunds are issued only for defective or incorrectly shipped items. Approved refunds are processed within 5–7 business days to the original payment method. For Cash on Delivery orders, refunds are processed via bank transfer or JazzCash/Easypaisa.',
            },
            {
              title: 'Non-Returnable Items',
              content: 'Stitched suits (unless defective), items marked as "Final Sale", customized or altered items, and items without original tags or packaging cannot be returned or exchanged.',
            },
            {
              title: 'Damaged or Incorrect Items',
              content: 'If you receive a damaged, defective, or incorrect item, please contact us within 48 hours of delivery with clear photos. We will arrange a free replacement or full refund.',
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
