/** Kleine Browser-Adapter ohne eigene Logik. */
import type { Cancel, Clock, Downloader, Scheduler } from '../ports';

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}

export class WindowScheduler implements Scheduler {
  after(ms: number, task: () => void): Cancel {
    const id = setTimeout(task, ms);
    return () => clearTimeout(id);
  }

  every(ms: number, task: () => void): Cancel {
    const id = setInterval(task, ms);
    return () => clearInterval(id);
  }

  monotonicNow(): number {
    return performance.now();
  }
}

/** Startet einen Download über einen unsichtbaren Link (gleiche Herkunft → Dateiname wird übernommen). */
export class AnchorDownloader implements Downloader {
  constructor(private readonly doc: Document) {}

  download(url: string, fileName: string): void {
    const anchor = this.doc.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.rel = 'noopener';
    this.doc.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }
}
