export class ObjectPool {
  constructor(factory, reset, size = 32) {
    this.factory = factory;
    this.reset = reset;
    this.items = Array.from({ length: size }, () => this.factory());
  }

  acquire(seed = {}) {
    const item = this.items.pop() || this.factory();
    this.reset(item, seed);
    item.active = true;
    return item;
  }

  release(item) {
    item.active = false;
    this.items.push(item);
  }
}
