import React from 'react'
import { Helmet } from 'react-helmet-async'
import PageLayout from '../components/layout/PageLayout'

export default function TermsConditions() {
  return (
    <PageLayout>
      <Helmet>
        <title>Terms & Conditions – ClothHouse</title>
        <meta name="description" content="Read ClothHouse's terms and conditions for shopping on our Pakistani women's clothing store." />
      </Helmet>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="font-serif text-4xl text-dark-text mb-3">Terms & Conditions</h1>
        <p className="font-sans text-sm text-dark-text/40 mb-10">Last updated: July 2026</p>
        <div className="space-y-8 font-sans text-sm text-dark-text/65 leading-loose">
          <section>
            <h2 className="font-serif text-xl text-dark-text mb-3">Acceptance of Terms</h2>
            <p>By using the ClothHouse website and placing orders, you agree to these terms and conditions. If you do not agree, please do not use our services.</p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-dark-text mb-3">Products & Pricing</h2>
            <p>All prices are displayed in Pakistani Rupees (PKR). Prices may change without prior notice. Product colours may vary slightly from screen images due to monitor settings and fabric photography. We reserve the right to cancel orders at our discretion.</p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-dark-text mb-3">Orders & Payments</h2>
            <p>Orders are confirmed after payment verification. For digital payments (JazzCash, Easypaisa), your order will be processed after the payment screenshot is verified by our team. Cash on Delivery orders are confirmed immediately.</p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-dark-text mb-3">Size & Fit</h2>
            <p>Please refer to our size guide on each product page before placing your order. ClothHouse is not responsible for incorrect size selection. For custom sizing requests, please contact us before placing your order.</p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-dark-text mb-3">Intellectual Property</h2>
            <p>All content on this website including product images, descriptions, brand elements, and design are the property of ClothHouse and may not be reproduced, distributed, or used without written permission.</p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-dark-text mb-3">Limitation of Liability</h2>
            <p>ClothHouse is not liable for any indirect, incidental, or consequential damages. Our maximum liability for any order is limited to the purchase price of that order.</p>
          </section>
        </div>
      </div>
    </PageLayout>
  )
}
