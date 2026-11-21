import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { VisitTrackingService } from './services/visit-tracking.service';
import { RealtimeService } from './services/realtime.service';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('frontend');

  constructor(
    private visitTrackingService: VisitTrackingService,
    private realtimeService: RealtimeService
  ) {
    // Service auto-starts in browser; injected here to ensure it is instantiated.
  }
}
