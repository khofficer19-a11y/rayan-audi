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
       car.drivetrain  'awd' | 'rwd' | 'fwd'  which wheels are driven
       car.battery     hub battery % (or null)
       car.connected   true when the car is connected
       car.calibrating true while the steering is being centered
       car.pitch       car tilt nose up/down in degrees (or null)
       car.roll        car tilt to the side in degrees (or null)
       car.returning   true while the car drives back to its start
       car.homeProgress 0..100 how far the trip back is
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
        <div class="dash-tilt">
          <div class="dash-tilt-item"><svg viewBox="-20 -12 40 24" id="dashPitchCar"><rect x="-14" y="-5" width="28" height="7" rx="2"/><circle cx="-8" cy="4" r="4"/><circle cx="8" cy="4" r="4"/></svg><span id="dashPitch">--</span></div>
          <div class="dash-tilt-item"><svg viewBox="-20 -12 40 24" id="dashRollCar"><rect x="-9" y="-9" width="18" height="12" rx="3"/><rect x="-13" y="2" width="6" height="8" rx="1"/><rect x="7" y="2" width="6" height="8" rx="1"/></svg><span id="dashRoll">--</span></div>
        </div>
      </div>`;
    this.fill = box.querySelector('#dashFill');
    this.needle = box.querySelector('#dashNeedle');
    this.speedEl = box.querySelector('#dashSpeed');
    this.subEl = box.querySelector('#dashSub');
    this.steerEl = box.querySelector('#dashSteer');
    this.pitchCar = box.querySelector('#dashPitchCar');
    this.rollCar = box.querySelector('#dashRollCar');
    this.pitchEl = box.querySelector('#dashPitch');
    this.rollEl = box.querySelector('#dashRoll');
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
      car.returning ? 'GOING HOME ' + car.homeProgress + '%' :
      (car.speed > 0 ? 'DRIVE' : car.speed < 0 ? 'REVERSE' : 'PARK') + ' · ' + (car.drivetrain || 'awd').toUpperCase();
    this.box = this.box || this.fill.closest('.dash');
    this.box.classList.toggle('drift', car.drift);
    this.steerEl.style.left = (50 + car.steer * 45) + '%';

    // tilt meter: little car pictures lean like the real car
    if (car.pitch != null) {
      this.pitchCar.style.transform = `rotate(${-car.pitch}deg)`;
      this.rollCar.style.transform = `rotate(${car.roll}deg)`;
      this.pitchEl.textContent = Math.round(car.pitch) + '°';
      this.rollEl.textContent = Math.round(car.roll) + '°';
      this.box.classList.toggle('danger', Math.abs(car.roll) > 35 || Math.abs(car.pitch) > 40);
    }
  }
};
