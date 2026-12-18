import { inquiryFormUrl, inquiryLinkKey, prefillInquiryCampaignLinks } from './inquiry-attribution.js?v=20261218-services';

const menuButton = document.querySelector('[data-menu-button]');
const navigation = document.querySelector('[data-nav]');

if (menuButton && navigation) {
  const menuLabel = menuButton.querySelector('.sr-only');

  const closeMenu = ({ returnFocus = false } = {}) => {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    if (menuLabel) menuLabel.textContent = 'Open navigation';
    if (returnFocus) menuButton.focus();
  };

  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    if (menuLabel) menuLabel.textContent = isOpen ? 'Close navigation' : 'Open navigation';
  });

  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      closeMenu({ returnFocus: true });
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1120 && navigation.classList.contains('is-open')) closeMenu();
  });
}

document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = new Date().getFullYear();
});

const taxCatchUpIntakeUrl = inquiryFormUrl;

const formEvents = new Map([
  ['https://form.jotform.com/262813581514053', { eventName: 'client_form_open', formType: 'combined_tax_organizer' }],
  [inquiryFormUrl, { eventName: 'lead_form_open', service: 'general' }],
  ['https://form.jotform.com/262352465883061', { eventName: 'document_upload_open', formType: 'tax_document_upload' }],
  ['https://form.jotform.com/262371528064053', { eventName: 'lead_form_open', service: 'michigan_llc_setup' }],
]);

const inferGeneralLeadService = (linkText) => {
  const text = linkText.toLowerCase();
  if (text.includes('$125') && text.includes('review')) return 'tax_catch_up_review';
  if (text.includes('bookkeeping') && text.includes('payroll')) return 'bookkeeping_payroll';
  if (text.includes('bookkeeping') || text.includes('books') || text.includes('cleanup')) return 'bookkeeping';
  if (text.includes('payroll')) return 'payroll';
  if (text.includes('amendment') || text.includes('amended')) return 'amended_return';
  if (text.includes('returning client') || text.includes('annual update')) return 'returning_client_update';
  if (text.includes('planning') || text.includes('estimated')) return 'tax_planning';
  if (text.includes('notice')) return 'notice_review';
  if (text.includes('prior-year') || text.includes('unfiled')) return 'prior_year_tax';
  if (text.includes('tax review')) return 'tax_review';
  if (text.includes('tax preparation')) return 'tax_preparation';
  if (text.includes('business')) return 'business_services';
  if (text.includes('phone call')) return 'phone_call';
  return 'general';
};

const sendAnalyticsEvent = (eventName, parameters) => {
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, {
    ...parameters,
    page_path: window.location.pathname,
    transport_type: 'beacon'
  });
};

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link) return;

  const href = link.href;
  const formEvent = formEvents.get(inquiryLinkKey(link));

  if (link.dataset.checkupPlacement) {
    sendAnalyticsEvent('business_checkup_open', {
      link_placement: link.dataset.checkupPlacement
    });
    return;
  }

  if (link.dataset.resource) {
    sendAnalyticsEvent('resource_open', {
      resource_name: link.dataset.resource
    });
    return;
  }

  if (formEvent) {
    const parameters = {};

    if (formEvent.service) {
      parameters.service = formEvent.service === 'general'
        ? (link.dataset.inquiryService || inferGeneralLeadService(link.textContent.trim()))
        : formEvent.service;
    }

    if (formEvent.formType) parameters.form_type = formEvent.formType;
    sendAnalyticsEvent(formEvent.eventName, parameters);
    return;
  }

  if (href === 'https://g.page/r/CUECHvjMX15FEBM/review') {
    sendAnalyticsEvent('review_link_open', {
      review_platform: 'google',
      link_placement: link.dataset.reviewPlacement || 'unknown'
    });
    return;
  }

  if (href.startsWith('sms:')) {
    sendAnalyticsEvent('contact_click', { service: link.dataset.inquiryService || 'general', contact_method: 'text' });
  } else if (href.startsWith('mailto:')) {
    sendAnalyticsEvent('contact_click', { service: link.dataset.inquiryService || 'general', contact_method: 'email' });
  } else if (href.startsWith('tel:')) {
    sendAnalyticsEvent('contact_click', { service: link.dataset.inquiryService || 'general', contact_method: 'phone' });
  }
});

const priorYearHelpTitle = document.getElementById('prior-year-help-title');
const existingCatchUpSection = document.getElementById('tax-catch-up-review');

if (existingCatchUpSection) {
  const catchUpCta = existingCatchUpSection.querySelector('a.button.button-primary');
  if (catchUpCta) {
    catchUpCta.href = taxCatchUpIntakeUrl;
    catchUpCta.dataset.inquiryService = 'tax_catch_up_review';
  }
}

