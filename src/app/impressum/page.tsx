import { contact, b64, emailFallback, phoneFallback } from '@/lib/site';
import { Contact } from '../components/Contact';
import { FlagStack } from '../components/FlagStack';
import { city } from '@/config/city';

export const metadata = { title: 'Impressum — Digital.Dortmund' };

// Authoritative sources named in the liability note — derived from the enabled
// sources in the city config so the legal text matches this deployment.
const src = city.sources;
const officialSources = [
  src.council.enabled && `Ratsinformationssystem der Stadt ${city.name}`,
  src.waste.enabled && src.waste.links.provider,
  src.transit.enabled && 'VRR',
  src.weather.enabled && 'DWD',
  src.air.enabled && 'Umweltbundesamt',
  src.schools.enabled && 'Schulministerium NRW',
].filter(Boolean) as string[];

export default function ImpressumPage() {
  return (
    <section className="section prose">
      <FlagStack className="flag-stack--row" />
      <h1>Impressum</h1>

      <p>Angaben gemäß § 5 DDG</p>
      <p>
        {contact.name}
        <br />
        <Contact
          kind="address"
          enc={b64(`${contact.street}, ${contact.city}`)}
          fallback={`${contact.street}, ${contact.city}`}
        />
      </p>

      <h2>Kontakt</h2>
      <p>
        Telefon: <Contact kind="phone" enc={b64(contact.phone)} fallback={phoneFallback(contact.phone)} />
        <br />
        E-Mail: <Contact kind="email" enc={b64(contact.email)} fallback={emailFallback(contact.email)} />
      </p>

      <h2>Redaktionell verantwortlich</h2>
      <p>
        Verantwortlich für journalistisch-redaktionelle Inhalte gem. § 18 Abs. 2 MStV: {contact.name}, {contact.city}.
      </p>

      <h2>Haftung &amp; Unabhängigkeit</h2>
      <p>
        Digital.Dortmund ist ein unabhängiges, ehrenamtliches Bürger-Projekt und steht in <strong>keiner
        Verbindung zur Stadt Dortmund</strong> oder anderen Behörden. Die angezeigten Informationen werden
        automatisiert aus öffentlichen Datenquellen zusammengetragen und erfolgen nach bestem Wissen, aber{' '}
        <strong>ohne Gewähr</strong> auf Vollständigkeit, Richtigkeit und Aktualität. Maßgeblich sind allein die
        jeweiligen offiziellen Veröffentlichungen (u. a. {officialSources.join(', ')}).
      </p>
      <p>
        Für Inhalte externer Links ist ausschließlich deren jeweiliger Anbieter verantwortlich; zum Zeitpunkt der
        Verlinkung waren keine Rechtsverstöße erkennbar.
      </p>

      <p className="hint">Grundtext erstellt mit dem Impressum-Generator von e-recht24.de.</p>
    </section>
  );
}
