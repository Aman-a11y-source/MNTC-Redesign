// Minimal types for the parts of StPageFlip (page-flip) that the Flipbook uses.
declare module "page-flip/dist/js/page-flip.module.js" {
  export interface FlipSettings {
    width: number;
    height: number;
    size?: "fixed" | "stretch";
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    startPage?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    swipeDistance?: number;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
    useMouseEvents?: boolean;
  }

  export interface FlipEvent<T = unknown> {
    data: T;
  }

  export class PageFlip {
    constructor(element: HTMLElement, settings: FlipSettings);
    loadFromHTML(items: HTMLElement[] | NodeListOf<HTMLElement>): void;
    on(event: "flip", cb: (e: FlipEvent<number>) => void): this;
    on(event: "changeOrientation", cb: (e: FlipEvent<"portrait" | "landscape">) => void): this;
    on(event: "init" | "update" | "changeState", cb: (e: FlipEvent) => void): this;
    flipNext(): void;
    flipPrev(): void;
    /** Animated turn to a page (0-based). */
    flip(page: number, corner?: "top" | "bottom"): void;
    /** Instant jump to a page (0-based). */
    turnToPage(page: number): void;
    getCurrentPageIndex(): number;
    /** Internal UI; `update()` re-measures the container (what the library does on window resize). */
    getUI(): { update(): void };
    getBoundsRect(): { left: number; top: number; width: number; height: number; pageWidth: number };
    getPageCount(): number;
    getOrientation(): "portrait" | "landscape";
    destroy(): void;
  }
}
