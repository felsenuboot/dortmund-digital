import { Suspense } from 'react';
import { SubscribeForm } from './components/SubscribeForm';
import {
  WarningsBanner,
  WeatherCard,
  AirCard,
  PegelCard,
  SchulferienCard,
  NextMeetingCard,
  CardSkeleton,
} from './components/cards';
import { DeparturesCard } from './components/DeparturesCard';
import { AbfallCard } from './components/AbfallCard';
import { DashboardGrid } from './components/DashboardGrid';
import { config } from '@/lib/config';
import { getT } from '@/lib/i18n-server';
import { FlagStack } from './components/FlagStack';
import { Icon } from './components/kern';
import { city } from '@/config/city';

// Render per request so the cards reflect current data; each source fetch is
// still cached briefly (see the source clients) to stay polite to the upstreams.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const { t } = await getT();
  return (
    <>
      <section className="hero">
        <FlagStack />
        <h1>{city.name}</h1>
        <p className="lead">
          {t('Wetter, Verkehr, Schulen und der Stadtrat — das Wichtigste aus Dortmund auf einen Blick.')}
        </p>
      </section>

      <Suspense fallback={null}>
        <WarningsBanner />
      </Suspense>

      <section className="section">
        <DashboardGrid
          items={[
            ...(city.sources.weather.enabled
              ? [{ id: 'wetter', node: <Suspense fallback={<CardSkeleton title={t('Wetter')} />}><WeatherCard /></Suspense> }]
              : []),
            ...(city.sources.waste.enabled ? [{ id: 'muell', node: <AbfallCard /> }] : []),
            ...(city.sources.transit.enabled ? [{ id: 'abfahrten', node: <DeparturesCard /> }] : []),
            ...(city.sources.pegel.enabled
              ? [{ id: 'pegel', node: <Suspense fallback={<CardSkeleton title={t('Ruhr-Pegel')} />}><PegelCard /></Suspense> }]
              : []),
            ...(city.sources.air.enabled
              ? [{ id: 'luft', node: <Suspense fallback={<CardSkeleton title={t('Luftqualität')} />}><AirCard /></Suspense> }]
              : []),
            ...(city.sources.holidays.enabled
              ? [{ id: 'schulferien', node: <Suspense fallback={<CardSkeleton title={t('Schulferien NRW')} />}><SchulferienCard /></Suspense> }]
              : []),
            ...(city.sources.council.enabled
              ? [{ id: 'rat', node: <Suspense fallback={<CardSkeleton title={t('Nächste Ratssitzung')} />}><NextMeetingCard /></Suspense> }]
              : []),
          ]}
        />
      </section>

      {city.sources.council.enabled && (
        <section className="section">
          <div className="card" style={{ maxWidth: 640 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon name="mail" aria-hidden={true} style={{ backgroundColor: 'var(--kern-color-action-default)' }} />
              {t('Stichwort-Alarm für den Stadtrat')}
            </h2>
            <p className="lead" style={{ fontSize: 15 }}>
              {t(
                'Lass dich per E-Mail benachrichtigen, sobald deine Themen — eine Straße, „Radweg", „Kita", der Phoenix-See — auf einer Tagesordnung des Dortmunder Rats erscheinen.',
              )}
            </p>
            {config.subscriptionsEnabled ? (
              <SubscribeForm />
            ) : (
              <p className="hint">
                {t('E-Mail-Benachrichtigungen werden bald freigeschaltet. Bis dahin findest du die Tagesordnungen unter')}{' '}
                <a href="/sitzungen">{t('Sitzungen')}</a>.
              </p>
            )}
          </div>
        </section>
      )}
    </>
  );
}
