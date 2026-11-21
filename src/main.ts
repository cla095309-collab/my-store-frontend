import { bootstrapApplication } from '@angular/platform-browser';
import { enableProdMode } from '@angular/core';

import {
  provideHttpClient,
  withFetch
} from '@angular/common/http';

import { appConfig } from './app/app.config';

import { App } from './app/app';

bootstrapApplication(App, {
  providers: [
    ...appConfig.providers,
    provideHttpClient(withFetch()),
    
  ],
}).catch((err) => console.error(err));
