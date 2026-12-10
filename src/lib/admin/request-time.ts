import "server-only";
import { io } from "next/cache";

/**
 * Trenutak obrade zahtjeva. Admin stranice su dinamične (rade se pri svakom
 * zahtjevu, nikad iz keša); io() govori Next.js-u da vrijeme ne ide u
 * statičku ljusku stranice, nego se čita tek pri zahtjevu.
 */
export async function requestTime() {
  await io();
  return Date.now();
}
