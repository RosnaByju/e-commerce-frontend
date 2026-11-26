export default function Spinner({ full }) {
  return (
    <div className={full ? 'spinner-full' : 'spinner-wrap'} aria-label="Loading">
      <div className="spinner" />
    </div>
  );
}
