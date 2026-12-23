import { cn } from "@/utils/cn";

/** A real screen of the app in a plain phone body. Pass both versions and the page's time of day picks one. */
export function Phone({
  morning,
  evening,
  alt,
  className,
}: {
  morning: string;
  evening: string;
  alt: string;
  className?: string;
}) {
  return (
    <div className={cn("phone", className)} role="img" aria-label={alt}>
      <div>
        <img src={evening} alt="" className="only-evening" />
        <img src={morning} alt="" className="only-morning" />
      </div>
    </div>
  );
}
