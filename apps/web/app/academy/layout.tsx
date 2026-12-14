/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ACADEMY_OG_IMAGES } from '@/lib/og-defaults';

export const metadata: Metadata = {
  title: {
    default: 'Academy of Creation | Arcanea',
    template: '%s — Academy | Arcanea',
  },
  description:
    'Master the Ten Gates of Creation. Open your channels to the elements and awaken your creative power through the Arcanean Academy.',
  openGraph: {
    title: 'Academy of Creation',
    description:
      'Journey through the Ten Gates — from Foundation to Source. Awaken your creative power through the Arcanean Academy.',
    type: 'website',
    images: ACADEMY_OG_IMAGES,
  },
  twitter: {
    card: 'summary_large_image',
    images: [ACADEMY_OG_IMAGES[0].url],
  },
  alternates: { canonical: '/academy' },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'Arcanean Academy of Creation',
  description:
    'Master the Ten Gates of Creation. Open your channels to the elements and awaken your creative power.',
  url: 'https://arcanea.ai/academy',
  parentOrganization: {
    '@type': 'Organization',
    name: 'Arcanea',
    url: 'https://arcanea.ai',
  },
};

export default function AcademyLayout({ children }: { children: ReactNode }) {
  return (
    <div data-guardian="lyssandria">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </div>
  );
}
