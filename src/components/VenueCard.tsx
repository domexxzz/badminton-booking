import { VENUE } from "@/lib/venue";

/**
 * Where the venue is and what it has: a map, a directions button and the facilities.
 * Opening hours, courts and price already sit in the home page hero, so they are not
 * repeated here. The place and the facilities are set in src/lib/venue.ts.
 */
export function VenueCard() {
  const { mapQuery, address, amenities } = VENUE;
  const place = mapQuery ? encodeURIComponent(mapQuery) : null;
  if (!place && amenities.length === 0) return null;

  return (
    <section className="card venue-card" aria-labelledby="venue-card-title">
      <h2 id="venue-card-title">{amenities.length > 0 ? "📍 ที่ตั้งและสิ่งอำนวยความสะดวก" : "📍 ที่ตั้งสนาม"}</h2>

      {place && (
        <>
          {address && (
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>
              {address}
            </p>
          )}
          <iframe
            className="venue-map"
            title="แผนที่สนาม"
            src={`https://maps.google.com/maps?q=${place}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="venue-actions">
            <a
              className="btn"
              href={`https://www.google.com/maps/dir/?api=1&destination=${place}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              🧭 นำทางด้วย Google Maps
            </a>
          </div>
        </>
      )}

      {amenities.length > 0 && (
        <ul className="venue-amenities">
          {amenities.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
