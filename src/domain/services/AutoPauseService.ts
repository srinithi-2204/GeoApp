import {LocationPoint} from '@data/models';
import {GeolocationConfig, DEFAULT_GEOLOCATION_CONFIG} from '@config/geolocation.config';

export type AutoPauseState = 'moving' | 'checking_pause' | 'paused' | 'checking_resume';

export interface AutoPauseStatus {
  state: AutoPauseState;
  stationaryDuration: number;
  movingDuration: number;
  pauseTriggeredAt: number | null;
  resumeTriggeredAt: number | null;
}

class AutoPauseService {
  private static instance: AutoPauseService;
  private config: GeolocationConfig['autoPause'];
  private state: AutoPauseState = 'moving';
  private stationaryStartTime: number | null = null;
  private movingStartTime: number | null = null;
  private pauseTriggeredAt: number | null = null;
  private resumeTriggeredAt: number | null = null;
  private onPauseCallback: (() => void) | null = null;
  private onResumeCallback: (() => void) | null = null;
  private recentLocations: LocationPoint[] = [];
  private readonly maxRecentLocations = 10;

  private constructor() {
    this.config = DEFAULT_GEOLOCATION_CONFIG.autoPause;
  }

  static getInstance(): AutoPauseService {
    if (!AutoPauseService.instance) {
      AutoPauseService.instance = new AutoPauseService();
    }
    return AutoPauseService.instance;
  }

  configure(config: Partial<GeolocationConfig['autoPause']>): void {
    this.config = {...this.config, ...config};
  }

  setCallbacks(
    onPause: () => void,
    onResume: () => void,
  ): void {
    this.onPauseCallback = onPause;
    this.onResumeCallback = onResume;
  }

  processLocation(location: LocationPoint): AutoPauseStatus {
    if (!this.config.enabled) {
      return this.getStatus();
    }

    this.recentLocations.push(location);
    if (this.recentLocations.length > this.maxRecentLocations) {
      this.recentLocations.shift();
    }

    const avgSpeed = this.calculateAverageSpeed();
    const isStationary = avgSpeed < this.config.speedThreshold &&
                         location.accuracy <= 50;
    const isMoving = avgSpeed >= this.config.resumeSpeedThreshold;

    const now = Date.now();

    switch (this.state) {
      case 'moving':
        if (isStationary) {
          this.state = 'checking_pause';
          this.stationaryStartTime = now;
        }
        break;

      case 'checking_pause':
        if (isMoving) {
          this.state = 'moving';
          this.stationaryStartTime = null;
        } else if (this.stationaryStartTime) {
          const stationaryDuration = (now - this.stationaryStartTime) / 1000;
          if (stationaryDuration >= this.config.pauseDuration) {
            this.state = 'paused';
            this.pauseTriggeredAt = now;
            this.triggerPause();
          }
        }
        break;

      case 'paused':
        if (isMoving) {
          this.state = 'checking_resume';
          this.movingStartTime = now;
        }
        break;

      case 'checking_resume':
        if (!isMoving) {
          this.state = 'paused';
          this.movingStartTime = null;
        } else if (this.movingStartTime) {
          const movingDuration = (now - this.movingStartTime) / 1000;
          if (movingDuration >= this.config.resumeDuration) {
            this.state = 'moving';
            this.resumeTriggeredAt = now;
            this.stationaryStartTime = null;
            this.movingStartTime = null;
            this.triggerResume();
          }
        }
        break;
    }

    return this.getStatus();
  }

  private calculateAverageSpeed(): number {
    if (this.recentLocations.length === 0) {
      return 0;
    }

    const validSpeeds = this.recentLocations
      .map(loc => loc.speed)
      .filter((speed): speed is number => speed !== null && speed >= 0);

    if (validSpeeds.length === 0) {
      return 0;
    }

    const sum = validSpeeds.reduce((acc, speed) => acc + speed, 0);
    return (sum / validSpeeds.length) * 3.6;
  }

  private triggerPause(): void {
    if (this.onPauseCallback) {
      try {
        this.onPauseCallback();
      } catch (error) {
        console.error('[AutoPauseService] Pause callback error:', error);
      }
    }
  }

  private triggerResume(): void {
    if (this.onResumeCallback) {
      try {
        this.onResumeCallback();
      } catch (error) {
        console.error('[AutoPauseService] Resume callback error:', error);
      }
    }
  }

  getStatus(): AutoPauseStatus {
    const now = Date.now();
    let stationaryDuration = 0;
    let movingDuration = 0;

    if (this.stationaryStartTime) {
      stationaryDuration = (now - this.stationaryStartTime) / 1000;
    }
    if (this.movingStartTime) {
      movingDuration = (now - this.movingStartTime) / 1000;
    }

    return {
      state: this.state,
      stationaryDuration,
      movingDuration,
      pauseTriggeredAt: this.pauseTriggeredAt,
      resumeTriggeredAt: this.resumeTriggeredAt,
    };
  }

  getState(): AutoPauseState {
    return this.state;
  }

  isPaused(): boolean {
    return this.state === 'paused';
  }

  isEnabled(): boolean {
    return this.config.enabled;
  }

  enable(): void {
    this.config.enabled = true;
  }

  disable(): void {
    this.config.enabled = false;
  }

  reset(): void {
    this.state = 'moving';
    this.stationaryStartTime = null;
    this.movingStartTime = null;
    this.pauseTriggeredAt = null;
    this.resumeTriggeredAt = null;
    this.recentLocations = [];
  }

  forceResume(): void {
    this.state = 'moving';
    this.stationaryStartTime = null;
    this.movingStartTime = null;
    if (this.onResumeCallback) {
      this.onResumeCallback();
    }
  }
}

export default AutoPauseService.getInstance();
