import {
  VISION_FILTERS,
  visionFilterId,
  type VisionFilter,
} from "@/lib/constants/vision-filters";

/** Hidden SVG filter definitions, referenced by `filter: url(#vision-…)`. */
export function VisionFilterDefs() {
  return (
    <svg aria-hidden="true" className="absolute size-0">
      {(Object.keys(VISION_FILTERS) as VisionFilter[]).map((name) => (
        <filter key={name} id={visionFilterId(name)}>
          <feColorMatrix type="matrix" values={VISION_FILTERS[name]} />
        </filter>
      ))}
    </svg>
  );
}
