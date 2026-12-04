const paths = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  back: 'M20 12H5m6-6-6 6 6 6',
  book: 'M12 6v14m0-14a9 9 0 0 0-9-1v14a9 9 0 0 1 9 1 9 9 0 0 1 9-1V5a9 9 0 0 0-9 1Z',
  flask: 'M9 3h6m-5 0v7l-5.4 8.4A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.6L14 10V3m-6.5 11h9',
  grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  leaf: 'M20 4c0 9-2 14-8 14a6 6 0 0 1-6-6c0-6 5-8 14-8ZM4 20l10-10',
  math: 'M4 6h4m-2-2v4m9-2h5M4 17h4m-2-2v4m9-4h5m-5 4h5',
  pulse: 'M2 12h4l3-7 4 14 3-7h6',
  search: 'M21 21l-4.5-4.5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  chip: 'M6 6h12v12H6zM9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4m-6-6v6h-6v-6z',
};

export default function InterfaceIcon({ name, size = 20 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
