import { ViewTransition } from "react";

/*
 * Template se (za razliku od layouta) ponovno stvara pri svakoj navigaciji,
 * pa ViewTransition ovdje dobiva ulaz i izlaz: stara stranica kratko izblijedi,
 * nova se blago podigne. Header i podnožje su u layoutu i ostaju mirni.
 * default="none": osvježavanja i Suspense ne pokreću prijelaz cijele stranice.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
