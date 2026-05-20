type Props = {
  title: string;
  value: number;
};

export function StatsCard({ title, value }: Props) {
  return (
    <div className="card">
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}