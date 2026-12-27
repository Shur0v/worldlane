import { DesignIcon } from "./DesignIcon";
export function EditorialControls({
  onPrevious,
  onNext,
  label,
  previousIcon = "14e69",
  nextIcon = "3e6e9",
}: {
  onPrevious: () => void;
  onNext: () => void;
  label: string;
  previousIcon?: string;
  nextIcon?: string;
}) {
  return (
    <div className="video-controls">
      <button aria-label={`Previous ${label}`} onClick={onPrevious}>
        <DesignIcon name={previousIcon} />
      </button>
      <button aria-label={`Next ${label}`} onClick={onNext}>
        <DesignIcon name={nextIcon} />
      </button>
    </div>
  );
}
