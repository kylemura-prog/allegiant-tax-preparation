export const inquiryFormUrl = 'https://form.jotform.com/262371277777065';

const sessionKey = 'allegiant_inquiry_campaign';
const campaignFields = {
  utm_source: 'campaignSource',
  utm_medium: 'campaignMedium',
  utm_campaign: 'campaignName',
  utm_content: 'campaignPost'
};

function campaignFromUrl(search) {
  const incoming = new URLSearchParams(search);
  const campaign = new URLSearchParams();

  for (const parameter of Object.keys(campaignFields)) {
    const value = incoming.get(parameter)?.trim();
    if (value && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(value)) {
      campaign.set(parameter, value);
    }
  }

  if (!campaign.has('utm_source') || !campaign.has('utm_campaign')) return null;

  // The existing Facebook post was published without a utm_content parameter.
  if (campaign.get('utm_source') === 'facebook' &&
      campaign.get('utm_medium') === 'organic_social' &&
      campaign.get('utm_campaign') === 'tax_season_2026' &&
      !incoming.has('utm_content')) {
    campaign.set('utm_content', 'facebook_page_post');
  }

  return campaign;
}

function campaignForTab() {
  const campaign = campaignFromUrl(window.location.search);

  try {
    if (campaign) {
      window.sessionStorage.setItem(sessionKey, campaign.toString());
    } else {
      return campaignFromUrl(window.sessionStorage.getItem(sessionKey));
    }
  } catch {
    // A tagged visit can still prefill the form when browser storage is unavailable.
  }

  return campaign;
}

export function inquiryLinkKey(link) {
  return link.origin + link.pathname === inquiryFormUrl ? inquiryFormUrl : link.href;
}

// Values match the service dropdown in Start Here. Mixed requests stay open.
const inquiryOptions = new Map([
  ['bookkeeping', 'Bookkeeping'],
  ['payroll', 'Payroll'],
  ['bookkeeping_payroll', 'Bookkeeping plus payroll'],
  ['tax_personal', 'Personal tax return'],
  ['tax_business', 'Business or self-employed tax return'],
  ['tax_catch_up_review', 'Prior-year or catch-up filing'],
  ['prior_year_tax', 'Prior-year or catch-up filing'],
  ['amended_return', 'Amended return review'],
  ['notice_review', 'IRS, Michigan, or city notice help'],
  ['tax_planning', 'Tax planning or estimated-payment review'],
  ['city_tax', 'Michigan city income tax question'],
  ['sales_tax', 'Michigan sales tax filing or account review']
]);

export function prefillInquiryCampaignLinks(root = document) {
  const campaign = campaignForTab();

  for (const link of root.querySelectorAll(`a[href^="${inquiryFormUrl}"]`)) {
    if (inquiryLinkKey(link) !== inquiryFormUrl) continue;

    const destination = new URL(link.href);
    const option = inquiryOptions.get(link.dataset.inquiryService);
    if (option) destination.searchParams.set('q10_dropdown8', option);
    for (const [parameter, value] of campaign || []) {
      destination.searchParams.set(campaignFields[parameter], value);
    }
    link.href = destination.href;
  }
}
