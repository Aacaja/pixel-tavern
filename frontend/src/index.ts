import { HD2DHallEngine, HallActorData, HallCallbacks } from './hd2dHall';
import { FirepowerController, FirepowerCallbacks } from './firepower/ui';

let instance: HD2DHallEngine | null = null;
let mountedEl: HTMLElement | null = null;

let fpInstance: FirepowerController | null = null;
let fpMountEl: HTMLElement | null = null;

export function mount(container: HTMLElement, callbacks: HallCallbacks) {
  if (instance && mountedEl === container && container.querySelector('canvas.hd2d-canvas')) {
    return instance;
  }
  unmount();
  mountedEl = container;
  instance = new HD2DHallEngine(container, callbacks);
  return instance;
}

export function unmount() {
  if (instance) {
    instance.dispose();
    instance = null;
  }
  mountedEl = null;
}

export function mountFirepower(container: HTMLElement, callbacks: FirepowerCallbacks) {
  if (fpInstance && fpMountEl === container && container.querySelector('canvas.fp-canvas')) {
    return fpInstance;
  }
  unmountFirepower();
  fpMountEl = container;
  fpInstance = new FirepowerController(container, callbacks);
  return fpInstance;
}

export function unmountFirepower() {
  if (fpInstance) {
    fpInstance.dispose();
    fpInstance = null;
  }
  fpMountEl = null;
}

export function syncFirepowerView(view: any) {
  fpInstance?.syncView(view);
}

export function onFirepowerFrame(frame: any) {
  fpInstance?.onBattleFrame(frame);
}

export function syncSnapshot(snap: any, myDeviceId: string) {
  instance?.syncSnapshot(snap, myDeviceId);
}

export function syncActors(actors: HallActorData[]) {
  instance?.syncActors(actors);
}

export function onChatBubble(deviceId: string, text: string | null, sticker: string | null) {
  instance?.onChatBubble(deviceId, text, sticker);
}

export function onStickerBurst(ev: { device_id: string; sticker: string; vfxKind?: string; label?: string }) {
  instance?.onStickerBurst(ev);
}

export function onVfxBurst(ev: { from_id: string; target_id?: string | null; kind: string }) {
  instance?.onVfxBurst(ev);
}

export function onActionBurst(ev: { device_id: string; kind: string; x: number; z: number }) {
  instance?.onActionBurst(ev);
}

export function setJoystick(dx: number, dy: number) {
  instance?.setJoystick(dx, dy);
}

export function triggerDash() {
  instance?.triggerDash();
}

export function triggerHop() {
  instance?.triggerHop();
}

export function triggerInteract() {
  instance?.triggerInteract();
}

export function triggerTableAction(kind: 'Wave' | 'TableSlam' | 'Toast') {
  instance?.triggerTableAction(kind);
}
