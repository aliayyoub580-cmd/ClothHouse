import React from 'react'
import { Helmet } from 'react-helmet-async'
import PageLayout from '../components/layout/PageLayout'

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="font-serif text-xl text-dark-text mb-3">{title}</h2>
    <div className="font-sans text-sm text-dark-text/65 leading-loose space-y-2">{children}</div>
  </div>
)

export default function PrivacyPolicy() {
  return (
    <PageLayout>
      <Helmet>
        <title>Privacy Policy – ClothHouse</title>
        <meta name="description" content="Read ClothHouse's privacy policy to understand how we collect and use your personal information." />
      </Helmet>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="font-serif text-4xl text-dark-text mb-3">Privacy Policy</h1>
        <p className="font-sans text-sm text-dark-text/40 mb-10">Last updated: July 2026</p>
        <Section title="Information We Collect">
          <p>We collect your name, phone number, delivery address, email address, and payment information when you place an order with ClothHouse. We also collect general usage data to help us improve our website experience.</p>
        </Section>
        <Section title="How We Use Your Information">
          <p>Your personal information is used solely to process your orders, communicate delivery updates, and provide customer support. We do not sell, rent, or share your personal information with third parties for marketing purposes.</p>
        </Section>
        <Section title="Data Security">
          <p>We implement appropriate security measures to protect your personal information. Payment screenshots are stored securely and are only accessible to authorized ClothHouse staff for payment verification purposes.</p>
        </Section>
        <Section title="Cookies">
          <p>We use cookies to maintain your shopping cart, remember your preferences, and improve your browsing experience. You may disable cookies in your browser settings, though this may affect some site functionality.</p>
        </Section>
        <Section title="Your Rights">
          <p>You may request access to, correction of, or deletion of your personal data at any time by contacting us. We will respond to all requests within 7 business days.</p>
        </Section>
        <Section title="Contact Us">
          <p>For any privacy-related concerns, please contact us at hello@clothhouse.pk or WhatsApp +92 300 1234567.</p>
        </Section>
      </div>
    </PageLayout>
  )
}
