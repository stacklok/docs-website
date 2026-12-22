// SPDX-FileCopyrightText: Copyright (c) Facebook, Inc. and its affiliates.
// SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
// SPDX-License-Identifier: MIT
//
// Ejected from @docusaurus/theme-classic; modified by Stacklok to add Minder
// and Insight deprecation notices on matching paths, and to rework the
// default page with Stacklok copy and a docs search box prefilled from the
// missing page's URL.

import React, { useState, type FormEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import type { Props } from '@theme/NotFound/Content';
import Heading from '@theme/Heading';
import { useHistory, useLocation } from '@docusaurus/router';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useIsBrowser from '@docusaurus/useIsBrowser';
import styles from './styles.module.css';

// The router has usually decoded the pathname already, so a literal "%" can
// reach here and make a second decode throw.
function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

// Turn the last meaningful path segment into search terms, for example
// /toolhive/guides-k8s/vault-integration -> "vault integration". The static
// build renders this page at /404.html, so skip "404" to leave the box empty
// until the client fills in the real terms.
function searchTermsFromPath(pathname: string): string {
  const segments = pathname
    .split('/')
    .filter(Boolean)
    .map((segment) => safeDecode(segment).replace(/\.(md|mdx|html)$/, ''))
    .filter((segment) => segment !== 'index' && segment !== '404');
  const last = segments.at(-1) ?? '';
  return last.replace(/[-_]+/g, ' ').trim();
}

// Docs routes render this component directly for unmatched paths, so key it
// here to reset the search box when the reader moves to another missing URL.
export default function NotFoundContent(props: Props): ReactNode {
  const { pathname } = useLocation();
  return <NotFoundContentForPath key={pathname} {...props} />;
}

function NotFoundContentForPath({ className }: Props): ReactNode {
  const location = useLocation();
  const history = useHistory();
  const searchPageUrl = useBaseUrl('/search');
  const { siteConfig } = useDocusaurusContext();
  // The static 404.html is rendered at /404.html, so add the missing URL to
  // the issue form only once the browser knows the real path. Read it from
  // window.location, since the router's pathname is already decoded.
  const isBrowser = useIsBrowser();
  const issueUrl = new URL(
    'https://github.com/stacklok/docs-website/issues/new'
  );
  issueUrl.searchParams.set('template', '01-doc-error.yml');
  if (isBrowser) {
    issueUrl.searchParams.set(
      'page',
      siteConfig.url + window.location.pathname
    );
  }
  const [query, setQuery] = useState(() =>
    searchTermsFromPath(location.pathname)
  );

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    history.push(
      trimmed
        ? `${searchPageUrl}?q=${encodeURIComponent(trimmed)}`
        : searchPageUrl
    );
  };
  const isMinderPath = location.pathname.startsWith('/minder');
  const isInsightPath =
    location.pathname.startsWith('/insight') ||
    location.pathname.startsWith('/trusty');

  if (isMinderPath) {
    return (
      <main className={clsx('container margin-vert--xl', className)}>
        <div className='row'>
          <div className='col col--8 col--offset-2'>
            <Heading as='h1' className='hero__title'>
              Minder Cloud is Deprecated
            </Heading>
            <p className='margin-top--md'>
              The Minder Cloud service from Stacklok is no longer available.
              However, you still have options to use Minder:
            </p>
            <ul>
              <li>
                <strong>Run Minder yourself:</strong> Minder is open source and
                available on{' '}
                <Link to='https://github.com/mindersec/minder'>GitHub</Link>
              </li>
              <li>
                <strong>Use Custcodian:</strong> A cloud-hosted version of
                Minder is available at{' '}
                <Link to='https://custcodian.dev/'>
                  https://custcodian.dev/
                </Link>
              </li>
            </ul>
            <p>Thank you for your interest in Minder.</p>
            <p>
              To explore Stacklok&apos;s other projects, please return to the{' '}
              <Link to='/'>Stacklok docs homepage</Link>.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (isInsightPath) {
    return (
      <main className={clsx('container margin-vert--xl', className)}>
        <div className='row'>
          <div className='col col--8 col--offset-2'>
            <Heading as='h1' className='hero__title'>
              Stacklok Insight is Deprecated
            </Heading>
            <p className='margin-top--md'>
              Thank you for your interest in Stacklok Insight (formerly known as
              Trusty).
            </p>
            <p>
              Stacklok recently started to focus on building tools that support
              developers using AI code generation assistants and agents.
              We&apos;ve made the decision to dedicate all our energy and
              resources in this direction, and divest of our work in the Insight
              service.
            </p>
            <p>
              To explore Stacklok&apos;s other projects, please return to the{' '}
              <Link to='/'>Stacklok docs homepage</Link>.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={clsx('container margin-vert--xl', className)}>
      <div className='row'>
        <div className='col col--8 col--offset-2'>
          <p className={styles.eyebrow}>404</p>
          <Heading as='h1' className={clsx('hero__title', styles.title)}>
            We couldn&apos;t find that page
          </Heading>
          <p>This page is playing hide-and-seek, and it&apos;s winning.</p>
          <p>
            If an AI assistant sent you here, it may have guessed the URL.
            Search usually knows better.
          </p>
          <form
            role='search'
            action={searchPageUrl}
            className={styles.searchForm}
            onSubmit={handleSearch}
          >
            <label htmlFor='not-found-search' className={styles.searchLabel}>
              Search the docs
            </label>
            <div className={styles.searchRow}>
              <input
                id='not-found-search'
                name='q'
                type='search'
                className={styles.searchInput}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type='submit' className='button button--primary'>
                Search
              </button>
            </div>
          </form>
          <p className={styles.footnote}>
            Followed a broken link from another site? Let the site owner know.
            If the link was on this site,{' '}
            <Link to={issueUrl.toString()}>open an issue</Link> so we can fix
            it.
          </p>
        </div>
      </div>
    </main>
  );
}
