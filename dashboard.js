/* ===========================================================
   RAYAN'S DASHBOARD  -  change this file to design your own!
   -----------------------------------------------------------
   The app calls two functions:

   Dashboard.init(box)   once at the start. "box" is the empty
                         area in the middle of the screen.
   Dashboard.update(car) about 20 times a second, with:
       car.speed       -100..100  (minus = reverse)
       car.drive       -1..1      gas pedal position
       car.steer       -1..1      minus = left, plus = right
       car.mode        'slow' | 'normal' | 'turbo'
       car.drift       true when drift mode (rear-wheel drive) is on
       car.battery     hub battery % (or null)
       car.connected   true when the car is connected
       car.calibrating true while the steering is being centered
   =========================================================== */
const Dashboard = {
  init(box) {
    box.innerHTML = `
      <div class="dash">
        <svg viewBox="0 0 200 120" class="dash-gauge">
          <path d="M20 110 A80 80 0 0 1 180 110" class="dash-arc"/>
          <path d="M20 110 A80 80 0 0 1 180 110" class="dash-fill" id="dashFill"/>
          <line x1="100" y1="110" x2="100" y2="58" class="dash-needle" id="dashNeedle"/>
          <circle cx="100" cy="110" r="6" class="dash-hub"/>
        </svg>
        <div class="dash-speed" id="dashSpeed">0</div>
        <div class="dash-sub" id="dashSub">PARK</div>
        <div class="dash-steer"><div id="dashSteer"></div></div>
      </div>`;
    this.fill = box.querySelector('#dashFill');
    this.needle = box.querySelector('#dashNeedle');
    this.speedEl = box.querySelector('#dashSpeed');
    this.subEl = box.querySelector('#dashSub');
    this.steerEl = box.querySelector('#dashSteer');
    this.len = this.fill.getTotalLength();
    this.fill.style.strokeDasharray = this.len;
  },

  update(car) {
    const amount = Math.abs(car.speed) / 100;                 // 0..1
    this.fill.style.strokeDashoffset = this.len * (1 - amount);
    this.needle.style.transform = `rotate(${-90 + amount * 180}deg)`;
    this.speedEl.textContent = Math.abs(car.speed);
    this.subEl.textContent =
      car.calibrating ? 'CENTERING' :
      car.speed > 0 ? 'DRIVE' : car.speed < 0 ? 'REVERSE' : 'PARK';
    this.box = this.box || this.fill.closest('.dash');
    this.box.classList.toggle('drift', car.drift);
    this.steerEl.style.left = (50 + car.steer * 45) + '%';
  }
};
