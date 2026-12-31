import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { BRAND_CONFIG } from '../config/brand.config';

export interface PageMeta {
  title: string;
  description: string;
  ogImage?: string;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);

  updatePageMeta(meta: PageMeta): void {
    const fullTitle = `${meta.title} | ${BRAND_CONFIG.name}`;
    this.titleService.setTitle(fullTitle);
    this.metaService.updateTag({ name: 'description', content: meta.description });
    this.metaService.updateTag({ property: 'og:title', content: fullTitle });
    this.metaService.updateTag({ property: 'og:description', content: meta.description });
    if (meta.ogImage) {
      this.metaService.updateTag({ property: 'og:image', content: meta.ogImage });
    }
  }
}
