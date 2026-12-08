/** Prvi element na stranici: korisnicima tipkovnice omogućuje preskakanje navigacije. */
export function SkipLink() {
  return (
    <a
      href="#sadrzaj"
      className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-full bg-orange-500 px-5 py-3 font-display font-bold tracking-wider text-green-950 uppercase transition-transform focus:translate-y-0"
    >
      Preskoči na sadržaj
    </a>
  );
}
