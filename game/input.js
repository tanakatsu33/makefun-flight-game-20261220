export class FlightInput {
  constructor(canvas, action) {
    this.keys = new Set(); this.mouse = {x:0,y:0}; this.steering = false;
    window.addEventListener('keydown', e => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat && ['Escape','KeyP','KeyR','Enter','KeyM','KeyC'].includes(e.code)) action(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    window.addEventListener('blur', () => {this.keys.clear(); action('blur');});
    canvas.addEventListener('pointerdown', () => {this.steering=!this.steering;});
    canvas.addEventListener('pointermove', e => {
      this.mouse.x=(e.clientX/innerWidth-.5)*2; this.mouse.y=(e.clientY/innerHeight-.5)*2;
    });
  }
  sample() {
    const k=this.keys, axis=(a,b)=>Number(k.has(a))-Number(k.has(b));
    return { roll: axis('ArrowRight','ArrowLeft')+axis('KeyD','KeyA')+(this.steering?this.mouse.x:0),
      pitch: axis('ArrowDown','ArrowUp')+axis('KeyS','KeyW')-(this.steering?this.mouse.y:0),
      yaw:axis('KeyE','KeyQ'), throttle:axis('ShiftLeft','ControlLeft')+axis('Equal','Minus'), brake:k.has('Space') };
  }
}
