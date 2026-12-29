import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export function AboutPage() {
  return <main className="page-wrap info-page"><span className="eyebrow">Our Heritage</span><h1 className="page-title">Rooted in Assam. Made for Generations.</h1><div className="about-layout"><img src="/images/hero-mekhela.jpg" alt="Traditional Assamese silk drape" loading="lazy" /><div><p>Every thread tells a story. ABHIPRAY brings you closer to the rich textile heritage of Assam, celebrating traditional craftsmanship through timeless clothing.</p><p>Working alongside master weavers from Sualkuchi and Upper Assam, each Mekhela Sador and silk drape honours centuries-old taat xaal techniques and sacred Assamese motifs.</p><p>Our collections celebrate Muga, Pat and Eri silks, Assamese sarees, traditional blouses, ethnic kurtis and handcrafted accessories.</p><Link className="button-primary" to="/shop">Explore the Collection</Link></div></div></main>
}

export function ContactPage() {
  const [values, setValues] = useState({ name: '', email: '', subject: '', message: '' })
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true); setError(''); setFeedback('')
    if (!supabase) {
      setError('Contact form delivery is unavailable until Supabase is configured.')
      setBusy(false)
      return
    }
    const { error: saveError } = await supabase.from('contact_messages').insert(values)
    if (saveError) setError(saveError.message)
    else { setFeedback('Thank you. Your message has been received.'); setValues({ name: '', email: '', subject: '', message: '' }) }
    setBusy(false)
  }
  return <main className="page-wrap info-page"><span className="eyebrow">We are here to help</span><h1 className="page-title">Contact ABHIPRAY</h1><p>For questions about our handloom collections, an existing order, or a return request, send our team a message.</p>
    <form className="contact-form" onSubmit={submit}><label className="form-label">Your Name<input className="form-control" required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} /></label><label className="form-label">Email Address<input className="form-control" required type="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></label><label className="form-label">Subject<input className="form-control" required value={values.subject} onChange={(event) => setValues({ ...values, subject: event.target.value })} /></label><label className="form-label">Message<textarea className="form-control" required rows={6} value={values.message} onChange={(event) => setValues({ ...values, message: event.target.value })} /></label><button className="button-primary" disabled={busy}>{busy ? 'Sending…' : 'Send Message'}</button>{feedback && <p className="notice" role="status">{feedback}</p>}{error && <p className="error-text" role="alert">{error}</p>}</form>
  </main>
}

const policies = {
  'privacy-policy': {
    title: 'Privacy Policy',
    sections: [
      ['Information we collect', 'Account and checkout information is used to provide customer support, fulfil orders and maintain your account. Payment card details must be handled only by the configured payment provider; ABHIPRAY does not store raw card details.'],
      ['How information is used', 'Order, delivery and contact details are used for fulfilment and service communications. Newsletter subscriptions are optional and can be removed by contacting the store.'],
      ['Your choices', 'You may request access, correction or deletion of your account data through customer support. This policy requires review and completion with the business contact and retention details before launch.'],
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    sections: [
      ['Orders', 'Product availability, handloom variations and order acceptance are subject to confirmation by ABHIPRAY. Prices and stock must be confirmed at order submission.'],
      ['Payments', 'Online orders must not be treated as paid until the configured payment provider has verified payment on the server. Cash on Delivery is available only in configured eligible regions.'],
      ['Before launch', 'The supplied design files do not include complete legal terms, business registration details, grievance contact or governing-jurisdiction language. These terms are a draft and require owner/legal review before publication.'],
    ],
  },
  'shipping-policy': {
    title: 'Shipping Policy',
    sections: [
      ['Insured delivery', 'The design reference advertises complimentary insured shipping across India on orders above ₹5,000. The checkout reference also shows standard insured delivery and an express option. Actual carrier timelines, serviceable PIN codes and final shipping charges must be configured by the store.'],
      ['Order tracking', 'Tracking information is shown in the customer account when shipment data is provided by the configured fulfilment workflow.'],
      ['Before launch', 'Delivery estimates and carrier commitments need confirmation for each serviceable region.'],
    ],
  },
  'return-policy': {
    title: 'Return Policy',
    sections: [
      ['Handloom products', 'The supplied HTML requests return and refund functionality but does not define eligibility windows, condition requirements, exchange rules or refund timelines. No return entitlement is assumed by this storefront.'],
      ['Requesting help', 'Signed-in customers can submit a return request from My Account. Requests remain subject to the store’s published policy and administrator review.'],
      ['Before launch', 'ABHIPRAY must supply approved return, exchange, cancellation and refund terms before accepting production orders.'],
    ],
  },
}

export function PolicyPage() {
  const slug = window.location.pathname.slice(1).replace(/\/$/, '')
  const policy = policies[slug]
  if (!policy) return <main className="page-wrap"><h1 className="page-title">Page not found</h1><Link to="/">Return home</Link></main>
  return <main className="page-wrap info-page policy-page"><span className="eyebrow">ABHIPRAY Customer Care</span><h1 className="page-title">{policy.title}</h1>{policy.sections.map(([title, copy]) => <section key={title}><h2>{title}</h2><p>{copy}</p></section>)}<p className="notice">Some business, legal and fulfilment details were not included in the supplied designs and require approval before production use.</p></main>
}
