/** Rezultat Server Actiona koji forma prikazuje korisniku (bez ovisnosti – smije u preglednik). */
export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Mijenja se pri svakom slanju da poruka uvijek bude najavljena. */
  at?: number;
  /** Kamo preusmjeriti nakon uspjeha (npr. nakon stvaranja novog zapisa). */
  redirectTo?: string;
};

export const initialState: ActionState = { ok: false };
