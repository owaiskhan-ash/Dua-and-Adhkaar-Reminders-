import { GlassIcon } from "./GlassIcon";

/** The sunrise or moon on a small pane of glass: reader pages and reminder settings. */
export function Emblem({ morning, className = "" }: { morning: boolean; className?: string }) {
  const name = morning ? "morning" : "evening";
  return (
    <span className={`emblem ${name} ${className}`.trim()}>
      <GlassIcon name={name} />
    </span>
  );
}
