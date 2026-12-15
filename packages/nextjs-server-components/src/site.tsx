// Stand-ins for what a site supplies itself, which an example names but doesn't
// import, such as its own search form. The generator imports one when an example uses it.
export function SiteSearch({ id }: { id: string }) {
  return <input id={id} type="search" aria-label="Search site" />;
}
