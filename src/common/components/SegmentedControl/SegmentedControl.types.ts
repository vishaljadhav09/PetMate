/** A single option within a segmented control. */
export interface SegmentOption {
  /** Display label for the segment. */
  label: string;
  /** Unique value identifying this segment. */
  value: string;
  /** Optional icon rendered beside the label. */
  icon?: React.ReactNode;
  /** Optional small count shown after the label (e.g. number of requests). */
  count?: number;
}

/** Available sizes for the segmented control. */
export type SegmentedControlSize = 'md' | 'lg';

/** Props for the {@link SegmentedControl} component. */
export interface SegmentedControlProps {
  /** Currently selected segment value. */
  value: string;
  /** Callback invoked when a segment is selected. */
  onChange: (value: string) => void;
  /** Array of segment options to display. */
  options: SegmentOption[];
  /** Size of the control. Defaults to `'md'`. */
  size?: SegmentedControlSize;
  /** Track color: chip (default) or the lighter muted surface. */
  tone?: 'chip' | 'muted';
  /** Whether the control is disabled. Defaults to `false`. */
  disabled?: boolean;
}
