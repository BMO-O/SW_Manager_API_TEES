export interface CaptureProps {
  id: string;
  hunterId: string;
  characterId: string;
  capturedAt?: Date;
}

export class Capture {
  public readonly id: string;
  public readonly hunterId: string;
  public readonly characterId: string;
  public readonly capturedAt: Date;

  constructor(props: CaptureProps) {
    this.id = props.id;
    this.hunterId = props.hunterId;
    this.characterId = props.characterId;
    this.capturedAt = props.capturedAt ?? new Date();
  }
}
