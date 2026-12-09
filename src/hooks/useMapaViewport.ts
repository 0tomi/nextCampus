'use client';

import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { SubjectNode } from '@/lib/domain/mapa/types';
import {
  clamp,
  getNodePosition,
  MAPA_INITIAL_CAMERA,
  MAPA_MAX_SCALE,
  MAPA_MIN_SCALE,
  MAPA_NODE_HEIGHT,
  MAPA_NODE_WIDTH,
  MAPA_WORLD_WIDTH,
  getReadableScale,
  type MapaCamera,
} from '@/lib/domain/mapa/visualLayout';

/** Ancho del panel de detalle (360px) + su margen (16px). */
export const MAPA_PANEL_RESERVE = 376;

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  camera: MapaCamera;
};

export function useMapaViewport(
  worldHeight: number,
  { focusSubject, rightInset = 0 }: { focusSubject?: SubjectNode | null; rightInset?: number } = {},
) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportNode, setViewportNode] = useState<HTMLDivElement | null>(null);
  const attachViewport = useCallback((node: HTMLDivElement | null) => {
    viewportRef.current = node;
    setViewportNode(node);
  }, []);
  const dragRef = useRef<DragState | null>(null);
  const [camera, setCamera] = useState<MapaCamera>(MAPA_INITIAL_CAMERA);
  const [isDragging, setIsDragging] = useState(false);
  // Solo los movimientos programáticos (botones, centrar, seleccionar) se
  // animan; el arrastre y la rueda siguen al puntero sin transición.
  const [isCameraAnimating, setIsCameraAnimating] = useState(false);
  const initialFocusDoneRef = useRef(false);

  const animateCamera = (next: MapaCamera | ((current: MapaCamera) => MapaCamera)) => {
    setIsCameraAnimating(true);
    setCamera(next);
  };

  const getBoundedPosition = (x: number, y: number, scale: number, width: number, height: number) => {
    const paddingX = Math.min(180, width / 3);
    const paddingY = Math.min(180, height / 3);
    const minX = paddingX - MAPA_WORLD_WIDTH * scale;
    const maxX = width - paddingX;
    const minY = paddingY - worldHeight * scale;
    const maxY = height - paddingY;

    return {
      x: clamp(x, minX, maxX),
      y: clamp(y, minY, maxY),
    };
  };

  const getSubjectCamera = (subject: SubjectNode, scale: number, rect: DOMRect, inset: number): MapaCamera => {
    const position = getNodePosition(subject);
    // Centramos en el área visible a la izquierda del panel de detalle.
    const usableWidth = Math.max(rect.width - inset, rect.width / 2);
    const targetX = usableWidth / 2 - (position.x + MAPA_NODE_WIDTH / 2) * scale;
    const targetY = rect.height / 2 - (position.y + MAPA_NODE_HEIGHT / 2) * scale;
    const bounded = getBoundedPosition(targetX, targetY, scale, rect.width, rect.height);
    return { scale, x: bounded.x, y: bounded.y };
  };

  const moveCameraToSubject = (subject: SubjectNode, inset: number = rightInset) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const rect = viewport.getBoundingClientRect();
    const scale = Math.max(camera.scale, getReadableScale(rect.width - inset));
    animateCamera(getSubjectCamera(subject, scale, rect, inset));
  };

  // Encuadre inicial legible, centrado en lo que ya se puede cursar.
  useEffect(() => {
    if (initialFocusDoneRef.current || !focusSubject) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    let frame = 0;
    // Mientras el mapa está oculto mide 0×0; el encuadre espera a que tenga tamaño.
    const tryInitialFocus = () => {
      const rect = viewport.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      const scale = getReadableScale(rect.width - rightInset);
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (initialFocusDoneRef.current) return;
        initialFocusDoneRef.current = true;
        setCamera(getSubjectCamera(focusSubject, scale, rect, rightInset));
      });
      return true;
    };

    if (tryInitialFocus() || typeof ResizeObserver === 'undefined') {
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new ResizeObserver(() => {
      if (tryInitialFocus()) observer.disconnect();
    });
    observer.observe(viewport);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSubject, rightInset]);

  const zoomAt = (
    nextScale: number | ((currentScale: number) => number),
    originX?: number,
    originY?: number,
    animate = true,
  ) => {
    if (animate) setIsCameraAnimating(true);
    else setIsCameraAnimating(false);
    const viewport = viewportRef.current;
    const rect = viewport?.getBoundingClientRect();
    const anchorX = originX ?? (rect?.width ?? 0) / 2;
    const anchorY = originY ?? (rect?.height ?? 0) / 2;

    setCamera((current) => {
      const requestedScale = typeof nextScale === 'function' ? nextScale(current.scale) : nextScale;
      const targetScale = clamp(requestedScale, MAPA_MIN_SCALE, MAPA_MAX_SCALE);
      const worldX = (anchorX - current.x) / current.scale;
      const worldY = (anchorY - current.y) / current.scale;
      const targetX = anchorX - worldX * targetScale;
      const targetY = anchorY - worldY * targetScale;

      if (!rect) return { scale: targetScale, x: targetX, y: targetY };

      const bounded = getBoundedPosition(targetX, targetY, targetScale, rect.width, rect.height);
      return { scale: targetScale, x: bounded.x, y: bounded.y };
    });
  };

  const zoomWithWheel = useEffectEvent((event: globalThis.WheelEvent, element: HTMLDivElement) => {
    const rect = element.getBoundingClientRect();
    const delta = event.deltaY > 0 ? -0.08 : 0.08;

    zoomAt((currentScale) => currentScale + delta, event.clientX - rect.left, event.clientY - rect.top, false);
  });

  // React registers `onWheel` as a passive listener, so `preventDefault` would
  // not stop the page from scrolling while zooming. A native listener can.
  useEffect(() => {
    if (!viewportNode) return;
    const handleWheel = (event: globalThis.WheelEvent) => {
      event.preventDefault();
      zoomWithWheel(event, viewportNode);
    };
    viewportNode.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewportNode.removeEventListener('wheel', handleWheel);
  }, [viewportNode]);

  const startDragging = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;

    if (target.closest('[data-map-node], [data-map-control], a, button')) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      camera,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsCameraAnimating(false);
    setIsDragging(true);
  };

  const dragCamera = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) return;

    const viewport = viewportRef.current;
    if (!viewport) return;

    const rect = viewport.getBoundingClientRect();
    const targetX = drag.camera.x + event.clientX - drag.startX;
    const targetY = drag.camera.y + event.clientY - drag.startY;
    const bounded = getBoundedPosition(targetX, targetY, drag.camera.scale, rect.width, rect.height);

    setCamera({ ...drag.camera, x: bounded.x, y: bounded.y });
  };

  const stopDragging = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
      setIsDragging(false);
    }
  };

  const resetCamera = () => {
    const viewport = viewportRef.current;
    if (!viewport || !focusSubject) {
      animateCamera(MAPA_INITIAL_CAMERA);
      return;
    }
    const rect = viewport.getBoundingClientRect();
    animateCamera(getSubjectCamera(focusSubject, getReadableScale(rect.width - rightInset), rect, rightInset));
  };

  return {
    camera,
    isCameraAnimating,
    isDragging,
    viewportRef: attachViewport,
    dragCamera,
    moveCameraToSubject,
    onCameraTransitionEnd: () => setIsCameraAnimating(false),
    resetCamera,
    startDragging,
    stopDragging,
    zoomAt,
  };
}
