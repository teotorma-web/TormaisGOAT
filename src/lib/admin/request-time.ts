import "server-only";

/**
 * Trenutak obrade zahtjeva. Admin stranice su dinamične (rade se pri svakom
 * zahtjevu, nikad iz keša), pa je "sada" ovdje ispravna vrijednost za upite
 * poput "utakmice bez rezultata" ili "zakazane vijesti".
 */
export function requestTime() {
  return Date.now();
}