if (priorYearHelpTitle && !document.getElementById('tax-catch-up-review')) {
  const catchUpSection = document.createElement('section');
  catchUpSection.id = 'tax-catch-up-review';
  catchUpSection.className = 'section section-light';
  catchUpSection.setAttribute('aria-labelledby', 'tax-catch-up-review-title');
  catchUpSection.innerHTML = `
    <div class="wrap">
      <div class="section-heading">
        <div>
          <p class="eyebrow dark"><span></span> Not sure what needs filing?</p>
          <h2 id="tax-catch-up-review-title">Start with a $125 Tax Catch-Up &amp; IRS Transcript Review.</h2>
        </div>
        <p>A focused diagnostic review for people who are behind on taxes, missing original documents, or unsure which years actually need attention.</p>
      </div>

      <div class="bookkeeping-pricing-grid">
        <article class="bookkeeping-plan-card bookkeeping-plan-card-primary">
          <div class="bookkeeping-plan-heading">
            <div>
              <span class="bookkeeping-plan-label">Tax Catch-Up Review</span>
              <h3>Get a clear filing plan before committing to full preparation.</h3>
            </div>
            <p class="bookkeeping-plan-price"><span>Upfront</span><strong>$125</strong><small>diagnostic review</small></p>
          </div>
          <p>The review can include available IRS transcripts and client-provided records to help identify:</p>
          <ul class="bookkeeping-plan-list">
            <li>Which tax years appear to need filing or further review</li>
            <li>Important income or filing information shown on available transcripts</li>
            <li>Documents or records that may still be needed</li>
            <li>Major issues that should be addressed before preparation begins</li>
            <li>A written next-step plan and separate preparation quote</li>
          </ul>
          <a class="button button-primary" href="${taxCatchUpIntakeUrl}" data-inquiry-service="tax_catch_up_review" target="_blank" rel="noopener">Request the $125 review <span aria-hidden="true">→</span></a>
          <p class="bookkeeping-pricing-note">On Start Here, choose “Prior-year or catch-up filing” and mention the $125 review in your request.</p>
        </article>

        <article class="bookkeeping-plan-card">
          <div class="bookkeeping-plan-heading">
            <div>
              <span class="bookkeeping-plan-label">Full preparation</span>
              <h3>Already know which returns need to be prepared?</h3>
            </div>
            <p class="bookkeeping-plan-price"><span>Service</span><strong>Quoted</strong><small>by scope</small></p>
          </div>
          <p>You can skip the diagnostic review and request full prior-year preparation when the missing years and records are already reasonably clear.</p>
          <ul class="bookkeeping-plan-list">
            <li>Federal individual returns</li>
            <li>Required state and applicable city returns</li>
            <li>Self-employed reporting when records support it</li>
            <li>Year-by-year filing instructions and results explanation</li>
          </ul>
          <a class="button button-dark" href="https://form.jotform.com/262371277777065" target="_blank" rel="noopener">Request prior-year preparation</a>
        </article>
      </div>

      <p class="bookkeeping-pricing-note"><strong>Important:</strong> The $125 review is a diagnostic service, not tax-return preparation, filing, IRS representation, bookkeeping reconstruction, payment-plan setup, or detailed brokerage basis reconstruction. Payment is due before the review begins. If qualifying preparation identified through the review is started with Allegiant within 30 days of the written review, the $125 may be credited toward that work.</p>
    </div>
  `;

  const priorYearHelpSection = priorYearHelpTitle.closest('section');
  if (priorYearHelpSection) priorYearHelpSection.insertAdjacentElement('beforebegin', catchUpSection);
}

const taxSupportSection = document.querySelector('.service-page-tax section[aria-labelledby="tax-support-title"]');

if (taxSupportSection && !document.getElementById('michigan-city-tax')) {
  const cityTaxSection = document.createElement('section');
  cityTaxSection.id = 'michigan-city-tax';
  cityTaxSection.className = 'section section-light';
  cityTaxSection.setAttribute('aria-labelledby', 'michigan-city-tax-title');
  cityTaxSection.innerHTML = `
    <div class="wrap">
      <div class="section-heading">
        <div>
          <p class="eyebrow dark"><span></span> Michigan city tax filing</p>
          <h2 id="michigan-city-tax-title">City income tax can depend on where you live, where you work, and what was withheld.</h2>
        </div>
        <p>Allegiant prepares applicable Michigan city income tax returns, including Muskegon-area filings, as part of a coordinated federal, state, and local filing process.</p>
      </div>

      <div class="bookkeeping-support-grid">
        <article class="bookkeeping-support-card">
          <span class="bookkeeping-card-number" aria-hidden="true">01</span>
          <h3>Residency &amp; work location</h3>
          <p>Review the facts that can affect a city filing, including where you lived during the year and where wages were actually earned.</p>
          <ul>
            <li>Resident and nonresident situations</li>
            <li>Partial-year city residency</li>
            <li>Work performed inside or outside the city</li>
          </ul>
        </article>

        <article class="bookkeeping-support-card bookkeeping-support-card-featured">
          <span class="bookkeeping-card-number" aria-hidden="true">02</span>
          <h3>Local withholding &amp; wage details</h3>
          <p>Compare W-2 local information, city withholding, employers, and work locations so the return reflects the records provided.</p>
          <ul>
            <li>City tax withheld on W-2s</li>
            <li>Multiple employers or work locations</li>
            <li>Local wage and withholding discrepancies</li>
          </ul>
        </article>

        <article class="bookkeeping-support-card">
          <span class="bookkeeping-card-number" aria-hidden="true">03</span>
          <h3>Prior years &amp; city notices</h3>
          <p>Need to catch up on a city return or respond to a notice? Allegiant can review the filing history, available records, and next steps.</p>
          <ul>
            <li>Unfiled prior-year city returns</li>
            <li>City tax notices and document requests</li>
            <li>Return review when something does not match</li>
          </ul>
        </article>
      </div>

      <div class="prior-year-actions">
        <a class="button button-primary" href="https://form.jotform.com/262371277777065" target="_blank" rel="noopener">Request tax preparation <span aria-hidden="true">→</span></a>
        <a class="button button-ghost" href="tax-notice-help-michigan.html">Need help with a city tax notice?</a>
      </div>
      <p class="bookkeeping-pricing-note">Michigan city income tax rules and filing requirements vary by municipality. The applicable city return and documentation needs are confirmed from the specific facts of the taxpayer's situation.</p>
    </div>
  `;

  taxSupportSection.insertAdjacentElement('afterend', cityTaxSection);
}

prefillInquiryCampaignLinks();
