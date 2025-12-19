export interface ChannelData {
  inherited: number;
  offset: number;
  node: HTMLElement | null;
}

type ChannelListener = (data: ChannelData) => void;
type ChannelUpdater = (data: ChannelData) => void;

export default class Channel {
  private listeners: ChannelListener[] = [];
  private data: ChannelData;

  constructor(data?: Partial<ChannelData>) {
    this.data = {
      inherited: 0,
      offset: 0,
      node: null,
      ...data,
    };
  }

  subscribe = (fn: ChannelListener): void => {
    this.listeners.push(fn);
  };

  unsubscribe = (fn: ChannelListener): void => {
    const idx = this.listeners.indexOf(fn);
    if (idx !== -1) this.listeners.splice(idx, 1);
  };

  update = (fn?: ChannelUpdater): void => {
    if (fn) fn(this.data);
    this.listeners.forEach((l) => l(this.data));
  };
}
