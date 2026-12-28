const reservationUrl = "https://gotable.app/restaurants/130189/reservations/new?locale=nl";

export default function Reservations() {
  return (
    <a className="reservation-launcher" href={reservationUrl} target="_blank" rel="noopener noreferrer">
      Reserveren<span className="visually-hidden"> (opent in een nieuw tabblad)</span>
    </a>
  );
}
