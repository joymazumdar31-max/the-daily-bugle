import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SITE_CONFIG } from '@/config/site';

interface LegalDoc {
  title: string;
  kicker: string;
  updated: string;
  sections: { heading: string; body: string }[];
}

const LEGAL_DOCS: Record<string, LegalDoc> = {
  'editorial-policy': {
    title: 'Editorial Policy',
    kicker: 'Standards & Integrity',
    updated: '2026',
    sections: [
      {
        heading: 'Source Verification & Attribution',
        body: 'The Daily Bugle aggregates reporting from established news organizations and open journalism APIs. Every story displays the originating publisher name, author or news desk, publication timestamp, and a direct link to the original article.'
      },
      {
        heading: 'No Fabricated News or Synthetic History',
        body: 'We never invent headlines, summaries, publication dates, or historical records. When an upstream provider does not have archived reporting for a requested date or category, we display an explicit coverage notice.'
      },
      {
        heading: 'Contextual Reference Hyperlinks',
        body: 'Entity links inside article bodies are verified against the Wikipedia Action API. Disambiguation pages and low-confidence matches are automatically excluded, and link density is capped to preserve a calm reading experience.'
      }
    ]
  },
  'sources-and-attribution': {
    title: 'Sources & Attribution',
    kicker: 'Open Journalism & Credits',
    updated: '2026',
    sections: [
      {
        heading: 'Publisher RSS & Open APIs',
        body: 'Live headlines and excerpts are sourced from The Guardian (Open Platform API and RSS), BBC News RSS feeds, The Hindu RSS feeds, TechCrunch, Space.com, CoinDesk, and optional New York Times, NewsAPI, and GDELT Project integrations.'
      },
      {
        heading: 'Wikimedia & Wikipedia Attribution',
        body: 'Historical daily digests (2000–present zero-key fallback) and contextual entity summaries are retrieved from Wikipedia and Wikimedia APIs under CC BY-SA 4.0 licensing.'
      },
      {
        heading: 'GDELT Project Citation',
        body: 'When GDELT DOC 2.0 integration is enabled, global event index metadata is provided courtesy of the GDELT Project (https://www.gdeltproject.org/).'
      }
    ]
  },
  contact: {
    title: 'Contact the Newsroom',
    kicker: 'Reader Correspondence',
    updated: '2026',
    sections: [
      {
        heading: 'Editorial & Technical Inquiries',
        body: `For corrections, publisher attribution inquiries, or technical feedback regarding ${SITE_CONFIG.shortName}, reach us at ${SITE_CONFIG.contactEmail}.`
      },
      {
        heading: 'Source Corrections',
        body: 'Because The Daily Bugle links directly to original publishers, factual corrections to third-party reporting should also be directed to the originating newsroom.'
      }
    ]
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    kicker: 'Reader Privacy',
    updated: '2026',
    sections: [
      {
        heading: 'Minimal Data Footprint',
        body: 'The Daily Bugle does not require user accounts, does not run invasive ad trackers, and does not sell reader data.'
      },
      {
        heading: 'Local Browser Preferences',
        body: 'Recent search queries and light/dark theme preferences are stored strictly in your browser localStorage and can be cleared at any time from the Search page or your browser settings.'
      }
    ]
  },
  'terms-of-service': {
    title: 'Terms of Service',
    kicker: 'Platform Usage',
    updated: '2026',
    sections: [
      {
        heading: 'Content Ownership',
        body: 'All third-party headlines, excerpts, and photography remain the intellectual property of their respective publishers and are displayed with attribution and canonical links for informational discovery.'
      },
      {
        heading: 'API Terms Compliance',
        body: 'Operators deploying The Daily Bugle with commercial traffic must obtain appropriate commercial licenses from upstream news API providers (such as The Guardian Commercial Tier or NewsAPI Business).'
      }
    ]
  }
};

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const doc = LEGAL_DOCS[params.slug];
  if (!doc) return { title: 'Document Not Found' };
  return { title: doc.title };
}

export default function LegalPage({ params }: { params: { slug: string } }) {
  const doc = LEGAL_DOCS[params.slug];
  if (!doc) notFound();

  return (
    <div className="editorial-container py-8">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: doc.title }]} />
        <header className="mb-8 border-b-2 border-bugle-navy pb-5 dark:border-slate-700">
          <p className="section-kicker">{doc.kicker}</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-bugle-navy sm:text-4xl dark:text-white">
            {doc.title}
          </h1>
          <p className="mt-2 font-mono text-xs text-bugle-muted dark:text-slate-400">
            Revised {doc.updated}
          </p>
        </header>

        <div className="space-y-6">
          {doc.sections.map((sec) => (
            <section key={sec.heading} className="border-b border-bugle-border pb-5 last:border-b-0 dark:border-slate-800">
              <h2 className="mb-2 font-serif text-xl font-bold text-bugle-navy dark:text-white">
                {sec.heading}
              </h2>
              <p className="text-sm leading-relaxed text-bugle-ink dark:text-slate-300">
                {sec.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
